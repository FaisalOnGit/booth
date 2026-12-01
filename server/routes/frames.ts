import { Router, type Request, type Response } from 'express';
import { FrameConflictError, type FrameRepository } from '../db.ts';
import {
  validateCreateFramePayload,
  validateReorderPayload,
  validateUpdateFramePayload,
} from '../validation.ts';

function parseIncludeInactive(queryValue: unknown): boolean {
  return queryValue === 'true' || queryValue === '1';
}

export function createFramesRouter(repo: FrameRepository): Router {
  const router = Router();

  router.get('/', (req: Request, res: Response) => {
    const includeInactive =
      parseIncludeInactive(req.query.includeInactive) || parseIncludeInactive(req.query.all);
    const category =
      typeof req.query.category === 'string' && req.query.category.trim().length > 0
        ? req.query.category.trim().toLowerCase()
        : 'all';
    const frames = repo.listFrames({ includeInactive, category });
    res.json({ frames });
  });

  router.patch('/reorder', (req: Request, res: Response) => {
    const orderedIds = validateReorderPayload(req.body);
    const frames = repo.reorderFrames(orderedIds);
    res.json({ frames });
  });

  router.post('/reset', (_req: Request, res: Response) => {
    const frames = repo.resetDefaultFrames();
    res.json({ frames });
  });

  router.get('/:id/image', (req: Request, res: Response) => {
    const id = String(req.params.id);
    const binary = repo.getFrameBinary(id, 'image');
    if (!binary) {
      res.status(404).json({ error: `Image for frame "${id}" not found.` });
      return;
    }

    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Content-Type', binary.mime);
    res.send(binary.buffer);
  });

  router.get('/:id/source', (req: Request, res: Response) => {
    const id = String(req.params.id);
    const binary = repo.getFrameBinary(id, 'source');
    if (!binary) {
      res.status(404).json({ error: `Source image for frame "${id}" not found.` });
      return;
    }

    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Content-Type', binary.mime);
    res.send(binary.buffer);
  });

  router.get('/:id', (req: Request, res: Response) => {
    const id = String(req.params.id);
    const frame = repo.getFrameById(id);
    if (!frame) {
      res.status(404).json({ error: `Frame "${id}" not found.` });
      return;
    }
    res.json({ frame });
  });

  router.post('/', (req: Request, res: Response) => {
    try {
      const payload = validateCreateFramePayload(req.body);
      const frame = repo.createFrame(payload);
      res.status(201).json({ frame });
    } catch (err) {
      if (err instanceof FrameConflictError) {
        res.status(409).json({ error: err.message });
        return;
      }
      throw err;
    }
  });

  const handleUpdate = (req: Request, res: Response) => {
    const id = String(req.params.id);
    const payload = validateUpdateFramePayload(req.body);
    const frame = repo.updateFrame(id, payload);
    if (!frame) {
      res.status(404).json({ error: `Frame "${id}" not found.` });
      return;
    }
    res.json({ frame });
  };

  router.put('/:id', handleUpdate);
  router.patch('/:id', handleUpdate);

  router.delete('/:id', (req: Request, res: Response) => {
    const id = String(req.params.id);
    const deleted = repo.deleteFrame(id);
    if (!deleted) {
      res.status(404).json({ error: `Frame "${id}" not found.` });
      return;
    }
    res.json({ deletedId: id });
  });

  return router;
}
