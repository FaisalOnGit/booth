import React from 'react';
import { Check } from 'lucide-react';
import type { FrameTemplate } from '../../types/booth';

interface FramePreviewProps {
  frame: FrameTemplate;
  selected?: boolean;
  onSelect?: (frame: FrameTemplate) => void;
  className?: string;
}

export const FramePreview: React.FC<FramePreviewProps> = ({
  frame,
  selected = false,
  onSelect,
  className = '',
}) => {
  const imgW = frame.imageWidth && frame.imageWidth > 0 ? frame.imageWidth : 9;
  const imgH = frame.imageHeight && frame.imageHeight > 0 ? frame.imageHeight : 16;
  const customImageIsWiderThanCard = imgW / imgH >= 3 / 4.25;

  const artwork = (
    <div className="relative w-full h-full rounded-[12px] overflow-hidden border-[2px] border-[#252936] bg-[#FBF7F2] flex items-center justify-center p-1">
      {frame.imageUrl ? (
        <div
          className={`relative overflow-hidden ${
            customImageIsWiderThanCard ? 'w-full h-auto' : 'h-full w-auto'
          }`}
          style={{ aspectRatio: `${imgW} / ${imgH}` }}
        >
          {(frame.slots ?? []).map((slot, idx) => (
            <div
              key={slot.id || idx}
              className="absolute bg-[#C6C5C9]"
              style={{
                left: `${slot.x * 100}%`,
                top: `${slot.y * 100}%`,
                width: `${slot.width * 100}%`,
                height: `${slot.height * 100}%`,
              }}
            />
          ))}
          <img
            src={frame.imageUrl}
            alt={frame.name}
            className="relative z-10 w-full h-full object-contain block"
          />
        </div>
      ) : (
        <span className="font-mono-meta text-[8px] font-bold text-center px-1 uppercase text-[#252936]">
          UPLOAD FRAME PNG
        </span>
      )}

      <span className="absolute bottom-1.5 right-1.5 z-20 px-1.5 py-0.5 rounded-md bg-[#252936] text-[#FBF7F2] font-mono-meta text-[8px] font-bold tracking-tight">
        {frame.photoCount}P
      </span>
    </div>
  );

  if (!onSelect) {
    return (
      <div
        className={`relative w-full aspect-[3/4.25] rounded-[18px] p-2 bg-[#FBF7F2] brutal-border brutal-shadow-sm ${className}`}
      >
        {artwork}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(frame)}
      aria-pressed={selected}
      className={`group relative w-full aspect-[3/4.25] rounded-[18px] p-2 text-left transition-all duration-150 cursor-pointer focus:outline-none ${
        selected
          ? 'bg-[#F05A9D] brutal-border-thick -translate-x-[2px] -translate-y-[2px] shadow-[6px_6px_0px_#252936]'
          : 'bg-[#FBF7F2] brutal-border brutal-shadow-sm hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[5px_5px_0px_#252936]'
      } ${className}`}
    >
      {selected && (
        <span
          aria-label="Selected"
          className="absolute -top-2.5 -right-2.5 z-20 w-7 h-7 rounded-full bg-[#FF66A3] brutal-border flex items-center justify-center shadow-[2px_2px_0px_#252936]"
        >
          <Check className="w-4 h-4 text-white stroke-[3.5]" />
        </span>
      )}
      {artwork}
    </button>
  );
};
