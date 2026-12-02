export interface FrameSlot {
  id: string;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  width: number; // normalized 0..1
  height: number; // normalized 0..1
  borderRadius?: number; // px relative to 900px reference width
}

export interface FrameTemplate {
  id: string;
  name: string;
  subtitle: string;
  category: string;
  photoCount: number;
  imageUrl: string;
  sourceImageUrl?: string;
  chromaEnabled?: boolean;
  chromaTolerance?: number;
  slots: FrameSlot[];
  imageWidth?: number;
  imageHeight?: number;
  isActive?: boolean;
  sortOrder?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface FrameInput {
  id?: string;
  name: string;
  subtitle?: string;
  category?: string;
  photoCount: number;
  imageUrl: string;
  sourceImageUrl?: string;
  chromaEnabled?: boolean;
  chromaTolerance?: number;
  slots?: FrameSlot[];
  imageWidth?: number;
  imageHeight?: number;
  isActive?: boolean;
  sortOrder?: number;
}

export interface PhotoTransform {
  x: number; // horizontal offset relative to slot width (0 = centered)
  y: number; // vertical offset relative to slot height (0 = centered)
  scale: number; // zoom multiplier (1..3)
  mirror?: boolean; // horizontal flip
}

export interface CapturedPhoto {
  id: string;
  blob: Blob;
  url: string;
  width: number;
  height: number;
  transform?: PhotoTransform;
}

export type CameraFacingMode = 'user' | 'environment';

export type SessionStatus =
  | 'idle'
  | 'choosing-frame'
  | 'capturing'
  | 'reviewing-shot'
  | 'adjusting'
  | 'generating'
  | 'ready';

export interface BoothSession {
  frameId: string | null;
  photos: CapturedPhoto[];
}
