import { create } from 'zustand';
import { fetchFrames } from '../api/frames';
import type {
  CameraFacingMode,
  CapturedPhoto,
  FrameTemplate,
  PhotoTransform,
  SessionStatus,
} from '../types/booth';

interface BoothState {
  frames: FrameTemplate[];
  framesLoaded: boolean;
  framesLoading: boolean;
  framesError: string | null;

  selectedFrame: FrameTemplate | null;
  photos: CapturedPhoto[];
  pendingPhoto: CapturedPhoto | null;
  cameraFacingMode: CameraFacingMode;
  flashEnabled: boolean;
  sessionStatus: SessionStatus;
  resultBlob: Blob | null;
  resultUrl: string | null;

  loadFrames: (force?: boolean) => Promise<void>;
  setFrames: (frames: FrameTemplate[]) => void;
  selectFrame: (frame: FrameTemplate) => void;
  toggleFacingMode: () => void;
  toggleFlash: () => void;
  setPendingPhoto: (photo: CapturedPhoto | null) => void;
  confirmPendingPhoto: () => void;
  retakePendingPhoto: () => void;
  addGalleryPhoto: (photo: CapturedPhoto) => void;
  updatePhotoTransform: (photoId: string, patch: Partial<PhotoTransform>) => void;
  resetPhotoTransform: (photoId: string) => void;
  resetAllPhotoTransforms: () => void;
  swapPhotos: (indexA: number, indexB: number) => void;
  replacePhotoAt: (index: number, photo: CapturedPhoto) => void;
  clearResult: () => void;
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

function syncSelectedFrame(
  nextFrames: FrameTemplate[],
  currentSelected: FrameTemplate | null,
  hasActivePhotos: boolean
): FrameTemplate | null {
  if (nextFrames.length === 0) {
    return hasActivePhotos ? currentSelected : null;
  }

  if (currentSelected) {
    const matched = nextFrames.find((f) => f.id === currentSelected.id);
    if (matched) return matched;
    if (hasActivePhotos) return currentSelected;
  }

  return nextFrames[0];
}

let pendingLoadPromise: Promise<void> | null = null;

export const useBoothStore = create<BoothState>((set, get) => ({
  frames: [],
  framesLoaded: false,
  framesLoading: false,
  framesError: null,

  selectedFrame: null,
  photos: [],
  pendingPhoto: null,
  cameraFacingMode: 'user',
  flashEnabled: true,
  sessionStatus: 'idle',
  resultBlob: null,
  resultUrl: null,

  loadFrames: async (force = false) => {
    const { framesLoaded } = get();
    if (framesLoaded && !force) return;
    if (pendingLoadPromise && !force) return pendingLoadPromise;

    set({ framesLoading: true, framesError: null });

    const run = (async () => {
      try {
        const fetched = await fetchFrames({ includeInactive: false });
        const { selectedFrame, photos, pendingPhoto } = get();
        const hasActivePhotos = photos.length > 0 || Boolean(pendingPhoto);
        set({
          frames: fetched,
          framesLoaded: true,
          framesLoading: false,
          framesError: null,
          selectedFrame: syncSelectedFrame(fetched, selectedFrame, hasActivePhotos),
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Gagal memuat frame dari server';
        set({
          framesLoading: false,
          framesError: message,
        });
      } finally {
        pendingLoadPromise = null;
      }
    })();

    pendingLoadPromise = run;
    return run;
  },

  setFrames: (nextFrames) => {
    const { selectedFrame, photos, pendingPhoto } = get();
    const hasActivePhotos = photos.length > 0 || Boolean(pendingPhoto);
    set({
      frames: nextFrames,
      framesLoaded: true,
      framesError: null,
      selectedFrame: syncSelectedFrame(nextFrames, selectedFrame, hasActivePhotos),
    });
  },

  selectFrame: (frame) => {
    const { photos, pendingPhoto, resultUrl } = get();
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
      sessionStatus: nextPhotos.length >= targetCount ? 'adjusting' : 'capturing',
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
    const prev = get().pendingPhoto;
    revokePhoto(prev);
    set({
      pendingPhoto: photo,
      sessionStatus: 'reviewing-shot',
    });
  },

  updatePhotoTransform: (photoId, patch) => {
    const { photos, resultUrl } = get();
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    const nextPhotos = photos.map((p) => {
      if (p.id !== photoId) return p;
      const base: PhotoTransform = p.transform ?? {
        x: 0,
        y: 0,
        scale: 1,
        mirror: false,
      };
      return {
        ...p,
        transform: {
          ...base,
          ...patch,
        },
      };
    });
    set({
      photos: nextPhotos,
      resultBlob: null,
      resultUrl: null,
    });
  },

  resetPhotoTransform: (photoId) => {
    const { photos, resultUrl } = get();
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    const nextPhotos = photos.map((p) =>
      p.id === photoId
        ? { ...p, transform: { x: 0, y: 0, scale: 1, mirror: false } }
        : p
    );
    set({
      photos: nextPhotos,
      resultBlob: null,
      resultUrl: null,
    });
  },

  resetAllPhotoTransforms: () => {
    const { photos, resultUrl } = get();
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    const nextPhotos = photos.map((p) => ({
      ...p,
      transform: { x: 0, y: 0, scale: 1, mirror: false },
    }));
    set({
      photos: nextPhotos,
      resultBlob: null,
      resultUrl: null,
    });
  },

  swapPhotos: (indexA, indexB) => {
    const { photos, resultUrl } = get();
    if (
      indexA === indexB ||
      indexA < 0 ||
      indexB < 0 ||
      indexA >= photos.length ||
      indexB >= photos.length
    ) {
      return;
    }
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    const nextPhotos = [...photos];
    const temp = nextPhotos[indexA];
    nextPhotos[indexA] = nextPhotos[indexB];
    nextPhotos[indexB] = temp;
    set({
      photos: nextPhotos,
      resultBlob: null,
      resultUrl: null,
    });
  },

  replacePhotoAt: (index, photo) => {
    const { photos, resultUrl } = get();
    if (index < 0 || index >= photos.length) return;
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    revokePhoto(photos[index]);
    const nextPhotos = [...photos];
    nextPhotos[index] = photo;
    set({
      photos: nextPhotos,
      resultBlob: null,
      resultUrl: null,
    });
  },

  clearResult: () => {
    const { resultUrl } = get();
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    set({
      resultBlob: null,
      resultUrl: null,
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
    const { photos, pendingPhoto, resultUrl, frames } = get();
    photos.forEach(revokePhoto);
    revokePhoto(pendingPhoto);
    if (resultUrl) URL.revokeObjectURL(resultUrl);

    set({
      selectedFrame: frames[0] ?? null,
      photos: [],
      pendingPhoto: null,
      resultBlob: null,
      resultUrl: null,
      sessionStatus: 'idle',
    });
  },
}));
