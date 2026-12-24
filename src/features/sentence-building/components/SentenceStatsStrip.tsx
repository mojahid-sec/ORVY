import type { SentenceOverviewMetrics, SentenceUiLanguage } from '@/src/types/index.ts';

interface SentenceStatsStripProps {
  metrics: SentenceOverviewMetrics | undefined;
  uiLanguage: SentenceUiLanguage;
}

function formatPracticeTime(seconds: number, isBn: boolean): string {
  if (seconds <= 0) {
    return isBn ? '০ মিনিট' : '0m';
  }
  const mins = Math.floor(seconds / 60);
  if (mins < 60) {
    return isBn ? `${Math.max(1, mins)} মিনিট` : `${Math.max(1, mins)}m`;
  }
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return isBn ? `${hrs} ঘণ্টা ${remMins} মি.` : `${hrs}h ${remMins}m`;
}

export function SentenceStatsStrip({ metrics, uiLanguage }: SentenceStatsStripProps) {
  const isBn = uiLanguage === 'bn';

  const cards = [
    {
      label: isBn ? 'মোট ভেরিফায়েড বাক্য' : 'Verified Sentences',
      value: metrics ? metrics.verifiedSentencesCount.toLocaleString() : '—',
      sub: metrics
        ? isBn
          ? `${metrics.categoriesCount}টি বিভাগ · ${metrics.technicalSentencesCount}টি টেক`
          : `${metrics.categoriesCount} categories · ${metrics.technicalSentencesCount} CS/Tech`
        : '',
    },
    {
      label: isBn ? 'অনুশীলন ও শেখা' : 'Practiced / Learned',
      value: metrics ? `${metrics.attemptedSentencesCount}` : '—',
      sub: metrics
        ? isBn
          ? `${metrics.learnedCount}টি শেখা · ${metrics.savedCount}টি সংরক্ষিত`
          : `${metrics.learnedCount} learned · ${metrics.savedCount} saved`
        : '',
    },
    {
      label: isBn ? 'সঠিকতার হার' : 'Writing Accuracy',
      value:
        metrics && metrics.accuracyPercent !== null ? `${metrics.accuracyPercent}%` : '—',
      sub: metrics
        ? isBn
          ? `${metrics.correctCount}/${metrics.totalAttempts} সঠিক`
          : `${metrics.correctCount}/${metrics.totalAttempts} correct`
        : '',
    },
    {
      label: isBn ? 'অনুশীলন সময়' : 'Practice Time',
      value: metrics ? formatPracticeTime(metrics.totalPracticeSeconds, isBn) : '—',
      sub: metrics
        ? isBn
          ? `${metrics.dueRevisionCount}টি রিভিশন বাকি`
          : `${metrics.dueRevisionCount} due for revision`
        : '',
    },
    {
      label: isBn ? 'ভুল ও নোটবুক' : 'Mistakes & Notebook',
      value: metrics ? `${metrics.unresolvedMistakesCount}` : '—',
      sub: metrics
        ? isBn
          ? `অমীমাংসিত ভুল · ${metrics.notebookCount}টি নোট`
          : `unresolved · ${metrics.notebookCount} notes`
        : '',
    },
  ];

  return (
    <section
      aria-label={isBn ? 'বাক্য গঠন পরিসংখ্যান' : 'Sentence Building Statistics'}
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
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
          {card.sub ? (
            <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
              {card.sub}
            </p>
          ) : null}
        </div>
      ))}
    </section>
  );
}
