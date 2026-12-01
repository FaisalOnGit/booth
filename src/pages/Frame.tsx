import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, SlidersHorizontal } from 'lucide-react';
import { PageShell } from '../components/ui/PageShell';
import { BrutalButton } from '../components/ui/BrutalButton';
import { BrutalCard } from '../components/ui/BrutalCard';
import { FramePreview } from '../components/booth/FramePreview';
import {
  ArchSticker,
  RetroCameraIllustration,
  SparkleStar,
} from '../components/ui/Sticker';
import { useBoothStore } from '../store/boothStore';

const ITEMS_PER_PAGE = 6;

export const Frame: React.FC = () => {
  const navigate = useNavigate();
  const {
    frames,
    framesLoading,
    framesError,
    selectedFrame,
    selectFrame,
    loadFrames,
  } = useBoothStore();

  const [shotFilter, setShotFilter] = useState<'all' | number>('all');
  const [pageIndex, setPageIndex] = useState(0);

  useEffect(() => {
    void loadFrames(true);
  }, [loadFrames]);

  const shotCounts = useMemo(() => {
    const unique = Array.from(new Set(frames.map((f) => f.photoCount))).sort((a, b) => a - b);
    return unique;
  }, [frames]);

  const filteredFrames = useMemo(() => {
    if (shotFilter === 'all') return frames;
    return frames.filter((f) => f.photoCount === shotFilter);
  }, [frames, shotFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredFrames.length / ITEMS_PER_PAGE));
  const safePage = Math.min(pageIndex, totalPages - 1);

  const visibleFrames = useMemo(() => {
    const start = safePage * ITEMS_PER_PAGE;
    return filteredFrames.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredFrames, safePage]);

  const handleFilterChange = (nextFilter: 'all' | number) => {
    setShotFilter(nextFilter);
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

      {/* Shot Filter Bar + Dashboard Button */}
      <section className="relative z-10">
        <div className="flex items-end justify-between mb-1">
          <svg
            viewBox="0 0 36 28"
            className="w-7 h-5 -mb-2 -ml-2"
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

          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#FBF7F2] hover:bg-[#F8C94A] brutal-interactive-sm font-mono-meta text-[10px] font-bold uppercase text-[#252936]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>DASHBOARD FRAME</span>
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Filter jumlah foto"
          className="flex items-center bg-[#FBF7F2] brutal-border brutal-shadow-sm rounded-2xl p-1 overflow-x-auto no-scrollbar"
        >
          <button
            type="button"
            role="tab"
            aria-selected={shotFilter === 'all'}
            onClick={() => handleFilterChange('all')}
            className={`px-3.5 py-1.5 rounded-xl font-sans-bold font-bold text-xs tracking-wide uppercase whitespace-nowrap transition-all cursor-pointer ${
              shotFilter === 'all'
                ? 'bg-[#F05A9D] text-[#252936] border-[2px] border-[#252936] shadow-[2px_2px_0px_#252936]'
                : 'text-[#252936] hover:bg-[#F7F0E8]'
            }`}
          >
            ALL ({frames.length})
          </button>

          {shotCounts.map((count) => {
            const active = shotFilter === count;
            return (
              <React.Fragment key={count}>
                {!active && <span className="h-4 w-[1.5px] bg-[#252936]/35 shrink-0 mx-0.5" />}
                <button
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleFilterChange(count)}
                  className={`px-3.5 py-1.5 rounded-xl font-sans-bold font-bold text-xs tracking-wide uppercase whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-[#F05A9D] text-[#252936] border-[2px] border-[#252936] shadow-[2px_2px_0px_#252936]'
                      : 'text-[#252936] hover:bg-[#F7F0E8]'
                  }`}
                >
                  {count} SHOTS
                </button>
              </React.Fragment>
            );
          })}
        </div>
      </section>

      {/* Frame Cards Grid */}
      <section className="relative z-10 flex-1 flex flex-col justify-center">
        {framesError && (
          <div className="mb-2.5 px-3 py-1.5 rounded-xl bg-[#FF7A8A] brutal-border font-mono-meta text-[10px] font-semibold text-[#252936]">
            ERROR API: {framesError}
          </div>
        )}

        {visibleFrames.length > 0 ? (
          <div className="grid grid-cols-3 gap-3 sm:gap-3.5">
            {visibleFrames.map((frame) => (
              <div key={frame.id} className="flex flex-col gap-1">
                <FramePreview
                  frame={frame}
                  selected={selectedFrame?.id === frame.id}
                  onSelect={selectFrame}
                />
                <span className="font-mono-meta text-[10px] font-bold text-center text-[#252936] truncate uppercase">
                  {frame.name}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <BrutalCard shadowSize="md" className="p-5 text-center flex flex-col items-center gap-3">
            <p className="font-display text-sm uppercase text-[#252936]">
              {framesLoading ? 'LOADING FRAMES...' : 'BELUM ADA FRAME AKTIF'}
            </p>
            {!framesLoading && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                {shotFilter !== 'all' && (
                  <BrutalButton
                    variant="cream"
                    size="sm"
                    onClick={() => handleFilterChange('all')}
                  >
                    TAMPILKAN SEMUA
                  </BrutalButton>
                )}
                <BrutalButton
                  variant="yellow"
                  size="sm"
                  onClick={() => navigate('/admin')}
                >
                  UPLOAD DI DASHBOARD
                </BrutalButton>
              </div>
            )}
          </BrutalCard>
        )}

        {/* Selected Frame Info + Pagination Dots */}
        <div className="mt-3.5 flex items-center justify-between px-1 gap-2">
          <div className="font-mono-meta text-[11px] font-semibold text-[#252936] uppercase truncate">
            {selectedFrame ? (
              <span>
                ★ {selectedFrame.name} • {selectedFrame.subtitle}
              </span>
            ) : (
              <span>SELECT A FRAME TO CONTINUE</span>
            )}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-2 shrink-0">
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
