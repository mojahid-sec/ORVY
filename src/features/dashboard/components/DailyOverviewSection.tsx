import type { DailyActivityRecord, DailyPlanActivityItem } from '@/src/types/index.ts';

export interface DailyOverviewSectionProps {
  planItems: readonly DailyPlanActivityItem[];
  activityMap: Record<string, DailyActivityRecord>;
  isLoading: boolean;
}

export function DailyOverviewSection({
  planItems,
  activityMap,
  isLoading,
}: DailyOverviewSectionProps) {
  const totalCount = planItems.length;
  const completedItems = planItems.filter((item) => activityMap[item.id]?.completed);
  const completedCount = completedItems.length;
  const remainingCount = Math.max(0, totalCount - completedCount);

  const totalMinutes = planItems.reduce((sum, item) => sum + item.estimatedMinutes, 0);
  const completedMinutes = completedItems.reduce((sum, item) => sum + item.estimatedMinutes, 0);
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  if (isLoading) {
    return (
      <section
        aria-label="Daily learning overview loading"
        className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]"
      >
        <div className="h-5 w-44 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="h-16 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800/60" />
          <div className="h-16 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800/60" />
          <div className="h-16 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800/60" />
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="daily-overview-heading"
      className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2
            id="daily-overview-heading"
            className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
          >
            Daily Learning Overview
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Today&apos;s activity summary based on your saved local checklist
          </p>
        </div>

        <span className="font-mono text-sm font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
          {progressPercent}% complete
        </span>
      </div>

      <div
        className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
        role="progressbar"
        aria-valuenow={progressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Daily learning progress"
      >
        <div
          className="h-full rounded-full bg-emerald-700 transition-all duration-200 dark:bg-emerald-500"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 dark:border-slate-800 sm:grid-cols-3">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Completed Activities
          </p>
          <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {completedCount}
            <span className="ml-1 text-sm font-normal text-slate-500 dark:text-slate-400">
              of {totalCount}
            </span>
          </p>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Remaining Activities
          </p>
          <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {remainingCount}
            <span className="ml-1 text-sm font-normal text-slate-500 dark:text-slate-400">
              left today
            </span>
          </p>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Planned Study Time
          </p>
          <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {completedMinutes}
            <span className="ml-1 text-sm font-normal text-slate-500 dark:text-slate-400">
              / {totalMinutes} min
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
