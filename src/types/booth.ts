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

export interface CapturedPhoto {
  id: string;
  blob: Blob;
  url: string;
  width: number;
  height: number;
}

export type CameraFacingMode = 'user' | 'environment';

export type SessionStatus =
  | 'idle'
  | 'choosing-frame'
  | 'capturing'
  | 'reviewing-shot'
  | 'generating'
  | 'ready';

export interface BoothSession {
  frameId: string | null;
  photos: CapturedPhoto[];
}
