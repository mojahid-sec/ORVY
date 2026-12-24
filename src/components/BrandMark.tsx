import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { BRAND_ASSETS, BRAND_IDENTITY, type BrandLogoVariant } from '@/src/app/brand.ts';

export interface BrandMarkProps {
  variant?: BrandLogoVariant;
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
  layout?: 'horizontal' | 'stacked';
}

export function BrandMark({
  variant = 'full',
  showTagline = false,
  size = 'md',
  layout = 'horizontal',
}: BrandMarkProps) {
  const baseUrl = import.meta.env.BASE_URL || '/';
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const emblemSrc = `${normalizedBase}${BRAND_IDENTITY.emblemPath.replace(/^\/+/, '')}`;

  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [emblemSrc]);

  const isDarkSurface = variant === 'dark';
  const isSquare = variant === 'square';
  const assetMeta = BRAND_ASSETS[variant];

  const emblemDimensions =
    layout === 'stacked'
      ? size === 'lg'
        ? 'h-16 w-16'
        : 'h-13 w-13'
      : size === 'sm'
        ? 'h-8 w-8'
        : size === 'lg'
          ? 'h-12 w-12'
          : 'h-9 w-9';

  const isStacked = layout === 'stacked' && !isSquare;

  return (
    <div
      className={`inline-flex shrink-0 whitespace-nowrap ${
        isStacked ? 'flex-col items-center gap-2 text-center' : 'items-center gap-3'
      }`}
      data-brand-variant={assetMeta.variant}
    >
      <div
        className={`${emblemDimensions} flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-[#FAF6EB] dark:border-slate-700 dark:bg-slate-800`}
      >
        {imageError ? (
          <BookOpen className="h-5 w-5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
        ) : (
          <img
            src={emblemSrc}
            alt={assetMeta.alt}
            onError={() => setImageError(true)}
            className="h-full w-full object-cover"
          />
        )}
      </div>

      {!isSquare ? (
        <div className={`flex flex-col leading-none ${isStacked ? 'items-center' : ''}`}>
          <span
            className={`font-display font-bold tracking-tight ${
              isStacked
                ? size === 'lg'
                  ? 'text-3xl tracking-wide'
                  : 'text-2xl tracking-wide'
                : size === 'lg'
                  ? 'text-xl sm:text-2xl'
                  : 'text-lg'
            } ${isDarkSurface ? 'text-slate-100' : 'text-slate-900 dark:text-slate-100'}`}
          >
            {BRAND_IDENTITY.name}
          </span>
          {showTagline ? (
            <span
              className={`mt-1 text-[11px] font-medium tracking-wide ${
                isDarkSurface ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {BRAND_IDENTITY.tagline}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
