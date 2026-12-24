import React from 'react';
import { cn } from '../utils/format';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
  logoUrl?: string;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'dark',
  compact = false,
  logoUrl,
  className,
}) => {
  const isLight = variant === 'light';
  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      {logoUrl ? (
        <img
          src={logoUrl}
          alt="EV SIGMA logo"
          className="h-9 w-9 rounded-xl object-contain bg-white/95 p-0.5 shadow-sm"
        />
      ) : (
        <span
          className={cn(
            'relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-sm',
            isLight ? 'bg-white/10 ring-1 ring-white/20' : 'bg-navy',
          )}
        >
          <svg viewBox="0 0 40 40" className="h-6 w-6" fill="none" aria-hidden="true">
            <path d="M9 9H31V14H17L24.5 20L17 26H31V31H9V26L18 20L9 14V9Z" fill="#22C55E" />
            <path d="M26 7L19 19H25L18 33L32 16.5H24.5L26 7Z" fill="#06B6D4" />
          </svg>
        </span>
      )}
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'font-display text-base font-bold tracking-tight',
              isLight ? 'text-white' : 'text-navy',
            )}
          >
            EV <span className="text-volt">SIGMA</span>
          </span>
          <span
            className={cn(
              'mt-0.5 text-[10px] font-medium tracking-wide',
              isLight ? 'text-slate-300' : 'text-slate-500',
            )}
          >
            Electric Mobility
          </span>
        </span>
      )}
    </span>
  );
};
