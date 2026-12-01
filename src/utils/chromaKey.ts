import type { FrameSlot } from '../types/booth';

export interface ProcessedFrameResult {
  overlayDataUrl: string;
  sourceDataUrl?: string;
  width: number;
  height: number;
  slots: FrameSlot[];
  photoCount: number;
  detectedCount: number;
}

export function applyChromaKeyToImageData(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  options: { chromaEnabled: boolean; tolerance: number }
): Uint8Array {
  const { chromaEnabled, tolerance } = options;
  const totalPixels = width * height;
  const mask = new Uint8Array(totalPixels);

  const clampedTol = Math.min(150, Math.max(5, tolerance));
  const minExcess = Math.max(12, 110 - clampedTol);
  const softExcess = minExcess * 0.45;
  const minGreen = 75;

  for (let p = 0; p < totalPixels; p++) {
    const i = p * 4;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];

    if (a < 128) {
      mask[p] = 1;
      if (!chromaEnabled) continue;
    }

    if (!chromaEnabled) {
      continue;
    }

    if (a <= 15) {
      data[i + 3] = 0;
      mask[p] = 1;
      continue;
    }

    const maxRB = Math.max(r, b);
    const greenExcess = g - maxRB;

    if (greenExcess >= minExcess && g >= minGreen) {
      data[i + 3] = 0;
      mask[p] = 1;
    } else if (greenExcess >= softExcess && g >= 60) {
      // Smooth edge feathering + green spill suppression
      const ratio = (minExcess - greenExcess) / Math.max(1, minExcess - softExcess);
      data[i + 3] = Math.round(a * Math.max(0, Math.min(1, ratio)));
      data[i + 1] = Math.min(g, maxRB);
      if (data[i + 3] < 128) {
        mask[p] = 1;
      }
    }
  }

  return mask;
}

export function detectSlotsFromHoleMask(
  mask: Uint8Array,
  width: number,
  height: number
): FrameSlot[] {
  const totalPixels = width * height;
  if (totalPixels === 0) return [];

  const visited = new Uint8Array(totalPixels);
  const queue = new Int32Array(totalPixels);

  const rawBoxes: {
    x: number;
    y: number;
    width: number;
    height: number;
    pixelCount: number;
  }[] = [];

  for (let start = 0; start < totalPixels; start++) {
    if (mask[start] !== 1 || visited[start] === 1) continue;

    let head = 0;
    let tail = 0;
    queue[tail++] = start;
    visited[start] = 1;

    let minX = width;
    let minY = height;
    let maxX = 0;
    let maxY = 0;
    let pixelCount = 0;
    let touchesEdge = false;

    while (head < tail) {
      const idx = queue[head++];
      const x = idx % width;
      const y = (idx - x) / width;

      pixelCount++;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;

      if (x === 0 || y === 0 || x === width - 1 || y === height - 1) {
        touchesEdge = true;
      }

      // 4-connected neighbors
      if (x > 0) {
        const left = idx - 1;
        if (mask[left] === 1 && visited[left] === 0) {
          visited[left] = 1;
          queue[tail++] = left;
        }
      }
      if (x < width - 1) {
        const right = idx + 1;
        if (mask[right] === 1 && visited[right] === 0) {
          visited[right] = 1;
          queue[tail++] = right;
        }
      }
      if (y > 0) {
        const up = idx - width;
        if (mask[up] === 1 && visited[up] === 0) {
          visited[up] = 1;
          queue[tail++] = up;
        }
      }
      if (y < height - 1) {
        const down = idx + width;
        if (mask[down] === 1 && visited[down] === 0) {
          visited[down] = 1;
          queue[tail++] = down;
        }
      }
    }

    const boxW = maxX - minX + 1;
    const boxH = maxY - minY + 1;
    const boxArea = boxW * boxH;
    const fillRatio = boxArea > 0 ? pixelCount / boxArea : 0;

    // Filter tiny noise speckles
    if (pixelCount < totalPixels * 0.012) continue;
    if (boxW < width * 0.06 || boxH < height * 0.04) continue;

    // Ignore outer transparent frame margin or rounded corner notches
    const normW = boxW / width;
    const normH = boxH / height;
    if (normW > 0.92 && normH > 0.92 && fillRatio < 0.65) continue;
    if (touchesEdge && pixelCount < totalPixels * 0.03 && fillRatio < 0.6) continue;

    const bleedX = 0.002;
    const bleedY = 0.002;
    const x0 = Math.max(0, minX / width - bleedX);
    const y0 = Math.max(0, minY / height - bleedY);
    const x1 = Math.min(1, (maxX + 1) / width + bleedX);
    const y1 = Math.min(1, (maxY + 1) / height + bleedY);

    rawBoxes.push({
      x: Math.round(x0 * 10000) / 10000,
      y: Math.round(y0 * 10000) / 10000,
      width: Math.round((x1 - x0) * 10000) / 10000,
      height: Math.round((y1 - y0) * 10000) / 10000,
      pixelCount,
    });
  }

  // Keep top 8 largest regions if more than 8 exist, then sort in reading order
  const selected =
    rawBoxes.length > 8
      ? [...rawBoxes].sort((a, b) => b.pixelCount - a.pixelCount).slice(0, 8)
      : rawBoxes;

  selected.sort((a, b) => {
    if (Math.abs(a.y - b.y) > 0.06) return a.y - b.y;
    return a.x - b.x;
  });

  return selected.map((box, index) => ({
    id: `slot-${index + 1}`,
    x: box.x,
    y: box.y,
    width: box.width,
    height: box.height,
  }));
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal membaca gambar frame.'));
    img.src = src;
  });
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Gagal membaca file gambar.'));
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

export async function processCustomFrameImage(
  source: File | string,
  options: { chromaEnabled?: boolean; tolerance?: number } = {}
): Promise<ProcessedFrameResult> {
  const chromaEnabled = options.chromaEnabled ?? true;
  const tolerance = options.tolerance ?? 45;

  let sourceDataUrl: string | undefined;
  let objectUrl: string | null = null;
  let imgSrc: string;

  if (source instanceof File) {
    sourceDataUrl = await fileToDataUrl(source);
    objectUrl = URL.createObjectURL(source);
    imgSrc = objectUrl;
  } else {
    imgSrc = source;
  }

  try {
    const img = await loadImageElement(imgSrc);
    const natW = img.naturalWidth || img.width;
    const natH = img.naturalHeight || img.height;

    if (!natW || !natH) {
      throw new Error('Dimensi gambar frame tidak valid.');
    }

    // Cap working export image at max 1800px on longest side to balance quality & upload size
    const maxEdge = 1800;
    const scale = Math.min(1, maxEdge / Math.max(natW, natH));
    const outW = Math.max(1, Math.round(natW * scale));
    const outH = Math.max(1, Math.round(natH * scale));

    const outCanvas = document.createElement('canvas');
    outCanvas.width = outW;
    outCanvas.height = outH;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) {
      throw new Error('Canvas 2D context tidak tersedia.');
    }
    outCtx.drawImage(img, 0, 0, outW, outH);

    const fullImageData = outCtx.getImageData(0, 0, outW, outH);
    applyChromaKeyToImageData(fullImageData.data, outW, outH, {
      chromaEnabled,
      tolerance,
    });
    outCtx.putImageData(fullImageData, 0, 0);
    const overlayDataUrl = outCanvas.toDataURL('image/png');

    // Fast downsampled pass for connected-component slot detection
    const analyzeScale = Math.min(1, 460 / Math.max(outW, outH));
    const anW = Math.max(1, Math.round(outW * analyzeScale));
    const anH = Math.max(1, Math.round(outH * analyzeScale));

    const anCanvas = document.createElement('canvas');
    anCanvas.width = anW;
    anCanvas.height = anH;
    const anCtx = anCanvas.getContext('2d');
    if (!anCtx) {
      throw new Error('Canvas 2D context tidak tersedia.');
    }
    anCtx.drawImage(img, 0, 0, anW, anH);
    const anImageData = anCtx.getImageData(0, 0, anW, anH);
    const mask = applyChromaKeyToImageData(anImageData.data, anW, anH, {
      chromaEnabled,
      tolerance,
    });

    const detectedSlots = detectSlotsFromHoleMask(mask, anW, anH);
    const photoCount = detectedSlots.length > 0 ? detectedSlots.length : 1;

    return {
      overlayDataUrl,
      sourceDataUrl,
      width: outW,
      height: outH,
      slots: detectedSlots,
      photoCount,
      detectedCount: detectedSlots.length,
    };
  } finally {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
  }
}
