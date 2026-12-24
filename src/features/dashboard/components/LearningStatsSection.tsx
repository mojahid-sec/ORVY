import { CalendarCheck2, Flame, Star, Trophy } from 'lucide-react';
import type { DailyCourseSnapshot } from '@/src/features/daily-course/services/dailyCourse.service.ts';
import type { DashboardStatistics } from '../services/dashboard.service.ts';

export interface LearningStatsSectionProps {
  stats: DashboardStatistics | undefined;
  courseSnapshot?: DailyCourseSnapshot;
  isLoading: boolean;
}

export function LearningStatsSection({
  stats,
  courseSnapshot,
  isLoading,
}: LearningStatsSectionProps) {
  const completedDays = courseSnapshot?.metrics.completedDays ?? 0;
  const totalDays = courseSnapshot?.metrics.totalDays ?? 90;
  const coursePercent = courseSnapshot?.metrics.completionPercent ?? 0;

  const cards = [
    {
      id: 'days-completed',
      label: 'Days Completed',
      value: `${completedDays} / ${totalDays}`,
      icon: CalendarCheck2,
      iconWrapperClass:
        'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
    },
    {
      id: 'overall-progress',
      label: 'Overall Progress',
      value: `${coursePercent}%`,
      icon: Trophy,
      iconWrapperClass:
        'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
    },
    {
      id: 'day-streak',
      label: 'Day Streak',
      value: stats ? String(stats.currentStreakDays) : '0',
      icon: Flame,
      iconWrapperClass:
        'bg-orange-50 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300',
    },
    {
      id: 'words-learned',
      label: 'Words Learned',
      value: stats ? String(stats.totalWordsLearned) : '0',
      icon: Star,
      iconWrapperClass:
        'bg-yellow-50 text-yellow-700 dark:bg-yellow-950/50 dark:text-yellow-300',
    },
  ] as const;

  return (
    <section aria-label="Learning statistics">
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => (
            <div
              key={card.id}
              className="h-[88px] animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]"
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.id}
                className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-[#111821]"
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${card.iconWrapperClass}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-2xl font-bold leading-tight tabular-nums text-slate-900 dark:text-slate-100">
                    {card.value}
                  </p>
                  <p className="mt-0.5 truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                    {card.label}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
