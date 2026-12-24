import { ArrowRight, Award, BookOpenCheck, CheckCircle2, Sparkles } from 'lucide-react';
import { getDailyLessonMetaByNumber } from '@/src/data/daily-course/index.ts';
import type { DailyCourseSummaryMetrics } from '@/src/types/index.ts';

interface CourseOverviewHeaderProps {
  metrics: DailyCourseSummaryMetrics;
  activeDayNumber: number;
  onContinueLearning: (dayNumber: number) => void;
}

export function CourseOverviewHeader({
  metrics,
  activeDayNumber,
  onContinueLearning,
}: CourseOverviewHeaderProps) {
  const currentLesson = getDailyLessonMetaByNumber(metrics.currentDayNumber);
  const upcomingDays = Math.max(
    0,
    metrics.totalDays - metrics.completedDays - (metrics.currentDayNumber <= metrics.totalDays ? 1 : 0)
  );

  return (
    <section
      aria-labelledby="daily-course-heading"
      className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>ORVY Primary Learning Path · 90-Day Curriculum</span>
          </div>
          <h1
            id="daily-course-heading"
            className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl"
          >
            Daily English Course
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Day 1 থেকে ধাপে ধাপে ইংরেজি শব্দ, সহজ বাক্য গঠন, প্রশ্ন-উত্তর ও বাস্তব জীবনের যোগাযোগ শিখুন। প্রতিটি দিন সম্পন্ন হলে পরবর্তী দিন আনলক হবে।
          </p>
        </div>

        <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center lg:shrink-0">
          <button
            type="button"
            onClick={() => onContinueLearning(metrics.currentDayNumber)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            <span>
              {activeDayNumber === metrics.currentDayNumber
                ? `Continue Day ${metrics.currentDayNumber}`
                : `Jump to Current (Day ${metrics.currentDayNumber})`}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Progress Bar & Real Statistics */}
      <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-medium text-slate-700 dark:text-slate-200">
            Overall Course Progress
            {currentLesson ? (
              <span className="ml-2 text-slate-500 dark:text-slate-400">
                — Current: Day {currentLesson.dayNumber} ({currentLesson.titleEn})
              </span>
            ) : null}
          </span>
          <span className="font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
            {metrics.completedDays} / {metrics.totalDays} Days ({metrics.completionPercent}%)
          </span>
        </div>

        <div
          className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
          role="progressbar"
          aria-valuenow={metrics.completionPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Daily English Course completion"
        >
          <div
            className="h-full rounded-full bg-emerald-600 transition-all duration-300 dark:bg-emerald-500"
            style={{ width: `${metrics.completionPercent}%` }}
          />
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Completed</span>
            </div>
            <p className="mt-1 font-display text-lg font-bold text-slate-900 tabular-nums dark:text-slate-100">
              {metrics.completedDays}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <BookOpenCheck className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              <span>Current Day</span>
            </div>
            <p className="mt-1 font-display text-lg font-bold text-slate-900 tabular-nums dark:text-slate-100">
              Day {metrics.currentDayNumber}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
              <span>In Progress</span>
            </div>
            <p className="mt-1 font-display text-lg font-bold text-slate-900 tabular-nums dark:text-slate-100">
              {metrics.inProgressDays}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Award className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
              <span>Upcoming Days</span>
            </div>
            <p className="mt-1 font-display text-lg font-bold text-slate-900 tabular-nums dark:text-slate-100">
              {upcomingDays}
            </p>
          </div>
        </div>

        {metrics.legacyMigratedCount > 0 ? (
          <p className="rounded-lg border border-emerald-200/80 bg-emerald-50/60 px-3.5 py-2 text-xs text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200">
            আপনার আগের ৩২ দিনের কোর্সের {metrics.legacyMigratedCount}টি অগ্রগতি রেকর্ড নিরাপদে সংরক্ষিত হয়ে ৯০ দিনের কোর্সে যুক্ত হয়েছে।
          </p>
        ) : null}
      </div>
    </section>
  );
}
