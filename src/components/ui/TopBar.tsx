import React from 'react';
import { Link } from 'react-router-dom';
import { CameraLogoIcon, HeaderChecker, HeaderRays } from './Sticker';

interface TopBarProps {
  metaText: string;
}

export const TopBar: React.FC<TopBarProps> = ({ metaText }) => {
  return (
    <header className="relative w-full pt-2 pb-1 z-20">
      {/* Yellow comic rays top-left */}
      <HeaderRays className="absolute -top-2.5 -left-3.5 w-10 h-9 z-10" />

      <div className="relative flex items-center justify-between bg-[#FBF7F2] brutal-border brutal-shadow-sm rounded-2xl overflow-hidden min-h-[46px]">
        {/* Brand Link */}
        <Link
          to="/"
          className="flex items-center gap-2 px-3 sm:px-3.5 py-2 shrink-0 hover:bg-[#F8C94A]/25 transition-colors border-r-[2px] border-[#252936]"
          aria-label="BRUTAL BOOTH Home"
        >
          <CameraLogoIcon className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
          <span className="font-display text-[13px] sm:text-[15px] tracking-tight text-[#252936] whitespace-nowrap">
            BRUTAL BOOTH
          </span>
        </Link>

        {/* Step / Metadata */}
        <div className="flex-1 px-2.5 sm:px-3.5 py-2 min-w-0">
          <p className="font-mono-meta text-[10px] sm:text-[11px] font-semibold tracking-wider text-[#252936] uppercase truncate">
            {metaText}
          </p>
        </div>

        {/* Right Pixel Checkerboard */}
        <div className="hidden xs:flex sm:flex items-center self-stretch shrink-0 pr-0.5">
          <HeaderChecker className="w-12 sm:w-14 h-7" />
        </div>
      </div>
    </header>
  );
};
