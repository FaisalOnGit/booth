import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  FlipHorizontal2,
  ImagePlus,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { PhotoPositionEditor } from '../components/booth/PhotoPositionEditor';
import { BrutalButton } from '../components/ui/BrutalButton';
import { BrutalCard } from '../components/ui/BrutalCard';
import { PageShell } from '../components/ui/PageShell';
import {
  ArchSticker,
  PinkStarburst,
  SmileySticker,
  SparkleStar,
} from '../components/ui/Sticker';
import { useBoothStore } from '../store/boothStore';
import { fileToCapturedPhoto } from '../utils/camera';
import {
  computeSlotPhotoLayout,
  getEffectiveFrameSlots,
} from '../utils/canvas';

export const Adjust: React.FC = () => {
  const navigate = useNavigate();
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  const {
    selectedFrame,
    photos,
    updatePhotoTransform,
    resetPhotoTransform,
    resetAllPhotoTransforms,
    swapPhotos,
    replacePhotoAt,
    clearResult,
    resetPhotosForRetakeSession,
  } = useBoothStore();

  const [activeSlotIndex, setActiveSlotIndex] = useState(0);
  const [showGuides, setShowGuides] = useState(true);

  useEffect(() => {
    if (!selectedFrame || photos.length < selectedFrame.photoCount) {
      navigate('/frame', { replace: true });
    }
  }, [selectedFrame, photos.length, navigate]);

  const activeSlots = useMemo(
    () => (selectedFrame ? getEffectiveFrameSlots(selectedFrame) : []),
    [selectedFrame]
  );

  const safeSlotIndex =
    activeSlots.length > 0 ? Math.min(activeSlotIndex, activeSlots.length - 1) : 0;

  const activePhotoIndex = photos.length > 0 ? safeSlotIndex % photos.length : 0;
  const activePhoto = photos[activePhotoIndex] ?? null;

  const activeScale = activePhoto?.transform?.scale ?? 1;
  const activeMirror = Boolean(activePhoto?.transform?.mirror);

  const hasAnyTransform = useMemo(
    () =>
      photos.some((p) => {
        const t = p.transform;
        if (!t) return false;
        return (
          Math.abs(t.x) > 0.001 ||
          Math.abs(t.y) > 0.001 ||
          Math.abs(t.scale - 1) > 0.001 ||
          Boolean(t.mirror)
        );
      }),
    [photos]
  );

  if (!selectedFrame || !activePhoto) return null;

  const handleZoomChange = (nextRawScale: number) => {
    const clampedScale = Math.round(Math.min(3, Math.max(1, nextRawScale)) * 100) / 100;
    const slot = activeSlots[safeSlotIndex];
    const fw = selectedFrame.imageWidth || 900;
    const fh = selectedFrame.imageHeight || 1600;
    const layout = computeSlotPhotoLayout(
      activePhoto.width,
      activePhoto.height,
      (slot?.width ?? 0.8) * fw,
      (slot?.height ?? 0.25) * fh,
      {
        x: activePhoto.transform?.x ?? 0,
        y: activePhoto.transform?.y ?? 0,
        scale: clampedScale,
        mirror: activePhoto.transform?.mirror,
      }
    );

    updatePhotoTransform(activePhoto.id, {
      scale: clampedScale,
      x: layout.clampedX,
      y: layout.clampedY,
    });
  };

  const handleSwapSlot = (direction: -1 | 1) => {
    const targetSlot = safeSlotIndex + direction;
    if (targetSlot < 0 || targetSlot >= photos.length) return;
    swapPhotos(activePhotoIndex, targetSlot);
    setActiveSlotIndex(targetSlot);
  };

  const handleReplaceFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const captured = await fileToCapturedPhoto(file);
      replacePhotoAt(activePhotoIndex, captured);
    } catch {
      // Ignore invalid image file
    }
  };

  const handleRetakeCamera = () => {
    resetPhotosForRetakeSession();
    navigate('/camera');
  };

  const handleFinish = () => {
    clearResult();
    navigate('/result');
  };

  return (
    <PageShell
      metaText="STEP 4 / 5 • ADJUST POSITION"
      decorations={
        <>
          <PinkStarburst
            size={56}
            className="fixed sm:absolute -left-5 top-[18%] z-0 pointer-events-none"
          />
          <ArchSticker
            color="#35B7A5"
            size={74}
            className="fixed sm:absolute -right-8 top-[28%] rotate-[30deg] z-0"
          />
          <SmileySticker
            size={52}
            className="fixed sm:absolute -right-4 bottom-[22%] z-0 pointer-events-none"
          />
          <ArchSticker
            color="#9B5DE5"
            size={70}
            className="fixed sm:absolute -left-8 bottom-[14%] -rotate-[20deg] z-0"
          />
        </>
      }
    >
      {/* Hidden input for single-slot photo replacement */}
      <input
        ref={replaceInputRef}
        type="file"
        accept="image/*"
        onChange={handleReplaceFile}
        className="hidden"
      />

      {/* Compact Title Row */}
      <section className="relative z-10 flex items-center justify-between gap-2 pt-0.5">
        <div className="-rotate-[2deg] origin-left">
          <h1 className="font-display text-xl xs:text-2xl leading-none text-[#252936] uppercase">
            ATUR POSISI FOTO.
          </h1>
          <p className="font-mono-meta text-[10px] sm:text-[11px] font-semibold text-[#252936]/80 uppercase mt-0.5">
            GESER, ZOOM &amp; TUKAR URUTAN SLOT
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowGuides((v) => !v)}
          className={`px-2.5 py-1.5 rounded-xl brutal-interactive-sm font-mono-meta text-[10px] font-bold uppercase inline-flex items-center gap-1 shrink-0 ${
            showGuides ? 'bg-[#FBF7F2]' : 'bg-[#F8C94A]'
          }`}
        >
          {showGuides ? (
            <>
              <EyeOff className="w-3.5 h-3.5" />
              <span>CLEAN</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5" />
              <span>SLOT</span>
            </>
          )}
        </button>
      </section>

      {/* Interactive Live Frame Stage */}
      <section className="relative z-10">
        <PhotoPositionEditor
          frame={selectedFrame}
          photos={photos}
          activeSlotIndex={safeSlotIndex}
          showGuides={showGuides}
          onSelectSlot={setActiveSlotIndex}
          onUpdateTransform={updatePhotoTransform}
        />
      </section>

      {/* Slot & Transform Controls Card */}
      <section className="relative z-10">
        <BrutalCard shadowSize="md" className="p-3 sm:p-3.5 flex flex-col gap-2.5">
          {/* Slot Thumbnail Strip + Reorder */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              {activeSlots.map((slot, idx) => {
                const photo = photos[idx % photos.length];
                const active = idx === safeSlotIndex;
                return (
                  <button
                    key={slot.id || idx}
                    type="button"
                    onClick={() => setActiveSlotIndex(idx)}
                    className={`relative w-11 h-11 rounded-xl overflow-hidden shrink-0 transition-transform cursor-pointer ${
                      active
                        ? 'border-[2.5px] border-[#252936] ring-2 ring-[#F05A9D] -translate-y-0.5 shadow-[2px_2px_0px_#252936]'
                        : 'border-[2px] border-[#252936]/70 opacity-80 hover:opacity-100'
                    }`}
                  >
                    {photo && (
                      <img
                        src={photo.url}
                        alt={`Foto ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <span
                      className={`absolute bottom-0 right-0 px-1 py-0.5 text-[8px] font-mono-meta font-bold leading-none border-tl border-[#252936] ${
                        active
                          ? 'bg-[#F05A9D] text-[#252936]'
                          : 'bg-[#252936] text-[#FBF7F2]'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Swap Order Buttons */}
            {photos.length > 1 && (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  disabled={safeSlotIndex === 0}
                  onClick={() => handleSwapSlot(-1)}
                  title="Tukar dengan slot sebelumnya"
                  className="px-2 py-1.5 rounded-xl bg-[#F7F0E8] hover:bg-[#F8C94A] border-[2px] border-[#252936] disabled:opacity-35 font-mono-meta text-[10px] font-bold uppercase cursor-pointer"
                >
                  ← TUKAR
                </button>
                <button
                  type="button"
                  disabled={safeSlotIndex >= photos.length - 1}
                  onClick={() => handleSwapSlot(1)}
                  title="Tukar dengan slot berikutnya"
                  className="px-2 py-1.5 rounded-xl bg-[#F7F0E8] hover:bg-[#F8C94A] border-[2px] border-[#252936] disabled:opacity-35 font-mono-meta text-[10px] font-bold uppercase cursor-pointer"
                >
                  TUKAR →
                </button>
              </div>
            )}
          </div>

          {/* Zoom Slider Row */}
          <div className="flex items-center gap-2 bg-[#F7F0E8] px-2.5 py-2 rounded-xl border-[2px] border-[#252936]">
            <span className="font-mono-meta text-[10px] font-bold uppercase text-[#252936] shrink-0">
              ZOOM #{safeSlotIndex + 1}
            </span>

            <button
              type="button"
              aria-label="Zoom out"
              disabled={activeScale <= 1}
              onClick={() => handleZoomChange(activeScale - 0.15)}
              className="w-7 h-7 rounded-lg bg-[#FBF7F2] border-[1.8px] border-[#252936] flex items-center justify-center disabled:opacity-40 cursor-pointer shrink-0"
            >
              <Minus className="w-3.5 h-3.5 stroke-[2.8]" />
            </button>

            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={activeScale}
              onChange={(e) => handleZoomChange(Number(e.target.value))}
              aria-label="Zoom foto"
              className="flex-1 accent-[#F05A9D] cursor-pointer min-w-0"
            />

            <button
              type="button"
              aria-label="Zoom in"
              disabled={activeScale >= 3}
              onClick={() => handleZoomChange(activeScale + 0.15)}
              className="w-7 h-7 rounded-lg bg-[#FBF7F2] border-[1.8px] border-[#252936] flex items-center justify-center disabled:opacity-40 cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.8]" />
            </button>

            <span className="w-10 text-right font-mono-meta text-[10px] font-bold text-[#252936] shrink-0">
              {activeScale.toFixed(1)}×
            </span>
          </div>

          {/* Quick Actions: Flip, Replace Photo, Reset */}
          <div className="flex items-center justify-between gap-1.5 flex-wrap">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  updatePhotoTransform(activePhoto.id, { mirror: !activeMirror })
                }
                className={`px-2.5 py-1.5 rounded-xl border-[2px] border-[#252936] font-mono-meta text-[10px] font-bold uppercase inline-flex items-center gap-1 cursor-pointer ${
                  activeMirror ? 'bg-[#35B7A5]' : 'bg-[#FBF7F2] hover:bg-[#F7F0E8]'
                }`}
              >
                <FlipHorizontal2 className="w-3.5 h-3.5" />
                <span>CERMIN</span>
              </button>

              <button
                type="button"
                onClick={() => replaceInputRef.current?.click()}
                className="px-2.5 py-1.5 rounded-xl bg-[#FBF7F2] hover:bg-[#F8C94A] border-[2px] border-[#252936] font-mono-meta text-[10px] font-bold uppercase inline-flex items-center gap-1 cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                <span>GANTI FOTO</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => resetPhotoTransform(activePhoto.id)}
                className="px-2.5 py-1.5 rounded-xl bg-[#FBF7F2] hover:bg-[#F7F0E8] border-[2px] border-[#252936] font-mono-meta text-[10px] font-bold uppercase inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>RESET</span>
              </button>

              {hasAnyTransform && (
                <button
                  type="button"
                  onClick={resetAllPhotoTransforms}
                  className="px-2 py-1.5 rounded-xl bg-[#FF7A8A] border-[2px] border-[#252936] font-mono-meta text-[10px] font-bold uppercase cursor-pointer"
                >
                  RESET SEMUA
                </button>
              )}
            </div>
          </div>
        </BrutalCard>
      </section>

      {/* Bottom Navigation */}
      <footer className="relative z-10 flex items-center justify-between gap-3 pt-0.5">
        <BrutalButton
          variant="cream"
          size="md"
          onClick={handleRetakeCamera}
          className="min-w-[125px]"
        >
          <ArrowLeft className="w-4 h-4 stroke-[2.8]" />
          <span>ULANG</span>
        </BrutalButton>

        <SparkleStar color="#9B5DE5" size={24} className="shrink-0 -mb-3" />

        <BrutalButton
          variant="yellow"
          size="md"
          glossy
          onClick={handleFinish}
          className="min-w-[155px]"
        >
          <span>SELESAI</span>
          <ArrowRight className="w-4 h-4 stroke-[2.8]" />
        </BrutalButton>
      </footer>
    </PageShell>
  );
};
