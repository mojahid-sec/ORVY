import { useEffect, useState } from 'react';
import { GraduationCap } from 'lucide-react';
import { BRAND_IDENTITY, FOUNDER_PROFILE } from '@/src/app/brand.ts';
import { BrandMark } from '@/src/components/index.ts';
import { useTheme } from '@/src/hooks/index.ts';

export function WelcomeSection() {
  const { isDark } = useTheme();

  const baseUrl = import.meta.env.BASE_URL || '/';
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const photoSrc = `${normalizedBase}${FOUNDER_PROFILE.photoPath.replace(/^\/+/, '')}`;
  const [photoError, setPhotoError] = useState(false);

  useEffect(() => {
    setPhotoError(false);
  }, [photoSrc]);

  return (
    <section
      aria-labelledby="welcome-heading"
      className="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-emerald-50/75 via-white to-emerald-50/50 px-6 py-6 dark:border-slate-800 dark:bg-[#111821] dark:from-emerald-950/35 dark:via-[#111821] dark:to-emerald-950/20 sm:px-8 sm:py-7"
    >
      {/* Subtle botanical wave accents harmonized with global Light & Dark theme */}
      <svg
        aria-hidden="true"
        viewBox="0 0 600 220"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-40 dark:opacity-20"
      >
        <path
          d="M350,220 C410,160 470,180 540,120 C570,95 590,60 600,35 L600,220 Z"
          fill={isDark ? '#064e3b' : '#d1fae5'}
        />
        <path
          d="M0,45 C75,15 130,55 210,20 C260,-2 310,10 360,0 L0,0 Z"
          fill={isDark ? '#065f46' : '#ecfdf5'}
        />
      </svg>

      <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          {/* Prominent Rounded-16px Half-Body Portrait Photograph */}
          <div className="h-64 w-64 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-xs dark:border-slate-700 dark:bg-slate-800 sm:h-72 sm:w-60">
            {photoError ? (
              <span className="flex h-full w-full items-center justify-center font-display text-xl font-bold text-emerald-700 dark:text-emerald-300">
                {FOUNDER_PROFILE.initials}
              </span>
            ) : (
              <img
                src={photoSrc}
                alt={FOUNDER_PROFILE.name}
                loading="eager"
                decoding="async"
                onError={() => setPhotoError(true)}
                className="block h-full w-full object-cover object-top scale-[2.05] origin-[49%_3%]"
              />
            )}
          </div>

          <div className="min-w-0 max-w-xl space-y-3">
            <div className="space-y-1.5">
              <h1
                id="welcome-heading"
                className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl [text-wrap:balance]"
              >
                Welcome to {BRAND_IDENTITY.name}
              </h1>
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300 sm:text-base">
                Keep learning, keep growing with {BRAND_IDENTITY.name} — {BRAND_IDENTITY.welcomeTagline}.
              </p>
            </div>

            <div className="inline-flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white/90 px-3.5 py-2 text-xs font-semibold text-emerald-800 dark:border-slate-700 dark:bg-slate-800/80 dark:text-emerald-300 sm:text-sm">
              <GraduationCap
                className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400"
                aria-hidden="true"
              />
              <span>Better English. A Brighter Future.</span>
            </div>

            <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {FOUNDER_PROFILE.credit}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-start md:justify-end md:pl-4">
          <BrandMark
            variant={isDark ? 'dark' : 'full'}
            layout="stacked"
            showTagline
            size="lg"
          />
        </div>
      </div>
    </section>
  );
}