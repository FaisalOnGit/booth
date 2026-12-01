import React from 'react';

export const CameraLogoIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 28" fill="none" className={className} aria-hidden="true">
    <path
      d="M10 4L12.2 1.5H19.8L22 4H27C28.6569 4 30 5.34315 30 7V23C30 24.6569 28.6569 26 27 26H5C3.34315 26 2 24.6569 2 23V7C2 5.34315 3.34315 4 5 4H10Z"
      fill="#252936"
    />
    <circle cx="16" cy="15" r="6.2" fill="#FBF7F2" />
    <circle cx="16" cy="15" r="3.6" fill="#252936" />
    <circle cx="24.5" cy="9.5" r="1.8" fill="#FBF7F2" />
  </svg>
);

export const HeaderRays: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 46 38"
    fill="none"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <polygon
      points="4,30 18,34 6,21"
      fill="#F8C94A"
      stroke="#252936"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <polygon
      points="12,13 24,26 19,8"
      fill="#F8C94A"
      stroke="#252936"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <polygon
      points="28,4 33,21 38,3"
      fill="#F8C94A"
      stroke="#252936"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
  </svg>
);

export const HeaderChecker: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 60 32"
    fill="none"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <line x1="2" y1="4" x2="2" y2="28" stroke="#252936" strokeWidth="2" />
    <rect x="2" y="12" width="9" height="8" fill="#252936" />
    <rect x="11" y="4" width="9" height="8" fill="#252936" />
    <rect x="11" y="20" width="9" height="8" fill="#252936" />
    <rect x="20" y="12" width="9" height="8" fill="#252936" />
    <rect x="29" y="4" width="9" height="8" fill="#252936" />
    <rect x="29" y="20" width="9" height="8" fill="#252936" />
    <rect x="38" y="12" width="9" height="8" fill="#252936" />
    <rect x="47" y="4" width="11" height="8" fill="#252936" />
    <rect x="47" y="20" width="11" height="8" fill="#252936" />
  </svg>
);

export const SparkleStar: React.FC<{
  color?: string;
  size?: number;
  className?: string;
}> = ({ color = '#9B5DE5', size = 28, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <path
      d="M16 2C17.6 10.6 21.4 14.4 30 16C21.4 17.6 17.6 21.4 16 30C14.4 21.4 10.6 17.6 2 16C10.6 14.4 14.4 10.6 16 2Z"
      fill={color}
      stroke="#252936"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
  </svg>
);

export const PinkStarburst: React.FC<{
  size?: number;
  className?: string;
  color?: string;
}> = ({ size = 64, className = '', color = '#F05A9D' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <polygon
      points="34,6 40,21 56,16 46,29 60,39 44,42 49,58 35,47 24,60 25,43 8,45 20,33 9,20 25,24"
      fill="#252936"
      transform="translate(2.5, 2.5)"
    />
    <polygon
      points="34,6 40,21 56,16 46,29 60,39 44,42 49,58 35,47 24,60 25,43 8,45 20,33 9,20 25,24"
      fill={color}
      stroke="#252936"
      strokeWidth="2.6"
      strokeLinejoin="round"
    />
  </svg>
);

export const SmileySticker: React.FC<{
  size?: number;
  className?: string;
}> = ({ size = 62, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <circle cx="34.5" cy="34.5" r="25" fill="#252936" />
    <circle
      cx="30.5"
      cy="30.5"
      r="25"
      fill="#F8C94A"
      stroke="#252936"
      strokeWidth="2.8"
    />
    <ellipse cx="23.5" cy="24.5" rx="2.6" ry="5" transform="rotate(8 23.5 24.5)" fill="#252936" />
    <ellipse cx="37.5" cy="26" rx="2.6" ry="5" transform="rotate(8 37.5 26)" fill="#252936" />
    <path
      d="M18.5 34.5C21 43 35.5 44.5 41.5 36.5"
      stroke="#252936"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
  </svg>
);

export const ArchSticker: React.FC<{
  color?: string;
  size?: number;
  className?: string;
}> = ({ color = '#35B7A5', size = 76, className = '' }) => (
  <svg
    width={size}
    height={size * 0.65}
    viewBox="0 0 84 54"
    fill="none"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <path
      d="M9 47C9 26.5 24.5 11 45 11C65.5 11 81 26.5 81 47H61C61 37.6 53.9 30 45 30C36.1 30 29 37.6 29 47H9Z"
      fill="#252936"
      transform="translate(2, 3)"
    />
    <path
      d="M6 44C6 23.5 21.5 8 42 8C62.5 8 78 23.5 78 44H58C58 34.6 50.9 27 42 27C33.1 27 26 34.6 26 44H6Z"
      fill={color}
      stroke="#252936"
      strokeWidth="2.6"
      strokeLinejoin="round"
    />
  </svg>
);

export const PixelCursor: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    width="28"
    height="34"
    viewBox="0 0 24 30"
    fill="none"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <path
      d="M3 2V23L8.5 18L12.5 27L16.5 25L12.5 16.5H19.5L3 2Z"
      fill="#FBF7F2"
      stroke="#252936"
      strokeWidth="2.4"
      strokeLinejoin="miter"
    />
  </svg>
);

export const CornerPixels: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    width="68"
    height="44"
    viewBox="0 0 68 44"
    fill="none"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <rect x="0" y="0" width="14" height="14" fill="#252936" />
    <rect x="28" y="0" width="14" height="14" fill="#252936" />
    <rect x="14" y="14" width="14" height="14" fill="#252936" />
    <rect x="42" y="14" width="14" height="14" fill="#252936" />
    <rect x="0" y="28" width="14" height="14" fill="#252936" />
    <rect x="28" y="28" width="14" height="14" fill="#252936" />
    <rect x="56" y="28" width="12" height="12" fill="#252936" />
  </svg>
);

export const RetroCameraIllustration: React.FC<{
  variant?: 'hero' | 'compact' | 'result';
  showSpeechBubble?: boolean;
  className?: string;
}> = ({ variant = 'hero', showSpeechBubble = false, className = '' }) => {
  return (
    <div className={`relative select-none ${className}`}>
      <svg
        viewBox="0 0 240 215"
        fill="none"
        className="w-full h-full overflow-visible"
        aria-hidden="true"
      >
        {/* Top-left blue sparkle on hero/compact */}
        {variant !== 'result' && (
          <path
            d="M44 10C45.3 16.5 48.5 19.7 55 21C48.5 22.3 45.3 25.5 44 32C42.7 25.5 39.5 22.3 33 21C39.5 19.7 42.7 16.5 44 10Z"
            fill="#8AC0FF"
            stroke="#252936"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        )}

        {/* Flash burst or comic rays */}
        {variant === 'hero' ? (
          <polygon
            points="145,48 134,26 160,34 166,6 182,31 205,10 198,38 228,33 207,53 233,65 204,72 214,93 185,78"
            fill="#F8C94A"
            stroke="#252936"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        ) : (
          <g>
            <polygon
              points="158,34 164,8 176,12 164,36"
              fill="#F8C94A"
              stroke="#252936"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <polygon
              points="174,40 194,18 205,28 179,44"
              fill="#F8C94A"
              stroke="#252936"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* Pink tilted backing card with hard shadow */}
        {variant !== 'result' && (
          <g transform="rotate(11 112 114)">
            <rect
              x="26"
              y="47"
              width="172"
              height="136"
              rx="18"
              fill="#252936"
            />
            <rect
              x="21"
              y="42"
              width="172"
              height="136"
              rx="18"
              fill="#F05A9D"
              stroke="#252936"
              strokeWidth="3.2"
            />
          </g>
        )}

        {/* Retro Instant Camera Body */}
        <g transform="rotate(11 118 118)">
          {/* Hard shadow of camera */}
          <rect
            x="45"
            y="62"
            width="150"
            height="112"
            rx="18"
            fill="#252936"
          />
          {/* Pink top accent plate on result variant */}
          {variant === 'result' && (
            <rect
              x="44"
              y="50"
              width="150"
              height="112"
              rx="18"
              fill="#F05A9D"
              stroke="#252936"
              strokeWidth="3.2"
            />
          )}
          {/* Top shutter button */}
          <rect
            x="156"
            y="46"
            width="24"
            height="12"
            rx="4"
            fill="#252936"
          />
          {/* Main cream body */}
          <rect
            x="38"
            y="56"
            width="148"
            height="110"
            rx="16"
            fill="#FBF7F2"
            stroke="#252936"
            strokeWidth="3.2"
          />
          {/* Bottom dark base plate */}
          <path
            d="M38 138H186V150C186 158.837 178.837 166 170 166H54C45.1634 166 38 158.837 38 150V138Z"
            fill="#343949"
            stroke="#252936"
            strokeWidth="3.2"
          />
          <line x1="42" y1="131" x2="178" y2="131" stroke="#252936" strokeWidth="2.5" />

          {/* Pink sensor dot top-left */}
          <circle
            cx="58"
            cy="74"
            r="6.5"
            fill="#F05A9D"
            stroke="#252936"
            strokeWidth="2.6"
          />

          {/* Viewfinder square top-right */}
          <rect
            x="148"
            y="68"
            width="23"
            height="20"
            rx="5"
            fill="#252936"
          />
          <rect x="152" y="72" width="7" height="5" rx="1.5" fill="#687089" />

          {/* Center Multi-Ring Lens */}
          <circle
            cx="111"
            cy="101"
            r="34"
            fill="#FBF7F2"
            stroke="#252936"
            strokeWidth="3.2"
          />
          <circle
            cx="111"
            cy="101"
            r="28"
            fill="#343949"
            stroke="#252936"
            strokeWidth="3"
          />
          <circle cx="111" cy="101" r="19" fill="#1E222D" />
          <circle cx="111" cy="101" r="10" fill="#141720" />
          {/* Lens glass reflection */}
          <ellipse
            cx="102"
            cy="92"
            rx="5"
            ry="3.5"
            transform="rotate(-30 102 92)"
            fill="#68728C"
          />
          <path
            d="M124 121C130 116 133 109 133 101"
            stroke="#FBF7F2"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </g>

        {/* Optional "SAY CHEESE!" Speech Bubble */}
        {showSpeechBubble && (
          <g transform="translate(132, 134) rotate(-11)">
            <path
              d="M12 6H80C86.6 6 92 11.4 92 18V50C92 56.6 86.6 62 80 62H32L20 74L19 62H12C5.4 62 0 56.6 0 50V18C0 11.4 5.4 6 12 6Z"
              fill="#252936"
              transform="translate(4, 4)"
            />
            <path
              d="M12 6H80C86.6 6 92 11.4 92 18V50C92 56.6 86.6 62 80 62H32L20 74L19 62H12C5.4 62 0 56.6 0 50V18C0 11.4 5.4 6 12 6Z"
              fill="#8AC0FF"
              stroke="#252936"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <text
              x="46"
              y="31"
              textAnchor="middle"
              fill="#252936"
              fontFamily="'Archivo Black', sans-serif"
              fontSize="14"
            >
              SAY
            </text>
            <text
              x="46"
              y="48"
              textAnchor="middle"
              fill="#252936"
              fontFamily="'Archivo Black', sans-serif"
              fontSize="13.5"
            >
              CHEESE!
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};

export type DecorativeVibe = 'classic' | 'y2k' | 'film' | 'cute' | 'party' | 'minimal';

export const VibeIcon: React.FC<{ vibe: DecorativeVibe; className?: string }> = ({
  vibe,
  className = 'w-11 h-11',
}) => {
  switch (vibe) {
    case 'classic':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <polygon
            points="24,4 28,16 40,10 33,21 45,26 33,30 39,41 27,34 22,45 19,33 7,38 15,27 4,21 17,19 12,8 22,16"
            fill="#F05A9D"
            stroke="#252936"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'y2k':
      return (
        <svg viewBox="0 0 64 36" fill="none" className="w-14 h-11" aria-hidden="true">
          {/* Pixelated Deal-With-It Sunglasses */}
          <path
            d="M4 11H60V16H56V21H52V26H38V21H34V16H30V21H26V26H12V21H8V16H4V11Z"
            fill="#252936"
          />
          {/* White pixel glints left lens */}
          <rect x="12" y="14" width="4" height="4" fill="#FBF7F2" />
          <rect x="16" y="18" width="4" height="4" fill="#FBF7F2" />
          <rect x="20" y="14" width="4" height="4" fill="#FBF7F2" />
          {/* White pixel glints right lens */}
          <rect x="38" y="14" width="4" height="4" fill="#FBF7F2" />
          <rect x="42" y="18" width="4" height="4" fill="#FBF7F2" />
          <rect x="46" y="14" width="4" height="4" fill="#FBF7F2" />
        </svg>
      );
    case 'film':
      return (
        <svg viewBox="0 0 54 48" fill="none" className={className} aria-hidden="true">
          {/* Film strip tail */}
          <path
            d="M27 18H47V34H37L34 38H27V18Z"
            fill="#4B5166"
            stroke="#252936"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <rect x="31" y="21" width="3" height="3" fill="#FBF7F2" />
          <rect x="37" y="21" width="3" height="3" fill="#FBF7F2" />
          <rect x="42" y="21" width="3" height="3" fill="#FBF7F2" />
          <rect x="31" y="29" width="3" height="3" fill="#FBF7F2" />
          <rect x="37" y="29" width="3" height="3" fill="#FBF7F2" />
          {/* Canister */}
          <rect
            x="13"
            y="8"
            width="10"
            height="5"
            rx="1.5"
            fill="#FBF7F2"
            stroke="#252936"
            strokeWidth="2.2"
          />
          <rect
            x="9"
            y="13"
            width="18"
            height="27"
            rx="2.5"
            fill="#F8C94A"
            stroke="#252936"
            strokeWidth="2.4"
          />
          <line x1="9" y1="18" x2="27" y2="18" stroke="#252936" strokeWidth="2.2" />
          <line x1="9" y1="35" x2="27" y2="35" stroke="#252936" strokeWidth="2.2" />
        </svg>
      );
    case 'cute':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="25.5" cy="25.5" r="18" fill="#252936" />
          <circle
            cx="23.5"
            cy="23.5"
            r="18"
            fill="#F8C94A"
            stroke="#252936"
            strokeWidth="2.5"
          />
          <ellipse cx="18.5" cy="19.5" rx="2" ry="3.8" fill="#252936" />
          <ellipse cx="28.5" cy="19.5" rx="2" ry="3.8" fill="#252936" />
          <path
            d="M15 26.5C17.5 33 29.5 33 32 26.5"
            stroke="#252936"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'party':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle
            cx="24"
            cy="24"
            r="18"
            fill="#8AC0FF"
            stroke="#252936"
            strokeWidth="2.5"
          />
          <ellipse
            cx="24"
            cy="24"
            rx="9"
            ry="18"
            stroke="#252936"
            strokeWidth="2.2"
          />
          <line x1="24" y1="6" x2="24" y2="42" stroke="#252936" strokeWidth="2.2" />
          <line x1="6" y1="24" x2="42" y2="24" stroke="#252936" strokeWidth="2.2" />
          <path d="M9 15H39" stroke="#252936" strokeWidth="2" />
          <path d="M9 33H39" stroke="#252936" strokeWidth="2" />
        </svg>
      );
    case 'minimal':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 5C26 17.5 30.5 22 43 24C30.5 26 26 30.5 24 43C22 30.5 17.5 26 5 24C17.5 22 22 17.5 24 5Z"
            fill="#8AC0FF"
            stroke="#252936"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
};
