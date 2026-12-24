import { Monitor, Moon, Palette, Sun } from 'lucide-react';
import type { ThemePreference } from '@/src/types/index.ts';

interface AppearanceSectionProps {
  themePreference: ThemePreference;
  resolvedTheme: 'light' | 'dark';
  onThemeChange: (theme: ThemePreference) => void;
  isBn: boolean;
}

export function AppearanceSection({
  themePreference,
  resolvedTheme,
  onThemeChange,
  isBn,
}: AppearanceSectionProps) {
  const options: Array<{
    id: ThemePreference;
    labelEn: string;
    labelBn: string;
    hintEn: string;
    hintBn: string;
    icon: typeof Sun;
  }> = [
    {
      id: 'light',
      labelEn: 'Light',
      labelBn: 'হালকা থিম',
      hintEn: 'Warm cream',
      hintBn: 'উষ্ণ ক্রিম',
      icon: Sun,
    },
    {
      id: 'dark',
      labelEn: 'Dark',
      labelBn: 'ডার্ক থিম',
      hintEn: 'Low glare',
      hintBn: 'চোখের আরাম',
      icon: Moon,
    },
    {
      id: 'system',
      labelEn: 'System',
      labelBn: 'সিস্টেম',
      hintEn: 'Match device',
      hintBn: 'ডিভাইস অনুযায়ী',
      icon: Monitor,
    },
  ];

  return (
    <section
      aria-labelledby="settings-appearance-heading"
      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111821]"
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              <Palette className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="settings-appearance-heading"
                className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                {isBn ? 'অ্যাপিয়ারেন্স ও থিম' : 'Appearance'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isBn
                  ? `সক্রিয় থিম: ${resolvedTheme === 'dark' ? 'ডার্ক' : 'হালকা'}`
                  : `Active display: ${resolvedTheme === 'dark' ? 'Dark' : 'Light'}`}
              </p>
            </div>
          </div>
        </div>

        <div
          role="radiogroup"
          aria-label={isBn ? 'থিম নির্বাচন' : 'Theme selection'}
          className="grid grid-cols-3 gap-2.5"
        >
          {options.map((opt) => {
            const Icon = opt.icon;
            const active = themePreference === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onThemeChange(opt.id)}
                className={`flex flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                  active
                    ? 'border-emerald-600 bg-emerald-50/60 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/35 dark:text-emerald-100'
                    : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-[#0D131A] dark:text-slate-300 dark:hover:bg-slate-800/80'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    active
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-semibold sm:text-sm">
                    {isBn ? opt.labelBn : opt.labelEn}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isBn ? opt.hintBn : opt.hintEn}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
