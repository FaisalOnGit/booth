import type { CapturedPhoto } from '../types/booth';

const SAMPLE_PALETTES = [
  { bg: '#FFD6E7', badge: '#F05A9D' },
  { bg: '#FFF0BA', badge: '#F8C94A' },
  { bg: '#C6F1EA', badge: '#35B7A5' },
  { bg: '#D6E6FF', badge: '#6EA8FF' },
  { bg: '#E7D6FF', badge: '#9B5DE5' },
  { bg: '#FFE2C6', badge: '#F05A9D' },
  { bg: '#DDF7D8', badge: '#35B7A5' },
  { bg: '#F7F0E8', badge: '#252936' },
];

const cachedPhotos = new Map<number, CapturedPhoto>();

/**
 * Generates deterministic synthetic sample photos for live frame strip previews
 * in the dashboard inspector without touching camera permissions.
 */
export function getSamplePhotos(count: number): CapturedPhoto[] {
  const safeCount = Math.min(8, Math.max(1, count));
  const result: CapturedPhoto[] = [];

  for (let i = 0; i < safeCount; i++) {
    const existing = cachedPhotos.get(i);
    if (existing) {
      result.push(existing);
      continue;
    }

    const palette = SAMPLE_PALETTES[i % SAMPLE_PALETTES.length];
    const width = 480;
    const height = 360;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, width, height);

      // Subtle retro grid lines
      ctx.strokeStyle = 'rgba(37, 41, 54, 0.08)';
      ctx.lineWidth = 2;
      for (let x = 0; x < width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Center playful silhouette/camera badge
      ctx.fillStyle = '#252936';
      ctx.beginPath();
      ctx.arc(width / 2 + 6, height / 2 - 4, 62, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = palette.badge;
      ctx.beginPath();
      ctx.arc(width / 2, height / 2 - 10, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#252936';
      ctx.stroke();

      ctx.fillStyle = '#252936';
      ctx.font = '900 32px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`0${i + 1}`, width / 2, height / 2 - 8);

      ctx.font = '700 18px monospace';
      ctx.fillText(`SAMPLE SHOT ${i + 1}`, width / 2, height - 36);
    }

    const photo: CapturedPhoto = {
      id: `sample-${i + 1}`,
      blob: new Blob(),
      url: canvas.toDataURL('image/png'),
      width,
      height,
    };
    cachedPhotos.set(i, photo);
    result.push(photo);
  }

  return result;
}
