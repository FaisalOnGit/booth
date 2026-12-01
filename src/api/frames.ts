import type { FrameInput, FrameTemplate } from '../types/booth';

const API_BASE = '/api/frames';

export interface ApiHealthStatus {
  ok: boolean;
  db: string;
  schema?: string;
  frames: {
    total: number;
    active: number;
  };
}

function normalizeFrame(frame: FrameTemplate): FrameTemplate {
  return {
    ...frame,
    category: frame.category || 'classic',
    imageUrl: frame.imageUrl ?? '',
    sourceImageUrl: frame.sourceImageUrl ?? '',
    slots: Array.isArray(frame.slots) ? frame.slots : [],
    chromaEnabled: frame.chromaEnabled ?? true,
    chromaTolerance: frame.chromaTolerance ?? 45,
  };
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  const contentType = response.headers.get('content-type') || '';
  const body = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : null;

  if (!response.ok) {
    const message =
      (body && typeof body.error === 'string' && body.error) ||
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  if (!body) {
    throw new Error('Empty response from backend server.');
  }

  return body as T;
}

export async function fetchApiHealth(): Promise<ApiHealthStatus> {
  return requestJson<ApiHealthStatus>('/api/health');
}

export async function fetchFrames(options: { includeInactive?: boolean } = {}): Promise<FrameTemplate[]> {
  const query = options.includeInactive ? '?includeInactive=true' : '';
  const data = await requestJson<{ frames: FrameTemplate[] }>(`${API_BASE}${query}`);
  return data.frames.map(normalizeFrame);
}

export async function createFrame(payload: FrameInput): Promise<FrameTemplate> {
  const data = await requestJson<{ frame: FrameTemplate }>(API_BASE, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return normalizeFrame(data.frame);
}

export async function updateFrame(
  id: string,
  payload: Partial<FrameInput>
): Promise<FrameTemplate> {
  const data = await requestJson<{ frame: FrameTemplate }>(`${API_BASE}/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return normalizeFrame(data.frame);
}

export async function deleteFrame(id: string): Promise<void> {
  await requestJson<{ deletedId: string }>(`${API_BASE}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function reorderFrames(orderedIds: string[]): Promise<FrameTemplate[]> {
  const data = await requestJson<{ frames: FrameTemplate[] }>(`${API_BASE}/reorder`, {
    method: 'PATCH',
    body: JSON.stringify({ orderedIds }),
  });
  return data.frames.map(normalizeFrame);
}

export async function resetDefaultFrames(): Promise<FrameTemplate[]> {
  const data = await requestJson<{ frames: FrameTemplate[] }>(`${API_BASE}/reset`, {
    method: 'POST',
  });
  return data.frames.map(normalizeFrame);
}

export async function uploadFrameImage(
  dataUrl: string,
  filename?: string
): Promise<{ url: string; size: number }> {
  return requestJson<{ url: string; size: number }>('/api/uploads/frame-image', {
    method: 'POST',
    body: JSON.stringify({ dataUrl, filename }),
  });
}
