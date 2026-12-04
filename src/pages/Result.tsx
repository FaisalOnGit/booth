import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Move, RotateCw, Share2 } from 'lucide-react';
import { PageShell } from '../components/ui/PageShell';
import { BrutalAlert } from '../components/ui/BrutalAlert';
import { BrutalButton } from '../components/ui/BrutalButton';
import {
  ArchSticker,
  CornerPixels,
  PinkStarburst,
  RetroCameraIllustration,
  SmileySticker,
  SparkleStar,
} from '../components/ui/Sticker';
import { PhotoStrip } from '../components/booth/PhotoStrip';
import { AdSlot } from '../components/ads/AdSlot';
import { useBoothStore } from '../store/boothStore';
import { composePhotoStrip } from '../utils/canvas';
import {
  downloadBlob,
  getExportFilename,
  shareOrDownloadBlob,
} from '../utils/download';
import { trackPhotoDownloaded, trackPhotoShared } from '../utils/analytics';

export const Result: React.FC = () => {
  const navigate = useNavigate();
  const {
    selectedFrame,
    photos,
    resultBlob,
    resultUrl,
    setResult,
    resetPhotosForRetakeSession,
  } = useBoothStore();

  const [isGenerating, setIsGenerating] = useState(true);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedFrame || photos.length < selectedFrame.photoCount) {
      navigate('/frame', { replace: true });
    }
  }, [selectedFrame, photos.length, navigate]);

  useEffect(() => {
    if (!selectedFrame || photos.length < selectedFrame.photoCount) return;

    let cancelled = false;
    setIsGenerating(true);

    const timer = window.setTimeout(async () => {
      try {
        const { blob, url } = await composePhotoStrip(selectedFrame, photos);
        if (!cancelled) {
          setResult(blob, url);
          setIsGenerating(false);
        } else {
          URL.revokeObjectURL(url);
        }
      } catch {
        if (!cancelled) {
          setIsGenerating(false);
        }
      }
    }, 320);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [selectedFrame, photos, setResult]);

  const showToast = (msg: string) => {
    setFeedbackToast(msg);
    window.setTimeout(() => {
      setFeedbackToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const handleDownload = () => {
    if (!resultBlob || !selectedFrame) return;
    downloadBlob(resultBlob, getExportFilename());
    trackPhotoDownloaded(selectedFrame);
    showToast('PNG DOWNLOADED!');
  };

  const handleShare = async () => {
    if (!resultBlob || !selectedFrame) return;
    const outcome = await shareOrDownloadBlob(resultBlob, getExportFilename());
    if (outcome === 'shared') {
      trackPhotoShared(selectedFrame, 'shared');
      showToast('PHOTO SHARED!');
    } else if (outcome === 'downloaded') {
      trackPhotoShared(selectedFrame, 'downloaded_fallback');
      showToast('SHARE UNSUPPORTED — SAVED PNG!');
    }
  };

  const handleTakeAnother = () => {
    resetPhotosForRetakeSession();
    navigate('/frame');
  };

  if (!selectedFrame) return null;

  return (
    <PageShell
      metaText="STEP 5 / 5 • RESULT"
      decorations={
        <>
          <ArchSticker
            color="#35B7A5"
            size={80}
            className="fixed sm:absolute -left-10 top-[15%] rotate-[22deg] z-0"
          />
          <ArchSticker
            color="#F05A9D"
            size={74}
            className="fixed sm:absolute -right-10 top-[16%] -rotate-[22deg] z-0"
          />
          <SmileySticker
            size={54}
            className="fixed sm:absolute -left-6 top-[32%] z-20 pointer-events-none"
          />
          <SmileySticker
            size={50}
            className="fixed sm:absolute -right-5 top-[38%] z-20 pointer-events-none"
          />
          <PinkStarburst
            size={58}
            className="fixed sm:absolute -left-6 top-[53%] z-20 pointer-events-none"
          />
          <ArchSticker
            color="#9B5DE5"
            size={80}
            className="fixed sm:absolute -right-10 top-[58%] -rotate-[18deg] z-0"
          />
          <ArchSticker
            color="#35B7A5"
            size={74}
            className="fixed sm:absolute -left-10 bottom-[20%] rotate-[15deg] z-0"
          />
          <ArchSticker
            color="#35B7A5"
            size={78}
            className="fixed sm:absolute -right-8 -bottom-3 -rotate-[18deg] z-0"
          />
        </>
      }
    >
      {isGenerating || !resultUrl ? (
        <section className="flex-1 flex flex-col items-center justify-center py-12 z-10">
          <div className="bg-[#F8C94A] px-6 py-5 rounded-3xl brutal-border-thick brutal-shadow-lg flex flex-col items-center gap-3 -rotate-2">
            <RotateCw className="w-9 h-9 text-[#252936] animate-spin stroke-[2.8]" />
            <h1 className="font-display text-xl sm:text-2xl text-[#252936] uppercase tracking-wide">
              GENERATING PHOTO...
            </h1>
            <p className="font-mono-meta text-xs text-[#252936]/80">
              COMPOSITING {selectedFrame.name.toUpperCase()}
            </p>
          </div>
        </section>
      ) : (
        <section className="relative z-10 flex-1 flex flex-col items-center justify-center gap-2 pt-0.5">
          {/* Compact Centered Heading */}
          <div className="text-center">
            <h1 className="font-display text-lg sm:text-xl leading-tight tracking-wide text-[#252936] uppercase">
              YOUR PHOTO IS READY!
            </h1>
            <svg
              viewBox="0 0 180 10"
              className="w-36 sm:w-44 h-2.5 mx-auto -mt-0.5"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 7C58 3 122 2.5 176 3.5"
                stroke="#F05A9D"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Centered Large Frame Stage with Edge Stickers */}
          <div className="relative w-full flex items-center justify-center py-1">
            {/* Top-left edge sparkle */}
            <SparkleStar
              color="#9B5DE5"
              size={26}
              className="pointer-events-none absolute top-2 -left-2 sm:-left-1 z-20"
            />

            {/* Top-right edge GOOD VIBES! sticker */}
            <div className="pointer-events-none absolute -top-2 -right-3 sm:-right-4 rotate-[9deg] z-20">
              <div className="relative bg-[#FF66A3] brutal-border brutal-shadow-sm rounded-2xl px-2.5 py-1.5 text-center">
                <span
                  aria-hidden="true"
                  className="absolute top-1 left-1.5 w-2.5 h-2 border-t-[2px] border-l-[2px] border-white/85 rounded-tl"
                />
                <p className="font-display text-xs sm:text-sm leading-[0.98] text-[#252936] uppercase">
                  GOOD
                  <br />
                  VIBES!
                </p>
                <span className="absolute -bottom-1.5 left-3.5 w-3 h-3 bg-[#FF66A3] border-b-[2px] border-r-[2px] border-[#252936] rotate-45" />
              </div>
            </div>

            {/* Main Centered Photo Strip */}
            <PhotoStrip imageUrl={resultUrl} frameName={selectedFrame.name} />

            {/* Bottom-left edge sparkle */}
            <SparkleStar
              color="#F8C94A"
              size={26}
              className="pointer-events-none absolute bottom-3 -left-2 sm:-left-1 z-20"
            />

            {/* Bottom-right edge retro camera sticker */}
            <RetroCameraIllustration
              variant="result"
              className="pointer-events-none absolute -bottom-2 -right-3 sm:-right-4 w-[76px] sm:w-[88px] rotate-[6deg] z-20"
            />
          </div>
        </section>
      )}

      <footer className="relative z-10 flex flex-col gap-2.5 pt-1">
        {feedbackToast ? (
          <BrutalAlert
            variant="success"
            size="sm"
            className="mx-auto uppercase"
          >
            {feedbackToast}
          </BrutalAlert>
        ) : (
          <p className="text-center font-mono-meta text-[10px] font-semibold tracking-wider text-[#252936]/75 uppercase">
            YOUR PHOTOS STAY ON YOUR DEVICE.
          </p>
        )}

        <div className="grid grid-cols-2 gap-3">
          <BrutalButton
            variant="cream"
            size="md"
            onClick={handleTakeAnother}
            className="text-xs sm:text-sm px-3"
          >
            <RotateCw className="w-4 h-4 stroke-[2.6] shrink-0" />
            <span>TAKE ANOTHER</span>
          </BrutalButton>

          <BrutalButton
            variant="yellow"
            size="md"
            glossy
            disabled={!resultBlob || isGenerating}
            onClick={handleDownload}
            className="text-xs sm:text-sm px-3"
          >
            <Download className="w-4 h-4 stroke-[2.8] shrink-0" />
            <span>DOWNLOAD</span>
          </BrutalButton>
        </div>

        <div className="relative grid grid-cols-2 gap-3 pt-0.5">
          <BrutalButton
            variant="cream"
            size="md"
            disabled={isGenerating}
            onClick={() => navigate('/adjust')}
            className="py-3 text-xs sm:text-sm px-3"
          >
            <Move className="w-4 h-4 stroke-[2.6] shrink-0" />
            <span>ATUR POSISI</span>
          </BrutalButton>

          <BrutalButton
            variant="cream"
            size="md"
            disabled={!resultBlob || isGenerating}
            onClick={handleShare}
            className="py-3 text-xs sm:text-sm px-3"
          >
            <Share2 className="w-4 h-4 stroke-[2.6] shrink-0" />
            <span>SHARE</span>
          </BrutalButton>

          <SparkleStar
            color="#9B5DE5"
            size={26}
            className="pointer-events-none absolute -right-2 -bottom-3"
          />
        </div>

        <AdSlot placement="result" className="mt-2" />

        <CornerPixels className="w-16 h-10 -ml-2 -mb-3" />
      </footer>
    </PageShell>
  );
};
