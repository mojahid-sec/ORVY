import type { TechnicalUiLanguage } from '../hooks/useTechnicalWorkspace.ts';
import type { TechnicalOverviewMetrics } from '../services/technicalEnglish.service.ts';

interface TechnicalStatsStripProps {
  metrics: TechnicalOverviewMetrics | undefined;
  uiLanguage: TechnicalUiLanguage;
}

export function TechnicalStatsStrip({ metrics, uiLanguage }: TechnicalStatsStripProps) {
  const isBn = uiLanguage === 'bn';

  const cards = [
    {
      label: isBn ? 'মোট টেকনিক্যাল শব্দ' : 'Technical Words',
      value: metrics ? metrics.totalTechnicalWords.toLocaleString() : '—',
      sub: isBn ? '১৪টি বিশেষায়িত ক্যাটাগরি' : '14 IT & CS Categories',
    },
    {
      label: isBn ? 'শেখা সম্পন্ন' : 'Learned Terms',
      value: metrics ? metrics.learnedCount.toLocaleString() : '—',
      sub: metrics
        ? isBn
          ? `${metrics.learningCount}টি শেখার প্রক্রিয়াধীন`
          : `${metrics.learningCount} in learning progress`
        : '',
    },
    {
      label: isBn ? 'প্রিয় শব্দসমূহ' : 'Favorite Terms',
      value: metrics ? metrics.favoritesCount.toLocaleString() : '—',
      sub: isBn ? 'তাৎক্ষণিক রিভিশনের জন্য' : 'Saved for quick review',
    },
    {
      label: isBn ? 'কঠিন শব্দসমূহ' : 'Difficult Words',
      value: metrics ? metrics.difficultCount.toLocaleString() : '—',
      sub: isBn ? 'অতিরিক্ত চর্চার প্রয়োজন' : 'Requires extra drill',
    },
  ];

  return (
    <section
      aria-label={isBn ? 'টেকনিক্যাল ইংরেজি পরিসংখ্যান' : 'Technical English Statistics'}
      className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4"
    >
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 dark:border-slate-800 dark:bg-[#111821]"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {card.label}
          </p>
          <p className="mt-1 font-display text-xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-100">
            {card.value}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
            {card.sub}
          </p>
        </div>
      ))}
    </section>
  );
}
