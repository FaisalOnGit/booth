import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, SlidersHorizontal } from 'lucide-react';
import { PageShell } from '../components/ui/PageShell';
import { BrutalButton } from '../components/ui/BrutalButton';
import { BrutalCard } from '../components/ui/BrutalCard';
import { FramePreview } from '../components/booth/FramePreview';
import {
  ArchSticker,
  CameraLogoIcon,
  CornerPixels,
  PixelCursor,
  RetroCameraIllustration,
  SmileySticker,
  SparkleStar,
} from '../components/ui/Sticker';
import { useBoothStore } from '../store/boothStore';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { frames, framesLoading, selectedFrame, selectFrame, loadFrames } = useBoothStore();

  useEffect(() => {
    void loadFrames();
  }, [loadFrames]);

  const previewFrames = frames.slice(0, 3);

  return (
    <PageShell
      metaText="CAPTURE. CUSTOMIZE. KEEP."
      decorations={
        <>
          <ArchSticker
            color="#35B7A5"
            size={84}
            className="fixed sm:absolute -left-9 top-[49%] -rotate-[58deg] z-0 opacity-95"
          />
          <ArchSticker
            color="#9B5DE5"
            size={80}
            className="fixed sm:absolute -right-8 top-[47%] rotate-[22deg] z-0 opacity-95"
          />
          <ArchSticker
            color="#F05A9D"
            size={76}
            className="fixed sm:absolute -left-8 bottom-[10%] rotate-[18deg] z-0 opacity-95"
          />
        </>
      }
    >
      {/* Hero Section */}
      <section className="relative grid grid-cols-12 items-center gap-1 pt-2 pb-1">
        <div className="col-span-7 z-10 -rotate-[5deg] origin-left pl-1">
          <h1 className="font-display text-[32px] xs:text-[36px] sm:text-[42px] leading-[0.96] tracking-tight text-[#252936] uppercase">
            <span className="block">TAKE YOUR</span>
            <span className="block mb-1.5">PHOTO.</span>
            <span className="inline-block bg-[#F05A9D] px-2.5 py-1.5 -ml-1.5 border-[2px] border-[#252936] shadow-[3px_3px_0px_#252936]">
              <span className="block">MAKE IT</span>
              <span className="block">SPECIAL.</span>
            </span>
          </h1>
          <svg
            viewBox="0 0 180 14"
            className="w-36 sm:w-44 h-3.5 mt-2 ml-4"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M3 10C54 4 118 3 176 5"
              stroke="#252936"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="col-span-5 relative -ml-5 sm:-ml-3 z-10">
          <RetroCameraIllustration
            variant="hero"
            showSpeechBubble
            className="w-[185px] sm:w-[210px] -mr-4 ml-auto"
          />
        </div>
      </section>

      {/* Primary CTA Row */}
      <section className="relative flex items-center justify-center py-1 z-10">
        <div className="relative inline-flex items-center">
          <svg
            viewBox="0 0 28 32"
            className="w-6 h-7 mr-2 -mt-4 shrink-0"
            fill="none"
            aria-hidden="true"
          >
            <line
              x1="10"
              y1="4"
              x2="22"
              y2="15"
              stroke="#252936"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <line
              x1="3"
              y1="20"
              x2="18"
              y2="23"
              stroke="#252936"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </svg>

          <BrutalButton
            variant="yellow"
            size="lg"
            glossy
            onClick={() => navigate('/frame')}
            className="min-w-[260px] sm:min-w-[295px]"
          >
            <CameraLogoIcon className="w-9 h-9 -my-1.5 -ml-1 shrink-0" />
            <span>START BOOTH</span>
            <ArrowRight className="w-5 h-5 stroke-[2.8]" />
          </BrutalButton>
        </div>
      </section>

      {/* Live Available Frames Quick Picker */}
      <section className="relative z-10">
        <BrutalCard shadowSize="lg" className="p-4 sm:p-5">
          <div className="flex items-center gap-2.5 mb-3.5">
            <SparkleStar color="#9B5DE5" size={24} />
            <h2 className="font-display text-sm sm:text-base tracking-wide uppercase text-[#252936] shrink-0">
              READY FRAMES
            </h2>
            <div className="flex-1 h-[2px] bg-[#252936]" />
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="px-2 py-0.5 rounded-lg bg-[#F7F0E8] hover:bg-[#F8C94A] border-[1.8px] border-[#252936] font-mono-meta text-[10px] font-bold uppercase inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <SlidersHorizontal className="w-3 h-3" />
              <span>ADMIN</span>
            </button>
          </div>

          {previewFrames.length > 0 ? (
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              {previewFrames.map((frame) => (
                <div key={frame.id} className="flex flex-col gap-1">
                  <FramePreview
                    frame={frame}
                    selected={selectedFrame?.id === frame.id}
                    onSelect={(picked) => {
                      selectFrame(picked);
                      navigate('/frame');
                    }}
                  />
                  <span className="font-mono-meta text-[10px] font-bold text-center text-[#252936] truncate uppercase">
                    {frame.name}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-4 text-center flex flex-col items-center gap-2">
              <p className="font-mono-meta text-xs font-semibold text-[#252936] uppercase">
                {framesLoading ? 'MEMUAT FRAME...' : 'BELUM ADA FRAME DIUPLOAD'}
              </p>
              {!framesLoading && (
                <BrutalButton
                  variant="cream"
                  size="sm"
                  onClick={() => navigate('/admin')}
                >
                  UPLOAD FRAME DI DASHBOARD
                </BrutalButton>
              )}
            </div>
          )}
        </BrutalCard>
      </section>

      {/* Footer Microcopy & Stickers */}
      <footer className="relative flex items-end justify-between pt-2 pb-1 z-10">
        <div className="flex items-start gap-2.5 flex-1 min-w-0 pr-2">
          <PixelCursor className="shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="font-mono-meta text-[11px] sm:text-xs font-semibold leading-snug text-[#252936] uppercase">
              NO LOGIN. NO ACCOUNT.
            </p>
            <div className="flex items-center gap-2">
              <p className="font-mono-meta text-[11px] sm:text-xs font-semibold leading-snug text-[#252936] uppercase shrink-0">
                JUST PHOTOS.
              </p>
              <div className="flex-1 h-[1.8px] bg-[#252936]" />
            </div>
          </div>
        </div>

        <div className="relative flex items-end shrink-0 -mr-1">
          <SmileySticker size={56} className="relative z-10 -mr-3 mb-1" />
          <CornerPixels className="w-12 h-8 opacity-95" />
        </div>
      </footer>
    </PageShell>
  );
};
