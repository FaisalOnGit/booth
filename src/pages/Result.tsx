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
import { useBoothStore } from '../store/boothStore';
import { composePhotoStrip } from '../utils/canvas';
import {
  downloadBlob,
  getExportFilename,
  shareOrDownloadBlob,
} from '../utils/download';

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
    if (!resultBlob) return;
    downloadBlob(resultBlob, getExportFilename());
    showToast('PNG DOWNLOADED!');
  };

  const handleShare = async () => {
    if (!resultBlob) return;
    const outcome = await shareOrDownloadBlob(resultBlob, getExportFilename());
    if (outcome === 'shared') {
      showToast('PHOTO SHARED!');
    } else if (outcome === 'downloaded') {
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
            className="fixed sm:absolute -left-9 top-[18%] rotate-[22deg] z-0"
          />
          <SmileySticker
            size={56}
            className="fixed sm:absolute -left-2 top-[30%] z-10 pointer-events-none"
          />
          <SparkleStar
            color="#9B5DE5"
            size={28}
            className="fixed sm:absolute left-4 top-[43%] z-10"
          />
          <PinkStarburst
            size={58}
            className="fixed sm:absolute -left-3 top-[56%] z-10 pointer-events-none"
          />
          <ArchSticker
            color="#9B5DE5"
            size={80}
            className="fixed sm:absolute -right-8 top-[58%] -rotate-[18deg] z-0"
          />
          <ArchSticker
            color="#35B7A5"
            size={74}
            className="fixed sm:absolute -left-9 bottom-[22%] rotate-[15deg] z-0"
          />
          <ArchSticker
            color="#35B7A5"
            size={78}
            className="fixed sm:absolute -right-7 -bottom-3 -rotate-[18deg] z-0"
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
        <section className="relative z-10 grid grid-cols-12 items-center gap-2 pt-1">
          <div className="col-span-7 flex justify-center pl-2">
            <PhotoStrip imageUrl={resultUrl} frameName={selectedFrame.name} />
          </div>

          <div className="col-span-5 flex flex-col items-center justify-between gap-4">
            <div className="relative -rotate-[9deg] w-full max-w-[155px]">
              <div className="relative bg-[#FF66A3] brutal-border brutal-shadow rounded-2xl px-3 py-2.5 text-center">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1.5 left-2 w-3.5 h-2.5 border-t-[2.5px] border-l-[2.5px] border-white/85 rounded-tl-md"
                />
                <p className="font-display text-lg sm:text-xl leading-[0.98] text-[#252936] uppercase">
                  GOOD
                  <br />
                  VIBES!
                </p>
                <span className="absolute -bottom-2.5 left-5 w-4 h-4 bg-[#FF66A3] border-b-[2.5px] border-r-[2.5px] border-[#252936] rotate-45" />
              </div>
            </div>

            <div className="-rotate-[7deg] text-left w-full pl-1 pt-1">
              <h1 className="font-mono-meta font-bold text-sm sm:text-base leading-tight tracking-tight text-[#252936] uppercase">
                YOUR PHOTO
                <br />
                IS READY!
              </h1>
              <svg
                viewBox="0 0 130 10"
                className="w-24 sm:w-28 h-2.5 mt-0.5"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3 7C42 3 88 2.5 127 3"
                  stroke="#F05A9D"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <RetroCameraIllustration
              variant="result"
              className="w-[125px] sm:w-[140px] -mt-1"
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

        <CornerPixels className="w-16 h-10 -ml-2 -mb-3" />
      </footer>
    </PageShell>
  );
};
