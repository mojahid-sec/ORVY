import { BarChart3, CheckCircle2, Star, TrendingUp } from 'lucide-react';
import { ALL_TECHNICAL_CATEGORIES } from '@/src/data/technical-english/index.ts';
import type { TechnicalUiLanguage } from '../hooks/useTechnicalWorkspace.ts';
import type { TechnicalOverviewMetrics } from '../services/technicalEnglish.service.ts';

interface TechnicalProgressSectionProps {
  uiLanguage: TechnicalUiLanguage;
  metrics: TechnicalOverviewMetrics | undefined;
}

export function TechnicalProgressSection({
  uiLanguage,
  metrics,
}: TechnicalProgressSectionProps) {
  const isBn = uiLanguage === 'bn';

  const stats = [
    {
      label: isBn ? 'মোট টেকনিক্যাল শব্দ' : 'Total Technical Words',
      value: metrics ? metrics.totalTechnicalWords.toLocaleString() : '—',
      icon: BarChart3,
    },
    {
      label: isBn ? 'শেখা সম্পন্ন' : 'Learned Terms',
      value: metrics ? metrics.learnedCount.toLocaleString() : '—',
      icon: CheckCircle2,
    },
    {
      label: isBn ? 'প্রিয় শব্দসমূহ' : 'Favorites',
      value: metrics ? metrics.favoritesCount.toLocaleString() : '—',
      icon: Star,
    },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
            {isBn ? 'টেকনিক্যাল ইংরেজি অর্জনের অগ্রগতি' : 'Technical English Progress Overview'}
          </h2>
        </div>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {isBn
            ? 'আপনার ডেটাবেসের সাথে সংযুক্ত প্রযুক্তিগত শব্দভান্ডারের বাস্তব পরিসংখ্যান।'
            : 'Real learning statistics derived directly from your database progress and favorites.'}
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.label}
                className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50"
              >
                <div className="rounded-lg bg-emerald-100 p-2.5 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {s.label}
                  </p>
                  <p className="mt-0.5 font-display text-xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
                    {s.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Category Tracks Breakdown */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
          {isBn ? 'বিশেষায়িত ক্যাটাগরি ট্র্যাকসমূহ' : 'Specialized Technical Category Tracks'}
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {isBn
            ? 'সব ১৪টি ক্যাটাগরি শুরু থেকেই উন্মুক্ত এবং অ্যাক্সেসযোগ্য।'
            : 'All 14 technical tracks are unlocked and ready for immediate study.'}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ALL_TECHNICAL_CATEGORIES.map((cat) => (
            <div
              key={cat.slug}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50"
            >
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {cat.name}
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                {cat.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
