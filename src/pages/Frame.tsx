import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PageShell } from '../components/ui/PageShell';
import { BrutalButton } from '../components/ui/BrutalButton';
import { FramePreview } from '../components/booth/FramePreview';
import {
  ArchSticker,
  RetroCameraIllustration,
  SparkleStar,
} from '../components/ui/Sticker';
import { FRAMES, FRAME_CATEGORIES } from '../data/frames';
import { useBoothStore } from '../store/boothStore';
import type { FrameCategory } from '../types/booth';

const ITEMS_PER_PAGE = 6;

export const Frame: React.FC = () => {
  const navigate = useNavigate();
  const { selectedCategory, selectedFrame, setCategory, selectFrame } = useBoothStore();
  const [pageIndex, setPageIndex] = useState(0);

  const filteredFrames = useMemo(() => {
    if (selectedCategory === 'all') return FRAMES;
    return FRAMES.filter((f) => f.category === selectedCategory);
  }, [selectedCategory]);

  const totalPages = Math.max(1, Math.ceil(filteredFrames.length / ITEMS_PER_PAGE));
  const safePage = Math.min(pageIndex, totalPages - 1);

  const visibleFrames = useMemo(() => {
    const start = safePage * ITEMS_PER_PAGE;
    return filteredFrames.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredFrames, safePage]);

  const handleCategoryChange = (cat: FrameCategory) => {
    setCategory(cat);
    setPageIndex(0);
  };

  return (
    <PageShell
      metaText="STEP 2 / 4 • CHOOSE FRAME"
      decorations={
        <>
          <ArchSticker
            color="#35B7A5"
            size={78}
            className="fixed sm:absolute -left-9 bottom-[12%] rotate-[25deg] z-0"
          />
          <ArchSticker
            color="#F05A9D"
            size={74}
            className="fixed sm:absolute -right-8 bottom-[10%] -rotate-[18deg] z-0"
          />
        </>
      }
    >
      {/* Hero Header */}
      <section className="relative grid grid-cols-12 items-center gap-1 pt-1">
        <div className="col-span-7 -rotate-[4deg] origin-left pl-1 z-10">
          <h1 className="font-display text-[28px] xs:text-[32px] sm:text-[36px] leading-[0.98] text-[#252936] uppercase">
            <span className="block">CHOOSE</span>
            <span className="block">YOUR FRAME.</span>
          </h1>
          <div className="mt-2 inline-block">
            <p className="font-mono-meta text-xs sm:text-sm font-semibold tracking-wider text-[#252936] uppercase">
              MAKE IT MORE FUN!
            </p>
            <svg
              viewBox="0 0 150 10"
              className="w-28 h-2.5 ml-auto -mt-0.5"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 7C48 3 98 2.5 146 3.5"
                stroke="#F05A9D"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        <div className="col-span-5 -ml-4 z-10">
          <RetroCameraIllustration
            variant="compact"
            className="w-[155px] sm:w-[175px] ml-auto -mr-2"
          />
        </div>
      </section>

      {/* Category Segmented Bar */}
      <section className="relative z-10">
        {/* Purple comic rays top-left of filter bar */}
        <svg
          viewBox="0 0 36 28"
          className="w-7 h-5 -mb-1 -ml-2"
          fill="none"
          aria-hidden="true"
        >
          <polygon
            points="16,2 25,22 30,4"
            fill="#9B5DE5"
            stroke="#252936"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <polygon
            points="2,14 20,25 8,8"
            fill="#9B5DE5"
            stroke="#252936"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </svg>

        <div
          role="tablist"
          aria-label="Frame categories"
          className="flex items-center bg-[#FBF7F2] brutal-border brutal-shadow-sm rounded-2xl p-1 overflow-x-auto no-scrollbar"
        >
          {FRAME_CATEGORIES.map((cat, index) => {
            const active = selectedCategory === cat.id;
            return (
              <React.Fragment key={cat.id}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`px-3.5 py-1.5 rounded-xl font-sans-bold font-bold text-xs tracking-wide uppercase whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-[#F05A9D] text-[#252936] border-[2px] border-[#252936] shadow-[2px_2px_0px_#252936]'
                      : 'text-[#252936] hover:bg-[#F7F0E8]'
                  }`}
                >
                  {cat.label}
                </button>
                {index < FRAME_CATEGORIES.length - 1 && !active && (
                  <span className="h-4 w-[1.5px] bg-[#252936]/35 shrink-0 mx-0.5" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </section>

      {/* Frame Cards Grid */}
      <section className="relative z-10 flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-3 gap-3 sm:gap-3.5">
          {visibleFrames.map((frame) => (
            <FramePreview
              key={frame.id}
              frame={frame}
              selected={selectedFrame?.id === frame.id}
              onSelect={selectFrame}
            />
          ))}
        </div>

        {/* Selected Frame Info + Pagination Dots */}
        <div className="mt-3.5 flex items-center justify-between px-1">
          <div className="font-mono-meta text-[11px] font-semibold text-[#252936] uppercase truncate">
            {selectedFrame ? (
              <span>
                ★ {selectedFrame.name} • {selectedFrame.photoCount} SHOTS
              </span>
            ) : (
              <span>SELECT A FRAME TO CONTINUE</span>
            )}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              {Array.from({ length: totalPages }).map((_, idx) => {
                const isCurrent = idx === safePage;
                return (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Page ${idx + 1}`}
                    onClick={() => setPageIndex(idx)}
                    className={`w-3 h-3 rounded-full transition-transform cursor-pointer ${
                      isCurrent
                        ? 'bg-[#F05A9D] border-[2px] border-[#252936] scale-110'
                        : 'bg-[#252936]/25 hover:bg-[#252936]/45'
                    }`}
                  />
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Bottom Navigation */}
      <footer className="relative z-10 flex items-center justify-between gap-3 pt-1">
        <BrutalButton
          variant="cream"
          size="md"
          onClick={() => navigate('/')}
          className="min-w-[125px]"
        >
          <ArrowLeft className="w-4 h-4 stroke-[2.8]" />
          <span>BACK</span>
        </BrutalButton>

        <SparkleStar color="#9B5DE5" size={26} className="shrink-0 -mb-4" />

        <BrutalButton
          variant="yellow"
          size="md"
          glossy
          disabled={!selectedFrame}
          onClick={() => navigate('/camera')}
          className="min-w-[155px]"
        >
          <span>NEXT</span>
          <ArrowRight className="w-4 h-4 stroke-[2.8]" />
        </BrutalButton>
      </footer>
    </PageShell>
  );
};
