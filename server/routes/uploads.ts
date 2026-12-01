import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Router, type Request, type Response } from 'express';
import { ValidationError } from '../validation.ts';

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB

const MIME_TO_EXT: Record<string, string> = {
  png: 'png',
  jpeg: 'jpg',
  jpg: 'jpg',
  webp: 'webp',
};

function sanitizeBaseName(filename: unknown): string {
  if (typeof filename !== 'string') return 'frame';
  const base = path.basename(filename, path.extname(filename));
  const slug = base
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return slug || 'frame';
}

export function createUploadsRouter(uploadsDir: string): Router {
  const router = Router();
  fs.mkdirSync(uploadsDir, { recursive: true });

  router.post('/frame-image', (req: Request, res: Response) => {
    const body = req.body as { dataUrl?: unknown; filename?: unknown } | undefined;
    if (!body || typeof body.dataUrl !== 'string') {
      throw new ValidationError('dataUrl image string is required.');
    }

    const match = /^data:image\/(png|jpeg|jpg|webp)(?:;[^,]*)?;base64,([A-Za-z0-9+/=\s]+)$/i.exec(
      body.dataUrl.trim()
    );
    if (!match) {
      throw new ValidationError(
        'Format gambar tidak didukung. Gunakan PNG, JPG, atau WebP.'
      );
    }

    const ext = MIME_TO_EXT[match[1].toLowerCase()];
    const buffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');

    if (buffer.byteLength === 0) {
      throw new ValidationError('File gambar kosong.');
    }
    if (buffer.byteLength > MAX_UPLOAD_BYTES) {
      throw new ValidationError('Ukuran gambar melebihi batas maksimal 15 MB.');
    }

    const safePrefix = sanitizeBaseName(body.filename);
    const storedName = `${safePrefix}-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const targetPath = path.join(uploadsDir, storedName);

    fs.mkdirSync(uploadsDir, { recursive: true });
    fs.writeFileSync(targetPath, buffer);

    res.status(201).json({
      url: `/uploads/${storedName}`,
      size: buffer.byteLength,
    });
  });

  return router;
}
