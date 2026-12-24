import { Headphones } from 'lucide-react';
import type { ListeningOverviewMetrics } from '@/src/types/index.ts';

export interface ListeningStatsOverviewProps {
  metrics: ListeningOverviewMetrics | undefined;
}

export function ListeningStatsOverview({ metrics }: ListeningStatsOverviewProps) {
  const hasActivity =
    metrics !== undefined &&
    (metrics.exercisesStarted > 0 ||
      metrics.exercisesCompleted > 0 ||
      metrics.questionsAttempted > 0 ||
      metrics.difficultExercisesCount > 0 ||
      metrics.repeatedExercisesCount > 0 ||
      metrics.totalAudioPlays > 0);

  if (metrics === undefined) {
    return (
      <section
        aria-label="Listening progress overview loading"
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
    <section aria-label="Listening progress overview" className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Exercises Started
          </p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.exercisesStarted}
          </p>
          <p className="mt-0.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            of {metrics.totalExercises} available
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Completed Exercises
          </p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.exercisesCompleted}
          </p>
          <p className="mt-0.5 font-reading-bn text-xs text-slate-500 dark:text-slate-400" lang="bn">
            সম্পন্ন অনুশীলন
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
            Listening Accuracy
          </p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.listeningAccuracyPercent !== null
              ? `${metrics.listeningAccuracyPercent}%`
              : '—'}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {metrics.listeningAccuracyPercent !== null
              ? 'From listening checks'
              : 'No questions answered yet'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Repeated & Difficult
          </p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.repeatedExercisesCount}
          </p>
          <p className="mt-0.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {metrics.difficultExercisesCount} marked difficult · {metrics.totalAudioPlays} plays
          </p>
        </div>
      </div>

      {!hasActivity ? (
        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-300">
          <Headphones
            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400"
            aria-hidden="true"
          />
          <div>
            <p className="font-medium text-slate-800 dark:text-slate-200">
              No listening sessions recorded yet — all 15 categories are open below.
            </p>
            <p className="mt-0.5 font-reading-bn text-slate-500 dark:text-slate-400" lang="bn">
              এখনো কোনো লিসেনিং অনুশীলন শুরু হয়নি। দৈনন্দিন কথোপকথন থেকে শুরু করে প্রোগ্রামিং ও সাইবার নিরাপত্তা—সব ১৫টি বিভাগ শুরু থেকেই উন্মুক্ত।
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
