import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import type { FrameRepository } from './db.ts';
import { createFramesRouter } from './routes/frames.ts';
import { createUploadsRouter } from './routes/uploads.ts';
import { ValidationError } from './validation.ts';

const DEFAULT_GA_MEASUREMENT_ID = 'G-7FQT1J437F';
const DEFAULT_ADSENSE_CLIENT_ID = 'ca-pub-5061423750136813';
const DEFAULT_ADSENSE_SLOT_RESULT = '9282552398';
const GA_BLOCK_REGEX = /<!-- CHZZ_GA_START -->[\s\S]*?<!-- CHZZ_GA_END -->/;
const GA_ID_REGEX = /^G-[A-Z0-9]{4,20}$/i;
const ADSENSE_BLOCK_REGEX = /<!-- CHZZ_ADSENSE_START -->[\s\S]*?<!-- CHZZ_ADSENSE_END -->/;
const ADSENSE_PUB_REGEX = /^(?:ca-)?(pub-\d{10,20})$/i;
const ADSENSE_SLOT_REGEX = /^\d{6,20}$/;

function normalizeAdSensePublisher(rawValue: string | undefined): {
  clientId: string;
  publisherId: string;
} | null {
  const effective = rawValue === undefined ? DEFAULT_ADSENSE_CLIENT_ID : rawValue;
  const trimmed = effective.trim();
  if (!trimmed || /^(off|false|none|disabled|0)$/i.test(trimmed)) return null;
  const match = ADSENSE_PUB_REGEX.exec(trimmed);
  if (!match) {
    console.warn(`[server] Ignoring invalid ADSENSE_CLIENT_ID="${trimmed}".`);
    return normalizeAdSensePublisher(undefined);
  }
  const publisherId = match[1].toLowerCase();
  return {
    clientId: `ca-${publisherId}`,
    publisherId,
  };
}

function normalizeAdSenseSlot(
  rawValue: string | undefined,
  envName: string,
  defaultValue?: string
): string | undefined {
  const effective = rawValue === undefined ? defaultValue : rawValue;
  if (!effective) return undefined;
  const trimmed = effective.trim();
  if (!trimmed || /^(off|false|none|disabled|0)$/i.test(trimmed)) return undefined;
  if (!ADSENSE_SLOT_REGEX.test(trimmed)) {
    console.warn(`[server] Ignoring invalid ${envName}="${trimmed}".`);
    return undefined;
  }
  return trimmed;
}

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

function applyRuntimeAdSenseHtml(
  rawHtml: string,
  adsense: { clientId: string; publisherId: string } | null,
  slots: { result?: string; home?: string }
): string {
  if (!adsense) {
    return rawHtml.replace(ADSENSE_BLOCK_REGEX, '');
  }

  const runtimeConfig = JSON.stringify({
    clientId: adsense.clientId,
    slots,
  });

  const block = [
    '<!-- CHZZ_ADSENSE_START -->',
    `    <meta name="google-adsense-account" content="${adsense.clientId}" />`,
    `    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsense.clientId}" crossorigin="anonymous"></script>`,
    `    <script>window.__CHZZ_ADSENSE__ = ${runtimeConfig};</script>`,
    '    <!-- CHZZ_ADSENSE_END -->',
  ].join('\n');

  return rawHtml.replace(ADSENSE_BLOCK_REGEX, block);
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

  const adsense = normalizeAdSensePublisher(process.env.ADSENSE_CLIENT_ID);
  const adsenseSlots = {
    result: normalizeAdSenseSlot(
      process.env.ADSENSE_SLOT_RESULT,
      'ADSENSE_SLOT_RESULT',
      DEFAULT_ADSENSE_SLOT_RESULT
    ),
    home: normalizeAdSenseSlot(process.env.ADSENSE_SLOT_HOME, 'ADSENSE_SLOT_HOME'),
  };

  app.get('/ads.txt', (_req: Request, res: Response) => {
    if (!adsense) {
      res.status(404).type('text/plain').send('Not Found');
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.type('text/plain').send(`google.com, ${adsense.publisherId}, DIRECT, f08c47fec0942fa0\n`);
  });

  // Optionally serve built frontend assets in production mode
  const distDir = path.resolve(process.cwd(), 'dist');
  const shouldServeDist =
    process.env.SERVE_STATIC === 'true' ||
    (process.env.NODE_ENV === 'production' && fs.existsSync(path.join(distDir, 'index.html')));

  if (shouldServeDist && fs.existsSync(distDir)) {
    const indexHtmlPath = path.join(distDir, 'index.html');
    const renderedIndexHtml = fs.existsSync(indexHtmlPath)
      ? applyRuntimeAdSenseHtml(
          applyRuntimeAnalyticsHtml(
            fs.readFileSync(indexHtmlPath, 'utf8'),
            process.env.GA_MEASUREMENT_ID
          ),
          adsense,
          adsenseSlots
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
