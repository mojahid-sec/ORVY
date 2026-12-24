import { useEffect, useState } from 'react';
import { FOUNDER_PROFILE } from '@/src/app/brand.ts';

export interface FounderAvatarProps {
  size?: 'sm' | 'md';
  className?: string;
}

export function FounderAvatar({ size = 'md', className = '' }: FounderAvatarProps) {
  const baseUrl = import.meta.env.BASE_URL || '/';
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const relativeAsset = FOUNDER_PROFILE.photoPath.replace(/^\/+/, '');
  const primarySrc = `${normalizedBase}${relativeAsset}`;

  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [primarySrc]);

  const sizeClass = size === 'sm' ? 'h-10 w-10' : 'h-11 w-11';

  return (
    <div
      className={`${sizeClass} relative shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800 ${className}`.trim()}
    >
      {hasError ? (
        <span className="flex h-full w-full items-center justify-center font-display text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          {FOUNDER_PROFILE.initials}
        </span>
      ) : (
        <img
          src={primarySrc}
          alt={FOUNDER_PROFILE.name}
          loading="eager"
          decoding="async"
          onError={() => setHasError(true)}
          className="block h-full w-full object-cover object-[50%_12%]"
        />
      )}
    </div>
  );
}
