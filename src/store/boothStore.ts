import { create } from 'zustand';
import { FRAMES } from '../data/frames';
import type {
  CameraFacingMode,
  CapturedPhoto,
  FrameCategory,
  FrameTemplate,
  SessionStatus,
  VibeId,
} from '../types/booth';

interface BoothState {
  selectedVibe: VibeId | null;
  selectedCategory: FrameCategory;
  selectedFrame: FrameTemplate | null;
  photos: CapturedPhoto[];
  pendingPhoto: CapturedPhoto | null;
  cameraFacingMode: CameraFacingMode;
  flashEnabled: boolean;
  showStickers: boolean;
  sessionStatus: SessionStatus;
  resultBlob: Blob | null;
  resultUrl: string | null;

  // Actions
  setVibe: (vibe: VibeId) => void;
  setCategory: (category: FrameCategory) => void;
  selectFrame: (frame: FrameTemplate) => void;
  toggleFacingMode: () => void;
  toggleFlash: () => void;
  toggleStickers: () => void;
  setPendingPhoto: (photo: CapturedPhoto | null) => void;
  confirmPendingPhoto: () => void;
  retakePendingPhoto: () => void;
  addGalleryPhoto: (photo: CapturedPhoto) => void;
  setResult: (blob: Blob, url: string) => void;
  setSessionStatus: (status: SessionStatus) => void;
  resetPhotosForRetakeSession: () => void;
  resetAll: () => void;
}

const revokePhoto = (photo: CapturedPhoto | null) => {
  if (photo?.url) {
    URL.revokeObjectURL(photo.url);
  }
};

export const useBoothStore = create<BoothState>((set, get) => ({
  selectedVibe: null,
  selectedCategory: 'all',
  selectedFrame: FRAMES[0],
  photos: [],
  pendingPhoto: null,
  cameraFacingMode: 'user',
  flashEnabled: true,
  showStickers: true,
  sessionStatus: 'idle',
  resultBlob: null,
  resultUrl: null,

  setVibe: (vibe) => {
    const matchingFrame = FRAMES.find((f) => f.category === vibe) ?? FRAMES[0];
    set({
      selectedVibe: vibe,
      selectedCategory: vibe,
      selectedFrame: matchingFrame,
    });
  },

  setCategory: (category) => {
    set({ selectedCategory: category });
  },

  selectFrame: (frame) => {
    const { photos, pendingPhoto, resultUrl } = get();
    // If switching frame when previous photos existed, clean up old session photos
    photos.forEach(revokePhoto);
    revokePhoto(pendingPhoto);
    if (resultUrl) URL.revokeObjectURL(resultUrl);

    set({
      selectedFrame: frame,
      photos: [],
      pendingPhoto: null,
      resultBlob: null,
      resultUrl: null,
      sessionStatus: 'choosing-frame',
    });
  },

  toggleFacingMode: () => {
    set((state) => ({
      cameraFacingMode: state.cameraFacingMode === 'user' ? 'environment' : 'user',
    }));
  },

  toggleFlash: () => {
    set((state) => ({ flashEnabled: !state.flashEnabled }));
  },

  toggleStickers: () => {
    set((state) => ({ showStickers: !state.showStickers }));
  },

  setPendingPhoto: (photo) => {
    const prev = get().pendingPhoto;
    if (prev && prev.id !== photo?.id) {
      revokePhoto(prev);
    }
    set({
      pendingPhoto: photo,
      sessionStatus: photo ? 'reviewing-shot' : 'capturing',
    });
  },

  confirmPendingPhoto: () => {
    const { pendingPhoto, photos, selectedFrame } = get();
    if (!pendingPhoto) return;
    const nextPhotos = [...photos, pendingPhoto];
    const targetCount = selectedFrame?.photoCount ?? 4;
    set({
      photos: nextPhotos,
      pendingPhoto: null,
      sessionStatus: nextPhotos.length >= targetCount ? 'generating' : 'capturing',
    });
  },

  retakePendingPhoto: () => {
    const { pendingPhoto } = get();
    revokePhoto(pendingPhoto);
    set({
      pendingPhoto: null,
      sessionStatus: 'capturing',
    });
  },

  addGalleryPhoto: (photo) => {
    // Set as pendingPhoto so user can review or confirm just like camera capture
    const prev = get().pendingPhoto;
    revokePhoto(prev);
    set({
      pendingPhoto: photo,
      sessionStatus: 'reviewing-shot',
    });
  },

  setResult: (blob, url) => {
    const prevUrl = get().resultUrl;
    if (prevUrl && prevUrl !== url) {
      URL.revokeObjectURL(prevUrl);
    }
    set({
      resultBlob: blob,
      resultUrl: url,
      sessionStatus: 'ready',
    });
  },

  setSessionStatus: (status) => {
    set({ sessionStatus: status });
  },

  resetPhotosForRetakeSession: () => {
    const { photos, pendingPhoto, resultUrl } = get();
    photos.forEach(revokePhoto);
    revokePhoto(pendingPhoto);
    if (resultUrl) URL.revokeObjectURL(resultUrl);

    set({
      photos: [],
      pendingPhoto: null,
      resultBlob: null,
      resultUrl: null,
      sessionStatus: 'choosing-frame',
    });
  },

  resetAll: () => {
    const { photos, pendingPhoto, resultUrl } = get();
    photos.forEach(revokePhoto);
    revokePhoto(pendingPhoto);
    if (resultUrl) URL.revokeObjectURL(resultUrl);

    set({
      selectedVibe: null,
      selectedCategory: 'all',
      selectedFrame: FRAMES[0],
      photos: [],
      pendingPhoto: null,
      resultBlob: null,
      resultUrl: null,
      sessionStatus: 'idle',
    });
  },
}));
