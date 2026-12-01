import React from 'react';
import { TopBar } from './TopBar';

interface PageShellProps {
  metaText: string;
  children: React.ReactNode;
  decorations?: React.ReactNode;
  className?: string;
}

export const PageShell: React.FC<PageShellProps> = ({
  metaText,
  children,
  decorations,
  className = '',
}) => {
  return (
    <div className="min-h-[100dvh] w-full bg-[#F7F0E8] flex justify-center overflow-x-hidden">
      <div
        className={`relative w-full max-w-[460px] min-h-[100dvh] px-4 sm:px-5 pt-3 pb-6 flex flex-col justify-between ${className}`}
      >
        {decorations}
        <TopBar metaText={metaText} />
        <main className="relative z-10 flex-1 flex flex-col justify-between gap-4 mt-2">
          {children}
        </main>
      </div>
    </div>
  );
};
