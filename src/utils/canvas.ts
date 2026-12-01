import type { CapturedPhoto, FrameTemplate } from '../types/booth';
import { formatBoothDate } from './download';

const INK = '#252936';
const CREAM = '#FBF7F2';
const PINK = '#F05A9D';
const YELLOW = '#F8C94A';
const TEAL = '#35B7A5';
const PURPLE = '#9B5DE5';
const BLUE = '#6EA8FF';

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load captured photo'));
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

function draw4PointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fill: string
) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx + r * 0.16, cy - r * 0.16, cx + r, cy);
  ctx.quadraticCurveTo(cx + r * 0.16, cy + r * 0.16, cx, cy + r);
  ctx.quadraticCurveTo(cx - r * 0.16, cy + r * 0.16, cx - r, cy);
  ctx.quadraticCurveTo(cx - r * 0.16, cy - r * 0.16, cx, cy - r);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
}

function drawHeartDoodle(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.15);
  ctx.beginPath();
  ctx.moveTo(0, size * 0.35);
  ctx.bezierCurveTo(-size * 0.65, -size * 0.2, -size * 0.5, -size * 0.7, 0, -size * 0.25);
  ctx.bezierCurveTo(size * 0.5, -size * 0.7, size * 0.65, -size * 0.2, 0, size * 0.35);
  ctx.closePath();
  ctx.lineWidth = 5.5;
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawComicRays(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  fill: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = fill;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.lineJoin = 'round';

  // Ray 1
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(28, -22);
  ctx.lineTo(36, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Ray 2
  ctx.beginPath();
  ctx.moveTo(4, 16);
  ctx.lineTo(38, 12);
  ctx.lineTo(36, 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawSmiley(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  // Hard shadow
  ctx.beginPath();
  ctx.arc(cx + 5, cy + 5, r, 0, Math.PI * 2);
  ctx.fillStyle = INK;
  ctx.fill();

  // Face
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = YELLOW;
  ctx.fill();
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Eyes
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.28, cy - r * 0.18, r * 0.1, r * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + r * 0.28, cy - r * 0.18, r * 0.1, r * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Smile
  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.05, r * 0.48, 0.2, Math.PI - 0.2);
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawPixelCheckerBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  cellSize: number,
  cols: number,
  rows: number,
  color: string = INK
) {
  ctx.save();
  ctx.fillStyle = color;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if ((r + c) % 2 === 0) {
        ctx.fillRect(x + c * cellSize, y + r * cellSize, cellSize, cellSize);
      }
    }
  }
  ctx.restore();
}

function drawPhotoDoodleOverlay(
  ctx: CanvasRenderingContext2D,
  index: number,
  sx: number,
  sy: number
) {
  const mod = index % 4;
  if (mod === 0) {
    drawComicRays(ctx, sx + 42, sy + 56, YELLOW);
  } else if (mod === 1) {
    drawHeartDoodle(ctx, sx + 62, sy + 72, 48);
  } else if (mod === 2) {
    draw4PointStar(ctx, sx + 64, sy + 66, 28, YELLOW);
  } else {
    drawComicRays(ctx, sx + 44, sy + 58, YELLOW);
  }
}

function drawStandardFooter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  dateStr: string,
  textColor: string = INK
) {
  ctx.save();
  ctx.fillStyle = textColor;
  ctx.font = "900 46px 'Archivo Black', sans-serif";
  ctx.textBaseline = 'top';
  ctx.fillText('BRUTAL', x, y);
  ctx.fillText('BOOTH', x, y + 44);

  // Pixel checker middle
  const checkerX = x + 265;
  const checkerY = y + 26;
  drawPixelCheckerBlock(ctx, checkerX, checkerY, 15, 5, 3, textColor);

  // Divider
  const divX = checkerX + 98;
  ctx.strokeStyle = textColor;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(divX, y + 22);
  ctx.lineTo(divX, y + 74);
  ctx.stroke();

  // Date right
  ctx.font = "700 32px 'IBM Plex Mono', monospace";
  ctx.textAlign = 'right';
  ctx.fillText(dateStr, x + width, y + 32);
  ctx.restore();
}

export async function composePhotoStrip(
  frame: FrameTemplate,
  photos: CapturedPhoto[],
  options: { showStickers?: boolean; date?: Date } = {}
): Promise<{ blob: Blob; url: string }> {
  const { showStickers = true, date = new Date() } = options;

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const images = await Promise.all(photos.slice(0, frame.photoCount).map((p) => loadImage(p.url)));
  const dateStr = formatBoothDate(date);

  const canvasW = 900;
  const padX = frame.variant === 'film-strip' ? 108 : frame.variant === 'organic' ? 76 : 56;
  const padTop = frame.variant === 'win98' ? 112 : frame.variant === 'organic' ? 76 : 56;
  const gap = frame.variant === 'polaroid' ? 34 : 24;
  const footerH = frame.variant === 'polaroid' ? 175 : frame.variant === 'win98' ? 148 : 155;

  const slotW = canvasW - padX * 2;
  const slotH = Math.round(slotW / frame.aspectRatio);
  const count = frame.photoCount;

  const canvasH = padTop + count * slotH + (count - 1) * gap + footerH;

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  // Outer card background
  ctx.fillStyle = frame.background;
  ctx.fillRect(0, 0, canvasW, canvasH);

  // Frame-specific background layers BEFORE photos
  if (frame.variant === 'organic') {
    // Colorful wavy blobs border matching Frame 5 in mockup
    ctx.fillStyle = '#F7F0E8';
    ctx.fillRect(0, 0, canvasW, canvasH);

    const colors = [PINK, YELLOW, BLUE, TEAL, PURPLE];
    const segW = canvasW / 3;
    const segH = canvasH / 5;

    ctx.save();
    drawRoundedRect(ctx, 18, 18, canvasW - 36, canvasH - 36, 42);
    ctx.clip();
    let idx = 0;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.beginPath();
        ctx.arc(
          c * segW + (r % 2 === 0 ? 20 : -20),
          r * segH,
          Math.max(segW, segH) * 0.82,
          0,
          Math.PI * 2
        );
        ctx.fillStyle = colors[idx % colors.length];
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = INK;
        ctx.stroke();
        idx++;
      }
    }
    ctx.restore();

    // Outer border of wavy card
    drawRoundedRect(ctx, 18, 18, canvasW - 36, canvasH - 36, 42);
    ctx.lineWidth = 8;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Cream inner mat
    drawRoundedRect(ctx, 50, 50, canvasW - 100, canvasH - 100, 28);
    ctx.fillStyle = CREAM;
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = INK;
    ctx.stroke();
  } else if (frame.variant === 'film-strip') {
    // 35mm sprocket perforations on left & right rails
    const holeW = 36;
    const holeH = 26;
    const holeStep = 58;
    ctx.fillStyle = CREAM;
    for (let y = 46; y < canvasH - 56; y += holeStep) {
      drawRoundedRect(ctx, 34, y, holeW, holeH, 6);
      ctx.fill();
      drawRoundedRect(ctx, canvasW - 34 - holeW, y, holeW, holeH, 6);
      ctx.fill();
    }
  } else if (frame.variant === 'win98') {
    // Retro Window Header Bar
    ctx.fillStyle = '#E8ECF4';
    ctx.fillRect(0, 0, canvasW, canvasH);

    // Titlebar
    ctx.fillStyle = BLUE;
    ctx.fillRect(24, 24, canvasW - 48, 66);
    ctx.lineWidth = 6;
    ctx.strokeStyle = INK;
    ctx.strokeRect(24, 24, canvasW - 48, 66);

    ctx.fillStyle = INK;
    ctx.font = "700 32px 'Space Grotesk', sans-serif";
    ctx.textBaseline = 'middle';
    ctx.fillText('My_Photo.exe', 48, 58);

    // Minimize & Close [X] buttons
    const closeX = canvasW - 86;
    const minX = canvasW - 142;
    ctx.fillStyle = CREAM;
    ctx.fillRect(minX, 37, 42, 40);
    ctx.strokeRect(minX, 37, 42, 40);
    ctx.fillStyle = INK;
    ctx.fillRect(minX + 10, 64, 22, 5);

    ctx.fillStyle = '#FF7A8A';
    ctx.fillRect(closeX, 37, 42, 40);
    ctx.strokeRect(closeX, 37, 42, 40);
    ctx.beginPath();
    ctx.moveTo(closeX + 11, 47);
    ctx.lineTo(closeX + 31, 67);
    ctx.moveTo(closeX + 31, 47);
    ctx.lineTo(closeX + 11, 67);
    ctx.lineWidth = 5;
    ctx.stroke();
  } else if (frame.variant === 'y2k-cyber') {
    // Diagonal blue Y2K stripes
    ctx.save();
    ctx.fillStyle = BLUE;
    // Top stripe banner
    ctx.beginPath();
    ctx.moveTo(240, 18);
    ctx.lineTo(680, 18);
    ctx.lineTo(640, 46);
    ctx.lineTo(200, 46);
    ctx.closePath();
    ctx.fill();

    // Side cyberchevrons
    for (let i = 0; i < 5; i++) {
      const sy = canvasH - 460 + i * 52;
      ctx.beginPath();
      ctx.moveTo(canvasW - 50, sy);
      ctx.lineTo(canvasW - 18, sy + 24);
      ctx.lineTo(canvasW - 18, sy + 46);
      ctx.lineTo(canvasW - 50, sy + 22);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  } else if (frame.variant === 'party-pop') {
    // Checkerboard top accent
    drawPixelCheckerBlock(ctx, 56, 18, 14, 10, 2, INK);
  }

  // Draw Photo Slots
  images.forEach((img, index) => {
    const x = padX;
    const y = padTop + index * (slotH + gap);

    const slotRadius = frame.variant === 'organic' ? 18 : frame.variant === 'film-strip' ? 6 : 4;
    drawCoverImage(ctx, img, x, y, slotW, slotH, slotRadius);

    // Crisp slot border
    drawRoundedRect(ctx, x, y, slotW, slotH, slotRadius);
    ctx.lineWidth = frame.variant === 'minimal-clean' ? 3 : 5;
    ctx.strokeStyle = frame.variant === 'film-strip' ? '#0D1017' : INK;
    ctx.stroke();

    // Optional playful corner doodles inside photos
    if (showStickers && (frame.variant === 'classic-strip' || frame.variant === 'party-pop')) {
      drawPhotoDoodleOverlay(ctx, index, x, y);
    }

    if (frame.variant === 'film-strip') {
      // Analog film edge numbering
      ctx.save();
      ctx.fillStyle = YELLOW;
      ctx.font = "700 18px 'IBM Plex Mono', monospace";
      ctx.translate(92, y + slotH - 16);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(`0${index + 1}A`, 0, 0);
      ctx.restore();
    }

    if (frame.variant === 'minimal-clean') {
      ctx.fillStyle = INK;
      ctx.font = "600 18px 'IBM Plex Mono', monospace";
      ctx.fillText(`0${index + 1}`, x + 14, y + 28);
    }
  });

  // Footer & Foreground Stickers per Frame Variant
  const footerY = padTop + count * slotH + (count - 1) * gap + 28;

  if (frame.variant === 'classic-strip') {
    drawStandardFooter(ctx, padX, footerY, slotW, dateStr, INK);
  } else if (frame.variant === 'polaroid') {
    ctx.fillStyle = INK;
    ctx.font = "700 78px 'Caveat', cursive";
    ctx.textBaseline = 'top';
    ctx.fillText('Good Vibes!', padX + 8, footerY + 6);

    ctx.font = "600 26px 'IBM Plex Mono', monospace";
    ctx.fillText(`BRUTAL BOOTH • ${dateStr}`, padX + 12, footerY + 92);

    if (showStickers) {
      drawSmiley(ctx, canvasW - padX - 54, footerY + 58, 48);
    }
  } else if (frame.variant === 'film-strip') {
    drawStandardFooter(ctx, padX, footerY, slotW, dateStr, CREAM);

    if (showStickers) {
      // Yellow masking tape top-right (matching Frame 3 mockup)
      ctx.save();
      ctx.translate(canvasW - 135, 58);
      ctx.rotate(0.42);
      ctx.fillStyle = YELLOW;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.fillRect(-95, -24, 190, 48);
      ctx.strokeRect(-95, -24, 190, 48);
      ctx.restore();

      // Bottom-left 4-point star
      draw4PointStar(ctx, 98, canvasH - 150, 36, YELLOW);
    }
  } else if (frame.variant === 'win98') {
    // Retro loading progress bar + status text
    const barY = footerY + 18;
    ctx.fillStyle = CREAM;
    ctx.fillRect(padX, barY, 380, 48);
    ctx.lineWidth = 5;
    ctx.strokeStyle = INK;
    ctx.strokeRect(padX, barY, 380, 48);

    for (let b = 0; b < 5; b++) {
      ctx.fillStyle = b < 4 ? BLUE : '#C7D8F8';
      ctx.fillRect(padX + 10 + b * 56, barY + 9, 46, 30);
    }

    ctx.fillStyle = INK;
    ctx.font = "700 28px 'IBM Plex Mono', monospace";
    ctx.textAlign = 'right';
    ctx.fillText(`BRUTAL.SYS • ${dateStr}`, canvasW - padX, barY + 34);
    ctx.textAlign = 'left';

    if (showStickers) {
      // Pixel arrow cursor overlapping bottom-right of last photo
      const cx = canvasW - padX - 88;
      const cy = footerY - 54;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx, cy + 74);
      ctx.lineTo(cx + 20, cy + 56);
      ctx.lineTo(cx + 34, cy + 86);
      ctx.lineTo(cx + 48, cy + 79);
      ctx.lineTo(cx + 34, cy + 49);
      ctx.lineTo(cx + 58, cy + 49);
      ctx.closePath();
      ctx.fillStyle = CREAM;
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.restore();
    }
  } else if (frame.variant === 'organic') {
    drawStandardFooter(ctx, padX + 8, footerY - 6, slotW - 16, dateStr, INK);
    if (showStickers) {
      // Cute pink heart top-right
      ctx.save();
      ctx.translate(canvasW - 96, 86);
      ctx.beginPath();
      ctx.moveTo(0, 26);
      ctx.bezierCurveTo(-48, -12, -36, -48, 0, -18);
      ctx.bezierCurveTo(36, -48, 48, -12, 0, 26);
      ctx.closePath();
      ctx.fillStyle = PINK;
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.restore();
    }
  } else if (frame.variant === 'y2k-cyber') {
    // Top-left wireframe globe + top-right sparkle
    if (showStickers) {
      const gx = 92;
      const gy = 34;
      const gr = 24;
      ctx.save();
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.fillStyle = CREAM;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(gx, gy, gr * 0.5, gr, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(gx - gr, gy);
      ctx.lineTo(gx + gr, gy);
      ctx.stroke();
      ctx.restore();

      draw4PointStar(ctx, canvasW - 76, 34, 20, CREAM);
    }

    // Bottom Y2K Brand + Barcode
    ctx.fillStyle = INK;
    ctx.font = "900 44px 'Archivo Black', sans-serif";
    ctx.textBaseline = 'top';
    ctx.fillText('BRUTAL', padX, footerY);
    ctx.fillText('BOOTH', padX, footerY + 42);

    ctx.font = "700 24px 'IBM Plex Mono', monospace";
    ctx.fillText(dateStr, padX + 240, footerY + 52);

    // Barcode right
    const barStartX = canvasW - padX - 220;
    const widths = [6, 3, 9, 4, 3, 8, 5, 3, 10, 4, 6, 3, 7, 4, 8, 3, 6];
    let bx = barStartX;
    widths.forEach((bw, idx) => {
      if (idx % 2 === 0) {
        ctx.fillRect(bx, footerY + 12, bw, 72);
      }
      bx += bw + 6;
    });
  } else if (frame.variant === 'party-pop') {
    drawStandardFooter(ctx, padX, footerY, slotW, dateStr, INK);
    if (showStickers) {
      draw4PointStar(ctx, canvasW - 86, 36, 24, PURPLE);
      drawSmiley(ctx, canvasW - 82, footerY - 26, 36);
    }
  } else {
    // minimal-clean
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(padX, footerY + 6);
    ctx.lineTo(padX + slotW, footerY + 6);
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.font = "700 34px 'Space Grotesk', sans-serif";
    ctx.textBaseline = 'top';
    ctx.fillText('BRUTAL BOOTH', padX, footerY + 28);

    ctx.font = "600 28px 'IBM Plex Mono', monospace";
    ctx.textAlign = 'right';
    ctx.fillText(dateStr, padX + slotW, footerY + 32);
    ctx.textAlign = 'left';
  }

  // Crisp outer border around entire strip
  ctx.strokeStyle = INK;
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, canvasW - 14, canvasH - 14);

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
