import type {
  CreateFramePayload,
  FrameSlot,
  UpdateFramePayload,
} from './types.ts';

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseName(value: unknown): string {
  if (typeof value !== 'string' || value.trim().length < 1 || value.trim().length > 50) {
    throw new ValidationError('name must be between 1 and 50 characters.');
  }
  return value.trim();
}

function parseCategory(value: unknown, fallbackDefault?: string): string | undefined {
  if (value === undefined || value === null) {
    return fallbackDefault;
  }
  if (typeof value !== 'string') {
    throw new ValidationError('category must be a string.');
  }
  const normalized = value.trim().toLowerCase().replace(/\s+/g, '-');
  if (normalized.length === 0) {
    return fallbackDefault ?? 'classic';
  }
  if (normalized.length > 30 || !/^[a-z0-9][a-z0-9-]*$/.test(normalized)) {
    throw new ValidationError(
      'category must contain only letters, numbers, and hyphens (max 30 chars).'
    );
  }
  return normalized;
}

function parsePhotoCount(value: unknown): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isInteger(num) || num < 1 || num > 8) {
    throw new ValidationError('photoCount must be an integer between 1 and 8.');
  }
  return num;
}

function parseOptionalId(value: unknown): string | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  if (typeof value !== 'string' || !/^[a-z0-9][a-z0-9-]{0,49}$/.test(value.trim())) {
    throw new ValidationError(
      'id must contain only lowercase letters, numbers, and hyphens (max 50 chars).'
    );
  }
  return value.trim();
}

function parseOptionalText(value: unknown, fieldName: string, maxLen: number): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'string') {
    throw new ValidationError(`${fieldName} must be a string.`);
  }
  const trimmed = value.trim();
  if (trimmed.length > maxLen) {
    throw new ValidationError(`${fieldName} must be at most ${maxLen} characters.`);
  }
  return trimmed;
}

function parseImageUrl(value: unknown, fieldName: string, required: boolean): string | undefined {
  if (value === undefined) {
    if (required) throw new ValidationError(`${fieldName} is required.`);
    return undefined;
  }
  if (typeof value !== 'string') {
    throw new ValidationError(`${fieldName} must be a string.`);
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    if (required) throw new ValidationError(`${fieldName} is required.`);
    return '';
  }
  if (trimmed.length > 500) {
    throw new ValidationError(`${fieldName} is too long.`);
  }
  const isSafeUrl =
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('/samples/') ||
    trimmed.startsWith('/api/frames/') ||
    /^https?:\/\//i.test(trimmed);
  if (!isSafeUrl) {
    throw new ValidationError(
      `${fieldName} must start with /uploads/, /samples/, /api/frames/, or http(s)://.`
    );
  }
  return trimmed;
}

function parseOptionalBoolean(value: unknown, fieldName: string): boolean | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'boolean') {
    throw new ValidationError(`${fieldName} must be a boolean.`);
  }
  return value;
}

function parseOptionalIntRange(
  value: unknown,
  fieldName: string,
  min: number,
  max: number
): number | undefined {
  if (value === undefined) return undefined;
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isInteger(num) || num < min || num > max) {
    throw new ValidationError(`${fieldName} must be an integer between ${min} and ${max}.`);
  }
  return num;
}

function parseOptionalSlots(value: unknown): FrameSlot[] | undefined {
  if (value === undefined) return undefined;
  if (!Array.isArray(value)) {
    throw new ValidationError('slots must be an array.');
  }
  if (value.length > 8) {
    throw new ValidationError('slots may contain at most 8 items.');
  }
  return value.map((item, idx) => {
    if (!isRecord(item)) {
      throw new ValidationError(`slots[${idx}] must be an object.`);
    }
    const x = Number(item.x);
    const y = Number(item.y);
    const width = Number(item.width);
    const height = Number(item.height);
    if (
      !Number.isFinite(x) ||
      !Number.isFinite(y) ||
      !Number.isFinite(width) ||
      !Number.isFinite(height) ||
      x < 0 ||
      x >= 1 ||
      y < 0 ||
      y >= 1 ||
      width <= 0.02 ||
      width > 1 ||
      height <= 0.02 ||
      height > 1
    ) {
      throw new ValidationError(`slots[${idx}] has invalid normalized coordinates.`);
    }
    const borderRadius =
      item.borderRadius !== undefined
        ? Math.max(0, Math.min(120, Number(item.borderRadius) || 0))
        : undefined;
    const slotId =
      typeof item.id === 'string' && item.id.trim().length > 0
        ? item.id.trim().slice(0, 40)
        : `slot-${idx + 1}`;
    return {
      id: slotId,
      x: Math.round(x * 10000) / 10000,
      y: Math.round(y * 10000) / 10000,
      width: Math.round(width * 10000) / 10000,
      height: Math.round(height * 10000) / 10000,
      ...(borderRadius !== undefined ? { borderRadius } : {}),
    };
  });
}

export function validateCreateFramePayload(body: unknown): CreateFramePayload {
  if (!isRecord(body)) {
    throw new ValidationError('Request body must be a JSON object.');
  }

  return {
    id: parseOptionalId(body.id),
    name: parseName(body.name),
    subtitle: parseOptionalText(body.subtitle, 'subtitle', 60),
    category: parseCategory(body.category, 'classic'),
    photoCount: parsePhotoCount(body.photoCount),
    imageUrl: parseImageUrl(body.imageUrl, 'imageUrl', true)!,
    sourceImageUrl: parseImageUrl(body.sourceImageUrl, 'sourceImageUrl', false),
    chromaEnabled: parseOptionalBoolean(body.chromaEnabled, 'chromaEnabled'),
    chromaTolerance: parseOptionalIntRange(body.chromaTolerance, 'chromaTolerance', 5, 150),
    slots: parseOptionalSlots(body.slots),
    imageWidth: parseOptionalIntRange(body.imageWidth, 'imageWidth', 0, 10000),
    imageHeight: parseOptionalIntRange(body.imageHeight, 'imageHeight', 0, 10000),
    isActive: parseOptionalBoolean(body.isActive, 'isActive'),
    sortOrder: parseOptionalIntRange(body.sortOrder, 'sortOrder', 0, 9999),
  };
}

export function validateUpdateFramePayload(body: unknown): UpdateFramePayload {
  if (!isRecord(body)) {
    throw new ValidationError('Request body must be a JSON object.');
  }

  const patch: UpdateFramePayload = {};

  if (body.name !== undefined) patch.name = parseName(body.name);
  if (body.subtitle !== undefined) patch.subtitle = parseOptionalText(body.subtitle, 'subtitle', 60);
  if (body.category !== undefined) patch.category = parseCategory(body.category);
  if (body.photoCount !== undefined) patch.photoCount = parsePhotoCount(body.photoCount);
  if (body.imageUrl !== undefined) patch.imageUrl = parseImageUrl(body.imageUrl, 'imageUrl', true);
  if (body.sourceImageUrl !== undefined) {
    patch.sourceImageUrl = parseImageUrl(body.sourceImageUrl, 'sourceImageUrl', false);
  }
  if (body.chromaEnabled !== undefined) {
    patch.chromaEnabled = parseOptionalBoolean(body.chromaEnabled, 'chromaEnabled');
  }
  if (body.chromaTolerance !== undefined) {
    patch.chromaTolerance = parseOptionalIntRange(body.chromaTolerance, 'chromaTolerance', 5, 150);
  }
  if (body.slots !== undefined) patch.slots = parseOptionalSlots(body.slots);
  if (body.imageWidth !== undefined) {
    patch.imageWidth = parseOptionalIntRange(body.imageWidth, 'imageWidth', 0, 10000);
  }
  if (body.imageHeight !== undefined) {
    patch.imageHeight = parseOptionalIntRange(body.imageHeight, 'imageHeight', 0, 10000);
  }
  if (body.isActive !== undefined) patch.isActive = parseOptionalBoolean(body.isActive, 'isActive');
  if (body.sortOrder !== undefined) {
    patch.sortOrder = parseOptionalIntRange(body.sortOrder, 'sortOrder', 0, 9999);
  }

  if (Object.keys(patch).length === 0) {
    throw new ValidationError('At least one valid field must be provided for update.');
  }

  return patch;
}

export function validateReorderPayload(body: unknown): string[] {
  if (!isRecord(body) || !Array.isArray(body.orderedIds)) {
    throw new ValidationError('orderedIds must be an array of frame ids.');
  }
  const ids = body.orderedIds.map((item) => {
    if (typeof item !== 'string' || item.trim().length === 0) {
      throw new ValidationError('Each item in orderedIds must be a non-empty string.');
    }
    return item.trim();
  });
  return Array.from(new Set(ids));
}
