import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { DAILY_MOTIVATIONS, getMotivationForDate } from '../data/motivations.ts';

export function MotivationSection() {
  const initialQuote = getMotivationForDate();
  const initialIndex = Math.max(
    0,
    DAILY_MOTIVATIONS.findIndex((item) => item.id === initialQuote.id)
  );
  const [quoteIndex, setQuoteIndex] = useState(initialIndex);

  const currentQuote = DAILY_MOTIVATIONS[quoteIndex] ?? DAILY_MOTIVATIONS[0]!;

  const handleNextQuote = () => {
    setQuoteIndex((prev) => (prev + 1) % DAILY_MOTIVATIONS.length);
  };

  return (
    <section
      aria-labelledby="motivation-heading"
      className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <h2 id="motivation-heading" className="font-semibold text-slate-700 dark:text-slate-200">
            Daily Motivation
          </h2>
          <span aria-hidden="true">·</span>
          <span>{currentQuote.focus}</span>
        </div>

        <button
          type="button"
          onClick={handleNextQuote}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Next Message</span>
        </button>
      </div>

      <blockquote className="mt-4 space-y-2.5">
        <p className="font-display text-lg font-semibold leading-snug text-slate-900 dark:text-slate-100 [text-wrap:balance]">
          &ldquo;{currentQuote.english}&rdquo;
        </p>
        <p lang="bn" className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {currentQuote.bangla}
        </p>
      </blockquote>
    </section>
  );
}
