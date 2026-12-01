import React from 'react';

interface BrutalButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'yellow' | 'cream' | 'pink' | 'teal' | 'purple';
  size?: 'sm' | 'md' | 'lg';
  glossy?: boolean;
  fullWidth?: boolean;
}

const VARIANT_BG: Record<NonNullable<BrutalButtonProps['variant']>, string> = {
  yellow: 'bg-[#F8C94A] text-[#252936]',
  cream: 'bg-[#FBF7F2] text-[#252936]',
  pink: 'bg-[#F05A9D] text-[#252936]',
  teal: 'bg-[#35B7A5] text-[#252936]',
  purple: 'bg-[#9B5DE5] text-[#FBF7F2]',
};

const SIZE_CLASSES: Record<NonNullable<BrutalButtonProps['size']>, string> = {
  sm: 'px-4 py-2 text-xs rounded-xl brutal-interactive-sm',
  md: 'px-5 py-3.5 text-sm sm:text-base rounded-2xl brutal-interactive',
  lg: 'px-7 py-4 text-base sm:text-xl rounded-[20px] brutal-interactive',
};

export const BrutalButton: React.FC<BrutalButtonProps> = ({
  variant = 'yellow',
  size = 'md',
  glossy = false,
  fullWidth = false,
  className = '',
  children,
  ...props
}) => {
  return (
    <button
      className={`relative inline-flex items-center justify-center gap-2.5 font-sans-bold font-bold uppercase tracking-wide ${VARIANT_BG[variant]} ${SIZE_CLASSES[size]} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...props}
    >
      {glossy && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1.5 left-2.5 w-4 h-3 border-t-[2.5px] border-l-[2.5px] border-white/85 rounded-tl-lg"
        />
      )}
      {children}
    </button>
  );
};
