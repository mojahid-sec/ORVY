import type { GrammarOverviewMetrics, GrammarUiLanguage } from '@/src/types/index.ts';

export interface GrammarStatsStripProps {
  metrics: GrammarOverviewMetrics | undefined;
  uiLanguage: GrammarUiLanguage;
}

export function GrammarStatsStrip({ metrics, uiLanguage }: GrammarStatsStripProps) {
  const isBn = uiLanguage === 'bn';

  const stats: Array<{
    label: string;
    value: string;
    subtext: string;
  }> = [
    {
      label: isBn ? 'সম্পন্ন অধ্যায়' : 'Lessons Completed',
      value: metrics
        ? `${metrics.lessonsCompletedCount} / ${metrics.totalLessons}`
        : '0 / 61',
      subtext: metrics
        ? isBn
          ? `${metrics.lessonsViewedCount}টি দেখা হয়েছে`
          : `${metrics.lessonsViewedCount} viewed`
        : isBn
          ? '০টি দেখা হয়েছে'
          : '0 viewed',
    },
    {
      label: isBn ? 'অনুশীলন প্রচেষ্টা' : 'Practiced Questions',
      value: metrics ? metrics.totalAttempts.toLocaleString() : '0',
      subtext: metrics
        ? isBn
          ? `${metrics.sessionsCompletedCount}টি সেশন`
          : `${metrics.sessionsCompletedCount} sessions`
        : isBn
          ? '০টি সেশন'
          : '0 sessions',
    },
    {
      label: isBn ? 'নির্ভুলতার হার' : 'Accuracy',
      value:
        metrics && metrics.accuracyPercent !== null
          ? `${metrics.accuracyPercent}%`
          : '—',
      subtext: metrics
        ? isBn
          ? `${metrics.correctAnswers} সঠিক · ${metrics.incorrectAnswers} ভুল`
          : `${metrics.correctAnswers} correct · ${metrics.incorrectAnswers} missed`
        : isBn
          ? 'এখনো অনুশীলন হয়নি'
          : 'No attempts yet',
    },
    {
      label: isBn ? 'অমীমাংসিত ভুল' : 'Mistakes to Fix',
      value: metrics ? metrics.unresolvedMistakesCount.toLocaleString() : '0',
      subtext: metrics
        ? isBn
          ? `${metrics.dueRevisionTopicsCount}টি অধ্যায় রিভিশনে`
          : `${metrics.dueRevisionTopicsCount} topics due`
        : isBn
          ? '০টি অধ্যায় রিভিশনে'
          : '0 topics due',
    },
    {
      label: isBn ? 'সংরক্ষিত অধ্যায়' : 'Saved Lessons',
      value: metrics ? metrics.savedLessonsCount.toLocaleString() : '0',
      subtext: metrics
        ? isBn
          ? `${metrics.difficultTopicsCount}টি কঠিন চিহ্নিত`
          : `${metrics.difficultTopicsCount} marked difficult`
        : isBn
          ? '০টি কঠিন চিহ্নিত'
          : '0 marked difficult',
    },
  ];

  return (
    <section
      aria-label={isBn ? 'ব্যাকরণ পরিসংখ্যান' : 'Grammar learning statistics'}
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
    >
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {stat.label}
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-100">
            {stat.value}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {stat.subtext}
          </p>
        </div>
      ))}
    </section>
  );
}
