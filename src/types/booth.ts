export type FrameCategory =
  | 'all'
  | 'classic'
  | 'y2k'
  | 'film'
  | 'cute'
  | 'party'
  | 'minimal';

export type VibeId = Exclude<FrameCategory, 'all'>;

export type FrameStyleVariant =
  | 'classic-strip'
  | 'polaroid'
  | 'film-strip'
  | 'win98'
  | 'organic'
  | 'y2k-cyber'
  | 'party-pop'
  | 'minimal-clean';

export interface FrameTemplate {
  id: string;
  name: string;
  subtitle: string;
  category: VibeId;
  photoCount: number;
  aspectRatio: number; // slot width / slot height
  background: string;
  accent: string;
  variant: FrameStyleVariant;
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
