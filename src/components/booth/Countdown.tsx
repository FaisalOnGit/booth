import React from 'react';

interface CountdownProps {
  value: number | null;
}

export const Countdown: React.FC<CountdownProps> = ({ value }) => {
  if (value === null) return null;

  return (
    <div
      key={value}
      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center animate-countdown"
      aria-live="assertive"
    >
      <div className="relative flex items-center justify-center gap-3">
        {/* Left yellow burst rays */}
        <svg
          viewBox="0 0 42 52"
          className="w-9 h-12 shrink-0 drop-shadow-[2px_2px_0px_#252936]"
          fill="none"
          aria-hidden="true"
        >
          <polygon
            points="8,8 38,22 14,22"
            fill="#F8C94A"
            stroke="#252936"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <polygon
            points="4,30 36,34 6,44"
            fill="#F8C94A"
            stroke="#252936"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
        </svg>

        {/* Big Blocky 3D Number */}
        <span className="font-display text-[108px] sm:text-[124px] leading-none countdown-extrude select-none">
          {value}
        </span>

        {/* Right yellow burst rays */}
        <svg
          viewBox="0 0 42 52"
          className="w-9 h-12 shrink-0 drop-shadow-[2px_2px_0px_#252936]"
          fill="none"
          aria-hidden="true"
        >
          <polygon
            points="34,8 4,22 28,22"
            fill="#F8C94A"
            stroke="#252936"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <polygon
            points="38,30 6,34 36,44"
            fill="#F8C94A"
            stroke="#252936"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
};
