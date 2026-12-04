import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import type { FrameRepository } from './db.ts';
import { createFramesRouter } from './routes/frames.ts';
import { createUploadsRouter } from './routes/uploads.ts';
import { ValidationError } from './validation.ts';

const DEFAULT_GA_MEASUREMENT_ID = 'G-7FQT1J437F';
const GA_BLOCK_REGEX = /<!-- CHZZ_GA_START -->[\s\S]*?<!-- CHZZ_GA_END -->/;
const GA_ID_REGEX = /^G-[A-Z0-9]{4,20}$/i;

function applyRuntimeAnalyticsHtml(rawHtml: string, envValue: string | undefined): string {
  if (envValue === undefined) return rawHtml;
  const trimmed = envValue.trim();
  if (!trimmed || /^(off|false|none|disabled|0)$/i.test(trimmed)) {
    return rawHtml.replace(GA_BLOCK_REGEX, '');
  }
  if (!GA_ID_REGEX.test(trimmed)) {
    console.warn(`[server] Ignoring invalid GA_MEASUREMENT_ID="${trimmed}".`);
    return rawHtml;
  }
  return rawHtml.replace(GA_BLOCK_REGEX, (block) =>
    block.replaceAll(DEFAULT_GA_MEASUREMENT_ID, trimmed.toUpperCase())
  );
}

export interface ServerAppOptions {
  uploadsDir?: string;
}

export function resolveDefaultUploadsDir(dbPath: string): string {
  if (dbPath !== ':memory:') {
    return path.resolve(path.dirname(dbPath), 'uploads');
  }
  return path.resolve(process.cwd(), 'data', 'uploads');
}

export function createServerApp(
  repo: FrameRepository,
  options: ServerAppOptions = {}
) {
  const app = express();
  const uploadsDir = options.uploadsDir ?? resolveDefaultUploadsDir(repo.dbPath);

  fs.mkdirSync(uploadsDir, { recursive: true });

  app.use(express.json({ limit: '30mb' }));

  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
    next();
  });

  // Serve uploaded custom frame images
  app.use(
    '/uploads',
    express.static(uploadsDir, {
      maxAge: '7d',
      setHeaders: (res) => {
        res.setHeader('Access-Control-Allow-Origin', '*');
      },
    })
  );

  app.get('/api/health', (_req: Request, res: Response) => {
    const counts = repo.countFrames();
    res.json({
      ok: true,
      db: 'sqlite',
      schema: 'upload-only',
      frames: counts,
    });
  });

  app.use('/api/frames', createFramesRouter(repo));
  app.use('/api/uploads', createUploadsRouter(uploadsDir));

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Optionally serve built frontend assets in production mode
  const distDir = path.resolve(process.cwd(), 'dist');
  const shouldServeDist =
    process.env.SERVE_STATIC === 'true' ||
    (process.env.NODE_ENV === 'production' && fs.existsSync(path.join(distDir, 'index.html')));

  if (shouldServeDist && fs.existsSync(distDir)) {
    const indexHtmlPath = path.join(distDir, 'index.html');
    const renderedIndexHtml = fs.existsSync(indexHtmlPath)
      ? applyRuntimeAnalyticsHtml(
          fs.readFileSync(indexHtmlPath, 'utf8'),
          process.env.GA_MEASUREMENT_ID
        )
      : null;

    app.use(express.static(distDir, { index: false }));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      if (renderedIndexHtml !== null) {
        res.setHeader('Cache-Control', 'no-cache');
        res.type('html').send(renderedIndexHtml);
        return;
      }
      res.sendFile(indexHtmlPath);
    });
  }

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ValidationError) {
      res.status(400).json({ error: err.message });
      return;
    }

    if (err instanceof SyntaxError && typeof (err as { body?: unknown }).body === 'string') {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }

    if (
      typeof err === 'object' &&
      err !== null &&
      'type' in err &&
      (err as { type?: string }).type === 'entity.too.large'
    ) {
      res.status(413).json({ error: 'Ukuran request terlalu besar (maksimal 25 MB).' });
      return;
    }

    console.error('[server] Unexpected error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  });

  return app;
}
