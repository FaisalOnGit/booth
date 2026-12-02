import type {
  CapturedPhoto,
  FrameSlot,
  FrameTemplate,
  PhotoTransform,
} from '../types/booth';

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

export function getEffectiveFrameSlots(frame: FrameTemplate): FrameSlot[] {
  if (frame.slots && frame.slots.length > 0) {
    return frame.slots;
  }
  const count = Math.max(1, frame.photoCount);
  return Array.from({ length: count }).map((_, idx) => ({
    id: `slot-${idx + 1}`,
    x: 0.08,
    y: 0.08 + idx * (0.8 / count),
    width: 0.84,
    height: 0.72 / count,
  }));
}

export interface SlotPhotoLayout {
  wRatio: number;
  hRatio: number;
  clampedX: number;
  clampedY: number;
  maxOffsetX: number;
  maxOffsetY: number;
  leftPct: number;
  topPct: number;
  widthPct: number;
  heightPct: number;
  mirror: boolean;
  scale: number;
}

export function computeSlotPhotoLayout(
  photoWidth: number,
  photoHeight: number,
  slotPixelWidth: number,
  slotPixelHeight: number,
  transform?: PhotoTransform
): SlotPhotoLayout {
  const safePW = photoWidth > 0 ? photoWidth : 4;
  const safePH = photoHeight > 0 ? photoHeight : 3;
  const safeSW = slotPixelWidth > 0 ? slotPixelWidth : 4;
  const safeSH = slotPixelHeight > 0 ? slotPixelHeight : 3;

  const photoRatio = safePW / safePH;
  const slotRatio = safeSW / safeSH;
  const scale = Math.min(3, Math.max(1, transform?.scale ?? 1));
  const rawX = transform?.x ?? 0;
  const rawY = transform?.y ?? 0;
  const mirror = Boolean(transform?.mirror);

  const wRatio = scale * Math.max(1, photoRatio / slotRatio);
  const hRatio = scale * Math.max(1, slotRatio / photoRatio);

  const maxOffsetX = Math.max(0, (wRatio - 1) / 2);
  const maxOffsetY = Math.max(0, (hRatio - 1) / 2);

  const clampedX = Math.max(-maxOffsetX, Math.min(maxOffsetX, rawX));
  const clampedY = Math.max(-maxOffsetY, Math.min(maxOffsetY, rawY));

  return {
    wRatio,
    hRatio,
    clampedX,
    clampedY,
    maxOffsetX,
    maxOffsetY,
    leftPct: (0.5 - wRatio / 2 + clampedX) * 100,
    topPct: (0.5 - hRatio / 2 + clampedY) * 100,
    widthPct: wRatio * 100,
    heightPct: hRatio * 100,
    mirror,
    scale,
  };
}

function drawTransformedCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  radius: number = 0,
  transform?: PhotoTransform
) {
  const sw = img.naturalWidth || img.width;
  const sh = img.naturalHeight || img.height;

  const layout = computeSlotPhotoLayout(sw, sh, dw, dh, transform);
  const renderW = layout.wRatio * dw;
  const renderH = layout.hRatio * dh;
  const imgX = dx + (0.5 - layout.wRatio / 2 + layout.clampedX) * dw;
  const imgY = dy + (0.5 - layout.hRatio / 2 + layout.clampedY) * dh;

  ctx.save();
  if (radius > 0) {
    drawRoundedRect(ctx, dx, dy, dw, dh, radius);
  } else {
    ctx.beginPath();
    ctx.rect(dx, dy, dw, dh);
    ctx.closePath();
  }
  ctx.clip();

  if (layout.mirror) {
    const centerX = imgX + renderW / 2;
    ctx.translate(centerX, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(img, -renderW / 2, imgY, renderW, renderH);
  } else {
    ctx.drawImage(img, imgX, imgY, renderW, renderH);
  }

  ctx.restore();
}

export async function composePhotoStrip(
  frame: FrameTemplate,
  photos: CapturedPhoto[]
): Promise<{ blob: Blob; url: string }> {
  if (!frame.imageUrl) {
    throw new Error('Frame image URL is missing');
  }

  const activeSlots = getEffectiveFrameSlots(frame);
  const neededCount = Math.max(frame.photoCount, activeSlots.length);
  const usedPhotos = photos.slice(0, neededCount);

  const [frameImg, ...images] = await Promise.all([
    loadImage(frame.imageUrl),
    ...usedPhotos.map((p) => loadImage(p.url)),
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

  if (images.length > 0) {
    activeSlots.forEach((slot, idx) => {
      const photoIdx = idx % images.length;
      const img = images[photoIdx];
      const meta = usedPhotos[photoIdx];
      if (!img) return;
      const dx = slot.x * canvasW;
      const dy = slot.y * canvasH;
      const dw = slot.width * canvasW;
      const dh = slot.height * canvasH;
      drawTransformedCoverImage(
        ctx,
        img,
        dx,
        dy,
        dw,
        dh,
        slot.borderRadius ?? 0,
        meta?.transform
      );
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
