import React from 'react';

interface CaptureButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

export const CaptureButton: React.FC<CaptureButtonProps> = ({ onClick, disabled }) => {
  return (
    <div className="relative inline-flex items-center justify-center">
      {/* Comic ticks top-right */}
      <svg
        viewBox="0 0 36 32"
        className="pointer-events-none absolute -top-2 -right-7 w-7 h-7"
        fill="none"
        aria-hidden="true"
      >
        <line
          x1="4"
          y1="14"
          x2="10"
          y2="3"
          stroke="#252936"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <line
          x1="12"
          y1="19"
          x2="24"
          y2="10"
          stroke="#252936"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <line
          x1="16"
          y1="26"
          x2="31"
          y2="24"
          stroke="#252936"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </svg>

      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-label="Take photo"
        className="relative w-24 h-24 sm:w-[104px] sm:h-[104px] rounded-full bg-[#F05A9D] brutal-interactive flex items-center justify-center"
      >
        {/* White glossy highlight arc */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2.5 left-3.5 w-8 h-5 border-t-[3px] border-l-[3px] border-white/90 rounded-tl-full -rotate-12"
        />

        {/* Solid dark camera icon inside */}
        <svg viewBox="0 0 44 36" className="w-11 h-9" fill="none" aria-hidden="true">
          <path
            d="M14 5L17 1.5H27L30 5H37C39.2091 5 41 6.79086 41 9V29C41 31.2091 39.2091 33 37 33H7C4.79086 33 3 31.2091 3 29V9C3 6.79086 4.79086 5 7 5H14Z"
            fill="#252936"
          />
          <circle cx="22" cy="19.5" r="8.5" fill="#F05A9D" />
          <circle cx="22" cy="19.5" r="5" fill="#252936" />
          <circle cx="33.5" cy="12" r="2.2" fill="#F05A9D" />
        </svg>
      </button>
    </div>
  );
};
