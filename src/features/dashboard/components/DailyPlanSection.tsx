import { ArrowUpRight, CheckCircle2, Circle, Clock, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { DailyActivityRecord, DailyPlanActivityItem } from '@/src/types/index.ts';

export interface DailyPlanSectionProps {
  planItems: readonly DailyPlanActivityItem[];
  activityMap: Record<string, DailyActivityRecord>;
  pendingActivityId: string | null;
  isResetting: boolean;
  isLoading: boolean;
  onToggleActivity: (activity: DailyPlanActivityItem) => Promise<void>;
  onResetPlan: () => Promise<void>;
}

export function DailyPlanSection({
  planItems,
  activityMap,
  pendingActivityId,
  isResetting,
  isLoading,
  onToggleActivity,
  onResetPlan,
}: DailyPlanSectionProps) {
  const completedCount = planItems.filter((item) => activityMap[item.id]?.completed).length;

  return (
    <section aria-labelledby="daily-plan-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="daily-plan-heading"
            className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
          >
            Daily Learning Plan
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Complete activities in any order. Your progress saves locally in IndexedDB.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void onResetPlan()}
          disabled={completedCount === 0 || isResetting || isLoading}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:border-slate-800 dark:bg-[#111821] dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isResetting ? 'Resetting...' : 'Reset Today'}</span>
        </button>
      </div>

      {isLoading ? (
        <div className="grid gap-3 md:grid-cols-2">
          {planItems.map((item) => (
            <div
              key={item.id}
              className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]"
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {planItems.map((activity) => {
            const record = activityMap[activity.id];
            const isCompleted = Boolean(record?.completed);
            const isPending = pendingActivityId === activity.id;

            return (
              <article
                key={activity.id}
                className={`flex flex-col justify-between gap-4 rounded-xl border p-5 transition-colors duration-150 ${
                  isCompleted
                    ? 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/60 dark:bg-emerald-950/20'
                    : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        className={`font-display text-base font-semibold ${
                          isCompleted
                            ? 'text-emerald-900 dark:text-emerald-200'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {activity.title}
                      </h3>
                      <span className="inline-flex items-center gap-1 text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {activity.estimatedMinutes} min
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {activity.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => void onToggleActivity(activity)}
                    disabled={isPending}
                    aria-pressed={isCompleted}
                    className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 whitespace-nowrap shrink-0 ${
                      isCompleted
                        ? 'bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Circle className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>
                      {isPending ? 'Saving...' : isCompleted ? 'Completed' : 'Mark Completed'}
                    </span>
                  </button>

                  <Link
                    to={activity.routePath}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100 whitespace-nowrap shrink-0"
                  >
                    <span>Open Module</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
