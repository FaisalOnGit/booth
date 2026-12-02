import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  Sparkles,
  X,
} from 'lucide-react';

export type BrutalAlertVariant =
  | 'info'
  | 'success'
  | 'warning'
  | 'error'
  | 'pink'
  | 'cream';

export interface BrutalAlertProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  variant?: BrutalAlertVariant;
  size?: 'sm' | 'md';
  shadowSize?: 'none' | 'sm' | 'md';
  title?: React.ReactNode;
  icon?: React.ReactNode | boolean;
  action?: React.ReactNode;
  onClose?: () => void;
}

const VARIANT_STYLES: Record<BrutalAlertVariant, string> = {
  info: 'bg-[#6EA8FF] text-[#252936]',
  success: 'bg-[#35B7A5] text-[#252936]',
  warning: 'bg-[#F8C94A] text-[#252936]',
  error: 'bg-[#FF7A8A] text-[#252936]',
  pink: 'bg-[#F05A9D] text-[#252936]',
  cream: 'bg-[#FBF7F2] text-[#252936]',
};

const DEFAULT_ICONS: Record<BrutalAlertVariant, React.FC<{ className?: string }>> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: AlertCircle,
  pink: Sparkles,
  cream: Info,
};

export const BrutalAlert: React.FC<BrutalAlertProps> = ({
  variant = 'info',
  size = 'md',
  shadowSize = 'sm',
  title,
  icon = true,
  action,
  onClose,
  className = '',
  role,
  children,
  ...props
}) => {
  const DefaultIcon = DEFAULT_ICONS[variant];
  const computedRole =
    role ?? (variant === 'error' || variant === 'warning' ? 'alert' : 'status');

  const shadowClass =
    shadowSize === 'none'
      ? ''
      : shadowSize === 'md'
        ? 'brutal-shadow'
        : 'brutal-shadow-sm';

  const sizeClass =
    size === 'sm'
      ? 'px-3 py-1.5 rounded-xl gap-2 text-[10px] sm:text-[11px]'
      : 'px-4 py-2.5 rounded-2xl gap-2.5 text-xs';

  const iconSizeClass = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';

  const renderedIcon =
    icon === false ? null : icon === true ? (
      <DefaultIcon className={`${iconSizeClass} stroke-[2.6] shrink-0`} />
    ) : (
      <span className="shrink-0 flex items-center justify-center">{icon}</span>
    );

  return (
    <div
      role={computedRole}
      className={`brutal-border ${shadowClass} ${VARIANT_STYLES[variant]} ${sizeClass} font-mono-meta font-bold flex items-center justify-between ${className}`}
      {...props}
    >
      <div className="flex items-start sm:items-center gap-2 min-w-0 flex-1">
        {renderedIcon && <span className="mt-0.5 sm:mt-0 shrink-0">{renderedIcon}</span>}

        <div className="min-w-0 flex-1">
          {title && (
            <div className="font-display text-xs sm:text-sm leading-tight uppercase tracking-wide mb-0.5">
              {title}
            </div>
          )}
          {children && <div className="leading-snug break-words">{children}</div>}
        </div>
      </div>

      {(action || onClose) && (
        <div className="flex items-center gap-1.5 shrink-0 ml-2">
          {action}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close alert"
              className="w-6 h-6 rounded-lg bg-[#FBF7F2] hover:bg-white border-[1.8px] border-[#252936] flex items-center justify-center cursor-pointer transition-transform active:translate-x-[1px] active:translate-y-[1px]"
            >
              <X className="w-3.5 h-3.5 text-[#252936] stroke-[2.8]" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
