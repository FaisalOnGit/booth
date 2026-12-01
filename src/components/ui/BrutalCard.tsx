import React from 'react';

interface BrutalCardProps extends React.HTMLAttributes<HTMLDivElement> {
  shadowSize?: 'sm' | 'md' | 'lg';
  bg?: string;
}

export const BrutalCard: React.FC<BrutalCardProps> = ({
  shadowSize = 'md',
  bg = 'bg-[#FBF7F2]',
  className = '',
  children,
  ...props
}) => {
  const shadowClass =
    shadowSize === 'sm'
      ? 'brutal-shadow-sm'
      : shadowSize === 'lg'
        ? 'brutal-shadow-lg'
        : 'brutal-shadow';

  return (
    <div
      className={`brutal-border rounded-[20px] ${bg} ${shadowClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
