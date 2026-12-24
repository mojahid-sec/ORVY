import { BookOpenCheck } from 'lucide-react';
import type { ReadingOverviewMetrics } from '@/src/types/index.ts';

export interface ReadingStatsOverviewProps {
  metrics: ReadingOverviewMetrics | undefined;
}

export function ReadingStatsOverview({ metrics }: ReadingStatsOverviewProps) {
  const hasActivity =
    metrics !== undefined &&
    (metrics.passagesStarted > 0 ||
      metrics.passagesCompleted > 0 ||
      metrics.questionsAttempted > 0 ||
      metrics.bookmarkedPassages > 0 ||
      metrics.writtenResponsesCount > 0);

  if (metrics === undefined) {
    return (
      <section
        aria-label="Reading progress overview loading"
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
      >
        {Array.from({ length: 5 }).map((_, idx) => (
          <div
            key={idx}
            className="h-20 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]"
          />
        ))}
      </section>
    );
  }

  return (
    <section aria-label="Reading progress overview" className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Passages Started
          </p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.passagesStarted}
          </p>
          <p className="mt-0.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            of {metrics.totalPassages} available
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Passages Completed
          </p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.passagesCompleted}
          </p>
          <p className="mt-0.5 font-reading-bn text-xs text-slate-500 dark:text-slate-400" lang="bn">
            সম্পন্ন পাঠ্যাংশ
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Questions Attempted
          </p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.questionsAttempted}
          </p>
          <p className="mt-0.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {metrics.correctAnswers} correct
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Reading Accuracy
          </p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.readingAccuracyPercent !== null
              ? `${metrics.readingAccuracyPercent}%`
              : '—'}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {metrics.readingAccuracyPercent !== null
              ? 'From comprehension checks'
              : 'No questions answered yet'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Bookmarked & Written
          </p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.bookmarkedPassages}
          </p>
          <p className="mt-0.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {metrics.writtenResponsesCount} written{' '}
            {metrics.writtenResponsesCount === 1 ? 'response' : 'responses'}
          </p>
        </div>
      </div>

      {!hasActivity ? (
        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-300">
          <BookOpenCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          <div>
            <p className="font-medium text-slate-800 dark:text-slate-200">
              No reading sessions recorded yet — open any category below to begin.
            </p>
            <p className="mt-0.5 font-reading-bn text-slate-500 dark:text-slate-400" lang="bn">
              এখনো কোনো পাঠ্যাংশ শুরু হয়নি। সব ১২টি বিভাগ উন্মুক্ত রয়েছে—আপনার পছন্দের যেকোনো পাঠ দিয়ে শুরু করুন।
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
