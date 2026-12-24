import type { ProgressTimeRange } from '@/src/types/index.ts';
import { CourseProgressBarCard } from './components/CourseProgressBarCard.tsx';
import { LearningActivityBarCard } from './components/LearningActivityBarCard.tsx';
import { ModuleComparisonChartCard } from './components/ModuleComparisonChartCard.tsx';
import { MonthlyActivityHeatmapCard } from './components/MonthlyActivityHeatmapCard.tsx';
import { OverallProgressRingCard } from './components/OverallProgressRingCard.tsx';
import { ProgressOverTimeChartCard } from './components/ProgressOverTimeChartCard.tsx';
import { useProgressWorkspace } from './hooks/useProgressWorkspace.ts';

const TIME_FILTERS: Array<{
  id: ProgressTimeRange;
  labelEn: string;
  labelBn: string;
}> = [
  { id: '7d', labelEn: '7 Days', labelBn: '৭ দিন' },
  { id: '30d', labelEn: '30 Days', labelBn: '৩০ দিন' },
  { id: '90d', labelEn: '90 Days', labelBn: '৯০ দিন' },
  { id: 'all', labelEn: 'All Time', labelBn: 'সব সময়' },
];

export function ProgressView() {
  const {
    uiLanguage,
    setUiLanguage,
    timeRange,
    setTimeRange,
    activityGranularity,
    setActivityGranularity,
    snapshot,
    isLoading,
    error,
  } = useProgressWorkspace();

  const isBn = uiLanguage === 'bn';

  if (isLoading && !snapshot) {
    return (
      <div aria-busy="true" className="space-y-6">
        <div className="h-20 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]" />
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white lg:col-span-5 dark:border-slate-800 dark:bg-[#111821]" />
          <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white lg:col-span-7 dark:border-slate-800 dark:bg-[#111821]" />
        </div>
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white lg:col-span-7 dark:border-slate-800 dark:bg-[#111821]" />
          <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white lg:col-span-5 dark:border-slate-800 dark:bg-[#111821]" />
        </div>
      </div>
    );
  }

  if (error || !snapshot) {
    return (
      <section className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200">
        {isBn
          ? 'অগ্রগতির গ্রাফ লোড করা যায়নি।'
          : 'Unable to load progress charts from local storage.'}
      </section>
    );
  }

  const { overview, dailyCourse } = snapshot;

  return (
    <div className="space-y-6">
      {/* Compact Visual Header + Global Time Range Controls */}
      <header className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-5 lg:flex-row lg:items-center lg:justify-between dark:border-slate-800 dark:bg-[#111821]">
        <div>
          <h1 className="font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-100">
            {isBn ? 'শেখার অগ্রগতি' : 'Learning Progress'}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
            <span>
              {isBn ? 'কোর্স: ' : 'Course: '}
              <strong className="text-slate-900 dark:text-slate-100">
                {overview.completedCourseDays}/{overview.totalCourseDays}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {isBn ? 'নির্ভুলতা: ' : 'Accuracy: '}
              <strong className="text-slate-900 dark:text-slate-100">
                {overview.overallPracticeAccuracyPercent !== null
                  ? `${overview.overallPracticeAccuracyPercent}%`
                  : '—'}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {isBn ? 'সক্রিয় দিন: ' : 'Active days: '}
              <strong className="text-slate-900 dark:text-slate-100">
                {overview.activeDaysCount}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {isBn ? 'স্ট্রিক: ' : 'Streak: '}
              <strong className="text-slate-900 dark:text-slate-100">
                {overview.currentStreakDays}d
              </strong>
            </span>
          </div>
        </div>

        {/* Time Range & Language Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label={isBn ? 'সময়সীমা নির্বাচন' : 'Time range filter'}
            className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-[#0D131A]"
          >
            {TIME_FILTERS.map((f) => {
              const active = timeRange === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setTimeRange(f.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-white text-emerald-700 shadow-xs dark:bg-[#18222E] dark:text-emerald-300'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {isBn ? f.labelBn : f.labelEn}
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label={isBn ? 'ভাষা নির্বাচন' : 'Display language'}
            className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-[#0D131A]"
          >
            <button
              type="button"
              onClick={() => setUiLanguage('en')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                !isBn
                  ? 'bg-white text-emerald-700 shadow-xs dark:bg-[#18222E] dark:text-emerald-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setUiLanguage('bn')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                isBn
                  ? 'bg-white text-emerald-700 shadow-xs dark:bg-[#18222E] dark:text-emerald-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              বাংলা
            </button>
          </div>
        </div>
      </header>

      {/* Row 1: Overall Circular Progress + 90-Day Horizontal Course Progress */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <OverallProgressRingCard dailyCourse={dailyCourse} isBn={isBn} />
        </div>
        <div className="lg:col-span-7">
          <CourseProgressBarCard dailyCourse={dailyCourse} isBn={isBn} />
        </div>
      </div>

      {/* Row 2: Weekly/Monthly Bar Chart + Monthly Calendar Activity Heatmap */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <LearningActivityBarCard
            snapshot={snapshot}
            timeRange={timeRange}
            granularity={activityGranularity}
            onGranularityChange={setActivityGranularity}
            isBn={isBn}
          />
        </div>
        <div className="lg:col-span-5">
          <MonthlyActivityHeatmapCard
            snapshot={snapshot}
            timeRange={timeRange}
            isBn={isBn}
          />
        </div>
      </div>

      {/* Row 3: Module Progress Comparison */}
      <ModuleComparisonChartCard
        snapshot={snapshot}
        timeRange={timeRange}
        isBn={isBn}
      />

      {/* Row 4: Learning Progress Over Time (Area / Line Chart) */}
      <ProgressOverTimeChartCard
        snapshot={snapshot}
        timeRange={timeRange}
        isBn={isBn}
      />
    </div>
  );
}
