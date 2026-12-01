import React from 'react';
import { Check } from 'lucide-react';
import type { FrameTemplate } from '../../types/booth';

interface FramePreviewProps {
  frame: FrameTemplate;
  selected: boolean;
  onSelect: (frame: FrameTemplate) => void;
}

export const FramePreview: React.FC<FramePreviewProps> = ({
  frame,
  selected,
  onSelect,
}) => {
  return (
    <button
      type="button"
      onClick={() => onSelect(frame)}
      aria-pressed={selected}
      className={`group relative w-full aspect-[3/4.25] rounded-[18px] p-2 text-left transition-all duration-150 cursor-pointer focus:outline-none ${
        selected
          ? 'bg-[#F05A9D] brutal-border-thick -translate-x-[2px] -translate-y-[2px] shadow-[6px_6px_0px_#252936]'
          : 'bg-[#FBF7F2] brutal-border brutal-shadow-sm hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[5px_5px_0px_#252936]'
      }`}
    >
      {/* Selected Pink Checkmark Badge */}
      {selected && (
        <span
          aria-label="Selected"
          className="absolute -top-2.5 -right-2.5 z-20 w-7 h-7 rounded-full bg-[#FF66A3] brutal-border flex items-center justify-center shadow-[2px_2px_0px_#252936]"
        >
          <Check className="w-4 h-4 text-white stroke-[3.5]" />
        </span>
      )}

      {/* Inner Frame Artwork */}
      <div className="relative w-full h-full rounded-[12px] overflow-hidden bg-[#FBF7F2] border-[2px] border-[#252936] flex flex-col justify-between">
        {frame.variant === 'classic-strip' && (
          <div className="relative w-full h-full p-2 flex flex-col justify-between bg-[#FBF7F2]">
            {/* Mini pink spiky sticker top-left */}
            <svg
              viewBox="0 0 32 32"
              className="absolute top-0.5 left-0.5 w-6 h-6 z-10"
              aria-hidden="true"
            >
              <polygon
                points="16,2 19,10 28,7 22,14 30,19 21,21 25,29 17,23 11,30 12,21 3,22 10,16 4,9 12,11"
                fill="#F05A9D"
                stroke="#252936"
                strokeWidth="2.2"
              />
            </svg>
            {/* Mini smiley right */}
            <div className="absolute top-[26%] right-0.5 w-5 h-5 rounded-full bg-[#F8C94A] border-[1.8px] border-[#252936] z-10 flex items-center justify-center text-[8px] font-bold">
              :)
            </div>
            {/* 3 stacked preview slots (representing strip) */}
            <div className="flex-1 flex flex-col gap-1.5 px-1.5 pt-1 pb-1">
              <div className="flex-1 bg-[#C6C5C9] border-[1.6px] border-[#252936] rounded-[3px]" />
              <div className="flex-1 bg-[#C6C5C9] border-[1.6px] border-[#252936] rounded-[3px]" />
              <div className="flex-1 bg-[#C6C5C9] border-[1.6px] border-[#252936] rounded-[3px]" />
            </div>
            <div className="flex items-end justify-between px-1 pt-0.5">
              {/* Mini teal checker */}
              <div className="grid grid-cols-3 gap-[1px] w-5 h-3.5">
                <span className="bg-[#35B7A5] border-[0.5px] border-[#252936]" />
                <span />
                <span className="bg-[#35B7A5] border-[0.5px] border-[#252936]" />
                <span />
                <span className="bg-[#35B7A5] border-[0.5px] border-[#252936]" />
                <span />
              </div>
              <span className="font-display text-[7.5px] leading-[1] text-[#252936] -rotate-6 text-right">
                BRUTAL
                <br />
                BOOTH
              </span>
            </div>
          </div>
        )}

        {frame.variant === 'polaroid' && (
          <div className="w-full h-full p-2.5 flex flex-col justify-between bg-[#FBF7F2]">
            <div className="flex-1 flex flex-col gap-1.5">
              <div className="flex-1 bg-[#C6C5C9] border-[1.6px] border-[#252936] rounded-[2px]" />
              <div className="flex-1 bg-[#C6C5C9] border-[1.6px] border-[#252936] rounded-[2px]" />
            </div>
            <div className="pt-2 flex items-center justify-between">
              <span className="font-hand text-[12px] font-bold leading-none text-[#252936] -rotate-3">
                Good Vibes!
              </span>
              <span className="w-4 h-4 rounded-full bg-[#F8C94A] border-[1.5px] border-[#252936] inline-flex items-center justify-center text-[7px] font-bold">
                :)
              </span>
            </div>
          </div>
        )}

        {frame.variant === 'film-strip' && (
          <div className="relative w-full h-full bg-[#1E222D] px-3.5 py-2 flex flex-col gap-1.5 justify-between">
            {/* Yellow tape top-right */}
            <span className="absolute top-1 -right-2 w-9 h-2.5 bg-[#F8C94A] border-[1.5px] border-[#252936] rotate-[24deg] z-10" />
            {/* Left sprockets */}
            <div className="absolute inset-y-2 left-1 flex flex-col justify-between">
              {Array.from({ length: 7 }).map((_, idx) => (
                <span key={idx} className="w-1.5 h-1.5 rounded-[1px] bg-[#FBF7F2]" />
              ))}
            </div>
            {/* Right sprockets */}
            <div className="absolute inset-y-2 right-1 flex flex-col justify-between">
              {Array.from({ length: 7 }).map((_, idx) => (
                <span key={idx} className="w-1.5 h-1.5 rounded-[1px] bg-[#FBF7F2]" />
              ))}
            </div>
            <div className="flex-1 bg-[#C6C5C9] rounded-[2px]" />
            <div className="flex-1 bg-[#C6C5C9] rounded-[2px]" />
            <div className="flex-1 bg-[#C6C5C9] rounded-[2px]" />
          </div>
        )}

        {frame.variant === 'win98' && (
          <div className="relative w-full h-full bg-[#F4F6FA] flex flex-col justify-between">
            {/* Blue Win98 Header */}
            <div className="h-4 bg-[#7FB3FF] border-b-[1.8px] border-[#252936] px-1.5 flex items-center justify-between">
              <span className="text-[7px] font-bold text-[#252936] truncate">My Photo</span>
              <span className="w-2.5 h-2.5 bg-[#FF7A8A] border-[1.2px] border-[#252936] inline-block" />
            </div>
            <div className="flex-1 p-1.5 flex flex-col gap-1">
              <div className="flex-1 bg-[#C6C5C9] border-[1.5px] border-[#252936]" />
              <div className="flex-1 bg-[#C6C5C9] border-[1.5px] border-[#252936]" />
            </div>
            {/* Progress bar footer */}
            <div className="px-1.5 pb-1.5 flex items-center gap-0.5">
              <span className="w-2 h-1.5 bg-[#6EA8FF]" />
              <span className="w-2 h-1.5 bg-[#6EA8FF]" />
              <span className="w-2 h-1.5 bg-[#6EA8FF]" />
              <span className="w-2 h-1.5 bg-[#D5E2FA]" />
            </div>
          </div>
        )}

        {frame.variant === 'organic' && (
          <div
            className="relative w-full h-full p-2 flex flex-col"
            style={{
              background:
                'conic-gradient(from 45deg, #F05A9D, #F8C94A, #6EA8FF, #35B7A5, #9B5DE5, #F05A9D)',
            }}
          >
            {/* Pixel heart top-right */}
            <span className="absolute top-1 right-1 z-10 text-[11px] leading-none drop-shadow-[1px_1px_0px_#252936]">
              🩷
            </span>
            <div className="w-full h-full rounded-[14px] bg-[#FBF7F2] border-[1.8px] border-[#252936] p-1.5 flex flex-col gap-1">
              <div className="flex-1 bg-[#C6C5C9] border-[1.4px] border-[#252936] rounded-[6px]" />
              <div className="flex-1 bg-[#C6C5C9] border-[1.4px] border-[#252936] rounded-[6px]" />
            </div>
          </div>
        )}

        {frame.variant === 'y2k-cyber' && (
          <div className="relative w-full h-full bg-[#FBF7F2] p-2 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-1">
              <span className="w-3.5 h-3.5 rounded-full border-[1.5px] border-[#252936] bg-[#8AC0FF]/40 inline-block" />
              <span className="h-2 w-10 bg-[#6EA8FF] -skew-x-12 inline-block" />
            </div>
            <div className="flex-1 flex flex-col gap-1">
              <div className="flex-1 bg-[#C6C5C9] border-[1.5px] border-[#252936]" />
              <div className="flex-1 bg-[#C6C5C9] border-[1.5px] border-[#252936]" />
            </div>
            <div className="pt-1 flex items-end justify-between">
              <span className="font-display text-[6.5px] leading-[1] text-[#252936]">
                BRUTAL
                <br />
                BOOTH
              </span>
              <span className="font-mono-meta text-[7px] tracking-[-1px] font-bold text-[#252936]">
                ||||| ||||
              </span>
            </div>
          </div>
        )}

        {frame.variant === 'party-pop' && (
          <div className="relative w-full h-full bg-[#F8C94A] p-2 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-1">
              <span className="font-mono-meta text-[7px] font-bold text-[#252936]">★ PARTY</span>
              <span className="w-3 h-3 rounded-full bg-[#9B5DE5] border border-[#252936]" />
            </div>
            <div className="flex-1 flex flex-col gap-1">
              <div className="flex-1 bg-[#C6C5C9] border-[1.5px] border-[#252936]" />
              <div className="flex-1 bg-[#C6C5C9] border-[1.5px] border-[#252936]" />
              <div className="flex-1 bg-[#C6C5C9] border-[1.5px] border-[#252936]" />
            </div>
            <span className="pt-1 font-display text-[6.5px] text-[#252936]">BRUTAL BOOTH</span>
          </div>
        )}

        {frame.variant === 'minimal-clean' && (
          <div className="relative w-full h-full bg-white p-2.5 flex flex-col justify-between">
            <div className="flex-1 flex flex-col gap-1.5">
              <div className="flex-1 bg-[#D5D6DA] border-[1.4px] border-[#252936]" />
              <div className="flex-1 bg-[#D5D6DA] border-[1.4px] border-[#252936]" />
              <div className="flex-1 bg-[#D5D6DA] border-[1.4px] border-[#252936]" />
            </div>
            <div className="pt-1.5 border-t border-[#252936] flex items-center justify-between">
              <span className="font-sans-bold text-[6.5px] font-bold">BRUTAL</span>
              <span className="font-mono-meta text-[6px]">03 SHOTS</span>
            </div>
          </div>
        )}

        {/* Shot count badge overlay bottom-right */}
        <span className="absolute bottom-7 right-1.5 px-1.5 py-0.5 rounded-md bg-[#252936] text-[#FBF7F2] font-mono-meta text-[8px] font-bold tracking-tight">
          {frame.photoCount}P
        </span>
      </div>
    </button>
  );
};
