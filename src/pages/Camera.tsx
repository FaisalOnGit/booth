import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Image as ImageIcon, RefreshCw } from 'lucide-react';
import { PageShell } from '../components/ui/PageShell';
import { BrutalCard } from '../components/ui/BrutalCard';
import {
  ArchSticker,
  CornerPixels,
  PinkStarburst,
  SmileySticker,
  SparkleStar,
} from '../components/ui/Sticker';
import { CameraPreview } from '../components/booth/CameraPreview';
import { CaptureButton } from '../components/booth/CaptureButton';
import { useCamera } from '../hooks/useCamera';
import { useCountdown } from '../hooks/useCountdown';
import { useBoothStore } from '../store/boothStore';
import { captureVideoFrame, fileToCapturedPhoto } from '../utils/camera';
import { trackPhotoSessionCompleted } from '../utils/analytics';

export const Camera: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const completionTrackedRef = useRef(false);
  const [isFlashing, setIsFlashing] = useState(false);

  const {
    selectedFrame,
    photos,
    pendingPhoto,
    cameraFacingMode,
    flashEnabled,
    toggleFacingMode,
    toggleFlash,
    setPendingPhoto,
    confirmPendingPhoto,
    retakePendingPhoto,
    addGalleryPhoto,
  } = useBoothStore();

  const totalShots = selectedFrame?.photoCount ?? 4;
  const currentShotNumber = Math.min(photos.length + 1, totalShots);

  // Redirect to frame selection if no frame is selected
  useEffect(() => {
    if (!selectedFrame) {
      navigate('/frame', { replace: true });
    }
  }, [selectedFrame, navigate]);

  // Automatically advance to /adjust once required photos are confirmed
  useEffect(() => {
    if (selectedFrame && photos.length >= selectedFrame.photoCount && !pendingPhoto) {
      if (!completionTrackedRef.current) {
        completionTrackedRef.current = true;
        const galleryShots = photos.filter((p) => p.id.startsWith('gallery-')).length;
        const cameraShots = photos.length - galleryShots;
        trackPhotoSessionCompleted(selectedFrame, cameraShots, galleryShots);
      }
      navigate('/adjust');
    } else {
      completionTrackedRef.current = false;
    }
  }, [selectedFrame, photos, pendingPhoto, navigate]);

  const { videoRef, isReady, isLoading, error, retryCamera } = useCamera(cameraFacingMode);

  const performCapture = useCallback(async () => {
    if (!videoRef.current) return;
    if (flashEnabled) {
      setIsFlashing(true);
      window.setTimeout(() => setIsFlashing(false), 380);
    }

    try {
      const captured = await captureVideoFrame(
        videoRef.current,
        cameraFacingMode === 'user'
      );
      setPendingPhoto(captured);
    } catch {
      // Ignore transient capture error if stream closed
    }
  }, [videoRef, flashEnabled, cameraFacingMode, setPendingPhoto]);

  const { count, isCounting, startCountdown, cancelCountdown } = useCountdown(performCapture);

  const handleShutterClick = () => {
    if (pendingPhoto || isCounting || !isReady || error) return;
    startCountdown(3);
  };

  const handleFlipCamera = () => {
    cancelCountdown();
    toggleFacingMode();
  };

  const handleOpenGallery = () => {
    cancelCountdown();
    fileInputRef.current?.click();
  };

  const handleGalleryFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const captured = await fileToCapturedPhoto(file);
      addGalleryPhoto(captured);
    } catch {
      // Invalid image file ignored
    }
  };

  const statusMessage = (() => {
    if (pendingPhoto) {
      return `PHOTO ${photos.length + 1} / ${totalShots} TAKEN — KEEP IT?`;
    }
    if (isCounting) {
      return 'GET READY...';
    }
    if (error) {
      return 'CHECK CAMERA OR USE GALLERY';
    }
    return `READY FOR PHOTO ${currentShotNumber} OF ${totalShots}`;
  })();

  return (
    <PageShell
      metaText="STEP 3 / 5 • TAKE YOUR PHOTO"
      decorations={
        <>
          <PinkStarburst
            size={64}
            className="fixed sm:absolute -left-5 top-[23%] z-20 pointer-events-none"
          />
          <ArchSticker
            color="#35B7A5"
            size={74}
            className="fixed sm:absolute -right-8 top-[24%] rotate-[38deg] z-0"
          />
          <SmileySticker
            size={56}
            className="fixed sm:absolute -right-4 top-[36%] z-20 pointer-events-none"
          />
          <ArchSticker
            color="#9B5DE5"
            size={68}
            className="fixed sm:absolute -right-7 top-[56%] -rotate-[25deg] z-0"
          />
          <ArchSticker
            color="#F05A9D"
            size={76}
            className="fixed sm:absolute -left-8 bottom-[15%] -rotate-[18deg] z-0"
          />
        </>
      }
    >
      {/* Hidden File Input for Gallery */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleGalleryFileChange}
        className="hidden"
      />

      {/* Camera Viewport */}
      <section className="relative z-10 pt-1">
        <CameraPreview
          videoRef={videoRef}
          facingMode={cameraFacingMode}
          flashEnabled={flashEnabled}
          isFlashing={isFlashing}
          isReady={isReady}
          isLoading={isLoading}
          error={error}
          countdown={count}
          currentShotNumber={currentShotNumber}
          totalShots={totalShots}
          capturedPhotos={photos}
          pendingPhoto={pendingPhoto}
          onToggleFlash={toggleFlash}
          onFlipCamera={handleFlipCamera}
          onRetryCamera={retryCamera}
          onRetakePhoto={retakePendingPhoto}
          onConfirmPhoto={confirmPendingPhoto}
          onOpenGallery={handleOpenGallery}
        />
      </section>

      {/* Main Controls Row: GALLERY | SHUTTER | FLIP */}
      <section className="relative z-10 flex items-center justify-around gap-3 py-1">
        <button
          type="button"
          onClick={handleOpenGallery}
          disabled={isCounting}
          className="w-[92px] sm:w-[104px] py-3 rounded-2xl bg-[#FBF7F2] brutal-interactive-sm flex flex-col items-center justify-center gap-1"
        >
          <ImageIcon className="w-6 h-6 text-[#252936] stroke-[2.3]" />
          <span className="font-sans-bold font-bold text-[11px] tracking-wide text-[#252936]">
            GALLERY
          </span>
        </button>

        <CaptureButton
          onClick={handleShutterClick}
          disabled={Boolean(pendingPhoto) || isCounting || !isReady || Boolean(error)}
        />

        <button
          type="button"
          onClick={handleFlipCamera}
          disabled={isCounting || Boolean(pendingPhoto)}
          className="w-[92px] sm:w-[104px] py-3 rounded-2xl bg-[#FBF7F2] brutal-interactive-sm flex flex-col items-center justify-center gap-1"
        >
          <RefreshCw className="w-6 h-6 text-[#252936] stroke-[2.3]" />
          <span className="font-sans-bold font-bold text-[11px] tracking-wide text-[#252936]">
            FLIP
          </span>
        </button>
      </section>

      {/* Bottom Status Bar + SMILE! Sticker */}
      <footer className="relative z-10 flex flex-col gap-3">
        <BrutalCard shadowSize="md" className="px-4 py-3 flex items-center gap-2.5">
          <SparkleStar color="#9B5DE5" size={24} className="shrink-0" />
          <span className="font-display text-xs sm:text-sm tracking-wide text-[#252936] uppercase shrink-0">
            {statusMessage}
          </span>
          <div className="flex-1 h-[2px] bg-[#252936] min-w-[16px]" />
        </BrutalCard>

        <div className="flex items-end justify-between pt-0.5">
          <CornerPixels className="w-16 h-10 -ml-2" />

          {/* Tilted purple SMILE! badge matching mockup */}
          <div className="-rotate-[12deg] mr-1">
            <div className="bg-[#9B5DE5] px-4 py-1.5 rounded-xl brutal-border brutal-shadow-sm">
              <span className="font-display text-sm sm:text-base tracking-wide text-[#252936] uppercase">
                SMILE!
              </span>
            </div>
            <div className="h-[2.5px] w-16 bg-[#252936] rounded-full mt-1 ml-3" />
          </div>
        </div>
      </footer>
    </PageShell>
  );
};
