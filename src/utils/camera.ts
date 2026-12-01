import type { CapturedPhoto } from '../types/booth';

export async function captureVideoFrame(
  video: HTMLVideoElement,
  mirror: boolean
): Promise<CapturedPhoto> {
  const vw = video.videoWidth || 1280;
  const vh = video.videoHeight || 960;

  const canvas = document.createElement('canvas');
  canvas.width = vw;
  canvas.height = vh;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context');
  }

  ctx.save();
  if (mirror) {
    ctx.translate(vw, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(video, 0, 0, vw, vh);
  ctx.restore();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error('Failed to capture photo blob'));
      },
      'image/jpeg',
      0.95
    );
  });

  const url = URL.createObjectURL(blob);
  return {
    id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    blob,
    url,
    width: vw,
    height: vh,
  };
}

export async function fileToCapturedPhoto(file: File): Promise<CapturedPhoto> {
  const url = URL.createObjectURL(file);
  const dimensions = await new Promise<{ width: number; height: number }>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => reject(new Error('Invalid image file'));
    img.src = url;
  });

  return {
    id: `gallery-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    blob: file,
    url,
    width: dimensions.width,
    height: dimensions.height,
  };
}
