import React from 'react';
import { Check, RefreshCw, RotateCcw, Zap } from 'lucide-react';
import type { CameraErrorType } from '../../hooks/useCamera';
import type { CameraFacingMode, CapturedPhoto } from '../../types/booth';
import { BrutalButton } from '../ui/BrutalButton';
import { Countdown } from './Countdown';

interface CameraPreviewProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  facingMode: CameraFacingMode;
  flashEnabled: boolean;
  isFlashing: boolean;
  isReady: boolean;
  isLoading: boolean;
  error: CameraErrorType;
  countdown: number | null;
  currentShotNumber: number;
  totalShots: number;
  capturedPhotos: CapturedPhoto[];
  pendingPhoto: CapturedPhoto | null;
  onToggleFlash: () => void;
  onFlipCamera: () => void;
  onRetryCamera: () => void;
  onRetakePhoto: () => void;
  onConfirmPhoto: () => void;
  onOpenGallery: () => void;
}

export const CameraPreview: React.FC<CameraPreviewProps> = ({
  videoRef,
  facingMode,
  flashEnabled,
  isFlashing,
  isReady,
  isLoading,
  error,
  countdown,
  currentShotNumber,
  totalShots,
  capturedPhotos,
  pendingPhoto,
  onToggleFlash,
  onFlipCamera,
  onRetryCamera,
  onRetakePhoto,
  onConfirmPhoto,
  onOpenGallery,
}) => {
  return (
    <div className="relative w-full aspect-[4/4.35] max-h-[54dvh] rounded-[24px] brutal-border-thick brutal-shadow-lg bg-[#252936] overflow-hidden select-none">
      {/* Live Video Stream */}
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        onLoadedMetadata={(e) => {
          e.currentTarget.play().catch(() => {});
        }}
        className={`w-full h-full object-cover transition-opacity duration-200 ${
          facingMode === 'user' ? 'scale-x-[-1]' : ''
        } ${isReady && !error ? 'opacity-100' : 'opacity-0'}`}
      />

      {/* Loading Camera Skeleton */}
      {isLoading && !error && !pendingPhoto && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#252936] text-[#FBF7F2] p-6 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#F8C94A] brutal-border flex items-center justify-center animate-bounce mb-3">
            <RefreshCw className="w-6 h-6 text-[#252936] animate-spin" />
          </div>
          <p className="font-mono-meta text-xs tracking-widest uppercase">
            STARTING CAMERA...
          </p>
        </div>
      )}

      {/* Error States (PRD §23) */}
      {error && !pendingPhoto && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#F7F0E8] p-6 text-center">
          <div className="bg-[#F05A9D] px-3 py-1 rounded-lg brutal-border mb-3 -rotate-2">
            <span className="font-mono-meta text-xs font-bold text-[#252936]">
              CAM ERROR
            </span>
          </div>

          {error === 'denied' && (
            <>
              <h2 className="font-display text-xl sm:text-2xl text-[#252936] uppercase mb-2">
                WE NEED YOUR CAMERA.
              </h2>
              <p className="font-mono-meta text-xs text-[#252936]/85 max-w-[260px] mb-5">
                Please allow camera access to use BRUTAL BOOTH, or pick photos from your gallery.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <BrutalButton variant="yellow" size="sm" onClick={onRetryCamera}>
                  TRY AGAIN
                </BrutalButton>
                <BrutalButton variant="cream" size="sm" onClick={onOpenGallery}>
                  USE GALLERY
                </BrutalButton>
              </div>
            </>
          )}

          {error === 'unavailable' && (
            <>
              <h2 className="font-display text-xl sm:text-2xl text-[#252936] uppercase mb-2">
                CAMERA NOT FOUND.
              </h2>
              <p className="font-mono-meta text-xs text-[#252936]/85 max-w-[260px] mb-5">
                Try another device, or upload photos directly from your gallery!
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <BrutalButton variant="yellow" size="sm" onClick={onOpenGallery}>
                  UPLOAD PHOTO
                </BrutalButton>
                <BrutalButton variant="cream" size="sm" onClick={onRetryCamera}>
                  RETRY
                </BrutalButton>
              </div>
            </>
          )}

          {error === 'unsupported' && (
            <>
              <h2 className="font-display text-xl sm:text-2xl text-[#252936] uppercase mb-2">
                YOUR BROWSER IS TOO OLD.
              </h2>
              <p className="font-mono-meta text-xs text-[#252936]/85 max-w-[260px] mb-5">
                Try Chrome, Safari, or Edge — or upload from your gallery below.
              </p>
              <BrutalButton variant="yellow" size="sm" onClick={onOpenGallery}>
                USE GALLERY
              </BrutalButton>
            </>
          )}
        </div>
      )}

      {/* Top HUD Overlay (REC + Photo Count + Flash/Flip mini icons) */}
      {!pendingPhoto && !error && (
        <div className="absolute top-3.5 inset-x-3.5 z-10 flex items-center justify-between pointer-events-none">
          {/* REC + Shot Counter */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-[#FBF7F2]/90 backdrop-blur-[2px] px-2.5 py-1 rounded-xl border-[2px] border-[#252936] shadow-[2px_2px_0px_#252936]">
              <span className="w-3 h-3 rounded-full bg-[#F23D3D] border-[1.5px] border-[#252936] animate-rec" />
              <span className="font-mono-meta text-xs font-bold tracking-wider text-[#252936]">
                REC
              </span>
            </div>

            <div className="bg-[#F8C94A] px-2.5 py-1 rounded-xl border-[2px] border-[#252936] shadow-[2px_2px_0px_#252936]">
              <span className="font-mono-meta text-xs font-bold text-[#252936]">
                PHOTO {currentShotNumber} / {totalShots}
              </span>
            </div>
          </div>

          {/* Top-right mini controls */}
          <div className="flex items-center gap-2 pointer-events-auto">
            <button
              type="button"
              onClick={onToggleFlash}
              aria-label={flashEnabled ? 'Disable flash' : 'Enable flash'}
              title={flashEnabled ? 'Flash ON' : 'Flash OFF'}
              className={`w-9 h-9 rounded-xl brutal-interactive-sm flex items-center justify-center ${
                flashEnabled ? 'bg-[#F8C94A]' : 'bg-[#FBF7F2]'
              }`}
            >
              <Zap
                className={`w-4 h-4 text-[#252936] ${
                  flashEnabled ? 'fill-[#252936]' : ''
                }`}
              />
            </button>

            <button
              type="button"
              onClick={onFlipCamera}
              aria-label="Flip camera"
              title="Flip camera"
              className="w-9 h-9 rounded-xl bg-[#FBF7F2] brutal-interactive-sm flex items-center justify-center"
            >
              <RefreshCw className="w-4 h-4 text-[#252936] stroke-[2.5]" />
            </button>
          </div>
        </div>
      )}

      {/* Progress Thumbnail Strip at bottom-left of live camera */}
      {capturedPhotos.length > 0 && !pendingPhoto && !error && (
        <div className="absolute bottom-3 left-3.5 z-10 flex items-center gap-1.5">
          {capturedPhotos.map((p, idx) => (
            <div
              key={p.id}
              className="w-10 h-10 rounded-lg overflow-hidden border-[2px] border-[#252936] shadow-[2px_2px_0px_#252936] bg-[#FBF7F2]"
            >
              <img
                src={p.url}
                alt={`Captured ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      )}

      {/* 3 - 2 - 1 Countdown Overlay */}
      <Countdown value={countdown} />

      {/* Pending Photo Review Overlay (PRD §8: RETAKE / USE PHOTO) */}
      {pendingPhoto && (
        <div className="absolute inset-0 z-30 bg-[#252936] flex flex-col justify-between">
          <img
            src={pendingPhoto.url}
            alt="Captured preview"
            className="w-full h-full object-cover"
          />

          {/* Top badge */}
          <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between">
            <div className="bg-[#35B7A5] px-3 py-1 rounded-xl border-[2px] border-[#252936] shadow-[3px_3px_0px_#252936]">
              <span className="font-mono-meta text-xs font-bold text-[#252936]">
                PHOTO TAKEN • {capturedPhotos.length + 1} / {totalShots}
              </span>
            </div>
          </div>

          {/* Bottom Retake / Use Photo actions */}
          <div className="absolute bottom-3.5 inset-x-3.5 flex items-center justify-center gap-3">
            <BrutalButton
              variant="cream"
              size="sm"
              onClick={onRetakePhoto}
              className="flex-1 py-2.5 text-xs sm:text-sm"
            >
              <RotateCcw className="w-4 h-4 stroke-[2.6]" />
              <span>RETAKE</span>
            </BrutalButton>

            <BrutalButton
              variant="yellow"
              size="sm"
              glossy
              onClick={onConfirmPhoto}
              className="flex-1 py-2.5 text-xs sm:text-sm"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>USE PHOTO</span>
            </BrutalButton>
          </div>
        </div>
      )}

      {/* White Camera Flash Effect */}
      {isFlashing && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-40 bg-white animate-flash"
        />
      )}
    </div>
  );
};
