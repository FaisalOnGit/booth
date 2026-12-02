import React, { useEffect, useRef, useState } from 'react';
import { Move } from 'lucide-react';
import type {
  CapturedPhoto,
  FrameTemplate,
  PhotoTransform,
} from '../../types/booth';
import {
  computeSlotPhotoLayout,
  getEffectiveFrameSlots,
} from '../../utils/canvas';

interface PhotoPositionEditorProps {
  frame: FrameTemplate;
  photos: CapturedPhoto[];
  activeSlotIndex: number;
  showGuides?: boolean;
  onSelectSlot: (slotIndex: number) => void;
  onUpdateTransform: (photoId: string, patch: Partial<PhotoTransform>) => void;
}

interface DragSession {
  pointerId: number;
  photoId: string;
  startClientX: number;
  startClientY: number;
  startX: number;
  startY: number;
  slotWidthPx: number;
  slotHeightPx: number;
  maxOffsetX: number;
  maxOffsetY: number;
}

export const PhotoPositionEditor: React.FC<PhotoPositionEditorProps> = ({
  frame,
  photos,
  activeSlotIndex,
  showGuides = true,
  onSelectSlot,
  onUpdateTransform,
}) => {
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number }>({
    w: frame.imageWidth && frame.imageWidth > 0 ? frame.imageWidth : 900,
    h: frame.imageHeight && frame.imageHeight > 0 ? frame.imageHeight : 1600,
  });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<DragSession | null>(null);

  useEffect(() => {
    if (frame.imageWidth && frame.imageHeight) {
      setNaturalSize({ w: frame.imageWidth, h: frame.imageHeight });
    }
  }, [frame.imageWidth, frame.imageHeight, frame.id]);

  const activeSlots = getEffectiveFrameSlots(frame);
  const frameRatio = naturalSize.w / naturalSize.h;
  const isWideFrame = frameRatio >= 0.82;

  return (
    <div className="relative w-full rounded-[22px] bg-[#EAE2D6] brutal-border brutal-shadow p-3 flex flex-col items-center justify-center overflow-hidden select-none">
      {/* Top Floating Instruction Pill */}
      <div className="mb-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FBF7F2] border-[1.8px] border-[#252936] font-mono-meta text-[10px] font-bold uppercase text-[#252936]">
        <Move className="w-3 h-3 stroke-[2.5]" />
        <span>GESER FOTO LANGSUNG DI DALAM FRAME</span>
      </div>

      {/* Interactive Frame Stage */}
      <div className="relative flex items-center justify-center w-full max-h-[42dvh] sm:max-h-[44dvh]">
        <div
          className={`relative rounded-[12px] overflow-hidden border-[2.5px] border-[#252936] shadow-[5px_5px_0px_#252936] bg-[#FBF7F2] ${
            isWideFrame
              ? 'w-full max-w-[330px] h-auto max-h-[40dvh]'
              : 'h-[39dvh] sm:h-[42dvh] w-auto max-w-full'
          }`}
          style={{ aspectRatio: `${naturalSize.w} / ${naturalSize.h}` }}
        >
          {/* Layer 1: Rendered Photos Inside Clipped Slots */}
          {photos.length > 0 &&
            activeSlots.map((slot, idx) => {
              const photo = photos[idx % photos.length];
              if (!photo) return null;

              const slotPxW = slot.width * naturalSize.w;
              const slotPxH = slot.height * naturalSize.h;
              const layout = computeSlotPhotoLayout(
                photo.width,
                photo.height,
                slotPxW,
                slotPxH,
                photo.transform
              );

              return (
                <div
                  key={slot.id || idx}
                  className="absolute overflow-hidden bg-[#252936]/10"
                  style={{
                    left: `${slot.x * 100}%`,
                    top: `${slot.y * 100}%`,
                    width: `${slot.width * 100}%`,
                    height: `${slot.height * 100}%`,
                  }}
                >
                  <img
                    src={photo.url}
                    alt={`Slot ${idx + 1}`}
                    draggable={false}
                    className="absolute max-w-none select-none pointer-events-none block"
                    style={{
                      left: `${layout.leftPct}%`,
                      top: `${layout.topPct}%`,
                      width: `${layout.widthPct}%`,
                      height: `${layout.heightPct}%`,
                      transform: layout.mirror ? 'scaleX(-1)' : undefined,
                    }}
                  />
                </div>
              );
            })}

          {/* Layer 2: Keyed Frame PNG Overlay */}
          {frame.imageUrl && (
            <img
              src={frame.imageUrl}
              alt={frame.name}
              draggable={false}
              onLoad={(e) => {
                const img = e.currentTarget;
                if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                  setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
                }
              }}
              className="relative z-10 w-full h-full object-contain block pointer-events-none select-none"
            />
          )}

          {/* Layer 3: Transparent Pointer Hit-Targets Per Slot */}
          {photos.length > 0 &&
            activeSlots.map((slot, idx) => {
              const photo = photos[idx % photos.length];
              if (!photo) return null;

              const isSelected = idx === activeSlotIndex;
              const slotPxW = slot.width * naturalSize.w;
              const slotPxH = slot.height * naturalSize.h;
              const layout = computeSlotPhotoLayout(
                photo.width,
                photo.height,
                slotPxW,
                slotPxH,
                photo.transform
              );

              return (
                <div
                  key={`hit-${slot.id || idx}`}
                  role="button"
                  tabIndex={0}
                  aria-label={`Atur posisi foto slot ${idx + 1}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectSlot(idx);
                    }
                  }}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    onSelectSlot(idx);
                    const rect = e.currentTarget.getBoundingClientRect();
                    dragRef.current = {
                      pointerId: e.pointerId,
                      photoId: photo.id,
                      startClientX: e.clientX,
                      startClientY: e.clientY,
                      startX: layout.clampedX,
                      startY: layout.clampedY,
                      slotWidthPx: Math.max(1, rect.width),
                      slotHeightPx: Math.max(1, rect.height),
                      maxOffsetX: layout.maxOffsetX,
                      maxOffsetY: layout.maxOffsetY,
                    };
                    setIsDragging(true);
                    e.currentTarget.setPointerCapture(e.pointerId);
                  }}
                  onPointerMove={(e) => {
                    const session = dragRef.current;
                    if (!session || session.pointerId !== e.pointerId) return;
                    const dx = (e.clientX - session.startClientX) / session.slotWidthPx;
                    const dy = (e.clientY - session.startClientY) / session.slotHeightPx;
                    const nextX = Math.max(
                      -session.maxOffsetX,
                      Math.min(session.maxOffsetX, session.startX + dx)
                    );
                    const nextY = Math.max(
                      -session.maxOffsetY,
                      Math.min(session.maxOffsetY, session.startY + dy)
                    );
                    onUpdateTransform(session.photoId, {
                      x: Math.round(nextX * 1000) / 1000,
                      y: Math.round(nextY * 1000) / 1000,
                    });
                  }}
                  onPointerUp={(e) => {
                    if (dragRef.current?.pointerId === e.pointerId) {
                      dragRef.current = null;
                      setIsDragging(false);
                    }
                  }}
                  onPointerCancel={(e) => {
                    if (dragRef.current?.pointerId === e.pointerId) {
                      dragRef.current = null;
                      setIsDragging(false);
                    }
                  }}
                  className={`absolute z-20 touch-none cursor-grab active:cursor-grabbing transition-shadow ${
                    showGuides && isSelected && !isDragging
                      ? 'ring-[2.5px] ring-inset ring-[#F05A9D] bg-[#F05A9D]/5'
                      : 'hover:ring-[1.5px] hover:ring-inset hover:ring-[#F8C94A]'
                  }`}
                  style={{
                    left: `${slot.x * 100}%`,
                    top: `${slot.y * 100}%`,
                    width: `${slot.width * 100}%`,
                    height: `${slot.height * 100}%`,
                  }}
                >
                  {showGuides && !isDragging && (
                    <span
                      className={`pointer-events-none absolute top-1 left-1 px-1.5 py-0.5 rounded-md border-[1.5px] border-[#252936] font-mono-meta text-[9px] font-bold leading-none shadow-[1.5px_1.5px_0px_#252936] ${
                        isSelected
                          ? 'bg-[#F05A9D] text-[#252936]'
                          : 'bg-[#FBF7F2]/90 text-[#252936]'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                  )}
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};
