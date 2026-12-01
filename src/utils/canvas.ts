import type { CapturedPhoto, FrameSlot, FrameTemplate } from '../types/booth';

const CREAM = '#FBF7F2';

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = url;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.closePath();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  radius: number = 0
) {
  const sw = img.naturalWidth || img.width;
  const sh = img.naturalHeight || img.height;
  const targetRatio = dw / dh;
  const srcRatio = sw / sh;

  let sx = 0;
  let sy = 0;
  let sWidth = sw;
  let sHeight = sh;

  if (srcRatio > targetRatio) {
    sWidth = sh * targetRatio;
    sx = (sw - sWidth) / 2;
  } else {
    sHeight = sw / targetRatio;
    sy = (sh - sHeight) / 2;
  }

  ctx.save();
  if (radius > 0) {
    drawRoundedRect(ctx, dx, dy, dw, dh, radius);
    ctx.clip();
  }
  ctx.drawImage(img, sx, sy, sWidth, sHeight, dx, dy, dw, dh);
  ctx.restore();
}

export async function composePhotoStrip(
  frame: FrameTemplate,
  photos: CapturedPhoto[]
): Promise<{ blob: Blob; url: string }> {
  if (!frame.imageUrl) {
    throw new Error('Frame image URL is missing');
  }

  const [frameImg, ...images] = await Promise.all([
    loadImage(frame.imageUrl),
    ...photos.slice(0, frame.photoCount).map((p) => loadImage(p.url)),
  ]);

  const natW = frameImg.naturalWidth || frame.imageWidth || 900;
  const natH = frameImg.naturalHeight || frame.imageHeight || 1600;
  const scale = natW < 900 ? 900 / natW : 1;
  const canvasW = Math.round(natW * scale);
  const canvasH = Math.round(natH * scale);

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, canvasW, canvasH);

  const activeSlots: FrameSlot[] =
    frame.slots && frame.slots.length > 0
      ? frame.slots
      : Array.from({ length: frame.photoCount }).map((_, idx) => ({
          id: `slot-${idx + 1}`,
          x: 0.08,
          y: 0.08 + idx * (0.8 / Math.max(1, frame.photoCount)),
          width: 0.84,
          height: 0.72 / Math.max(1, frame.photoCount),
        }));

  if (images.length > 0) {
    activeSlots.forEach((slot, idx) => {
      const photo = images[idx % images.length];
      if (!photo) return;
      const dx = slot.x * canvasW;
      const dy = slot.y * canvasH;
      const dw = slot.width * canvasW;
      const dh = slot.height * canvasH;
      drawCoverImage(ctx, photo, dx, dy, dw, dh, slot.borderRadius ?? 0);
    });
  }

  // Draw transparent keyed frame overlay ON TOP of captured photos
  ctx.drawImage(frameImg, 0, 0, canvasW, canvasH);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error('Failed to export PNG strip'));
      },
      'image/png'
    );
  });

  const url = URL.createObjectURL(blob);
  return { blob, url };
}
