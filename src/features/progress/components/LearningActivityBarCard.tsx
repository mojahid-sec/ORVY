import { useMemo, useState } from 'react';
import type { ProgressAnalyticsSnapshot, ProgressTimeRange } from '@/src/types/index.ts';
import {
  type ActivityBarDatum,
  buildActivityBarSeries,
} from '../services/progressCharts.ts';

interface LearningActivityBarCardProps {
  snapshot: ProgressAnalyticsSnapshot;
  timeRange: ProgressTimeRange;
  granularity: 'weekly' | 'monthly';
  onGranularityChange: (g: 'weekly' | 'monthly') => void;
  isBn: boolean;
}

export function LearningActivityBarCard({
  snapshot,
  timeRange,
  granularity,
  onGranularityChange,
  isBn,
}: LearningActivityBarCardProps) {
  const [hoveredItem, setHoveredItem] = useState<ActivityBarDatum | null>(null);

  const series = useMemo(
    () => buildActivityBarSeries(snapshot, timeRange, granularity),
    [snapshot, timeRange, granularity]
  );

  const hasAnyData = series.some((d) => d.hasActivity);
  const maxVal = Math.max(4, ...series.map((d) => d.activityScore));
  const yTicks = [maxVal, Math.round(maxVal * 0.66), Math.round(maxVal * 0.33), 0];

  const totalAttemptsInSeries = series.reduce((s, d) => s + d.attemptsCount, 0);
  const totalLessonsInSeries = series.reduce((s, d) => s + d.completedLessonsCount, 0);

  return (
    <section
      aria-labelledby="chart-activity-bar-title"
      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]"
    >
      {/* Header + Weekly / Monthly Switch */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="chart-activity-bar-title"
            className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100"
          >
            {granularity === 'weekly'
              ? isBn
                ? 'সাপ্তাহিক অনুশীলন কার্যক্রম'
                : 'Weekly Learning Activity'
              : isBn
                ? 'মাসিক অনুশীলন কার্যক্রম'
                : 'Monthly Learning Activity'}
          </h2>
          <p className="mt-0.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {hasAnyData
              ? isBn
                ? `${totalAttemptsInSeries}টি চেষ্টা · ${totalLessonsInSeries}টি পাঠ সম্পন্ন`
                : `${totalAttemptsInSeries} attempts · ${totalLessonsInSeries} lessons`
              : isBn
                ? 'এই সময়ে কোনো কার্যক্রম নেই'
                : 'No activity recorded in this period'}
          </p>
        </div>

        <div
          role="group"
          aria-label={isBn ? 'কার্যক্রম দেখার ধরন' : 'Activity view'}
          className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-[#0D131A]"
        >
          <button
            type="button"
            onClick={() => onGranularityChange('weekly')}
            className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
              granularity === 'weekly'
                ? 'bg-white text-emerald-700 shadow-xs dark:bg-[#18222E] dark:text-emerald-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            {isBn ? 'সাপ্তাহিক' : 'Weekly'}
          </button>
          <button
            type="button"
            onClick={() => onGranularityChange('monthly')}
            className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
              granularity === 'monthly'
                ? 'bg-white text-emerald-700 shadow-xs dark:bg-[#18222E] dark:text-emerald-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            {isBn ? 'মাসিক' : 'Monthly'}
          </button>
        </div>
      </div>

      {/* Large Bar Chart Area */}
      <div className="relative mt-6">
        {/* Tooltip Banner */}
        <div className="mb-3 flex h-6 items-center justify-end">
          {hoveredItem ? (
            <div className="inline-flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs dark:border-slate-700 dark:bg-[#18222E]">
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {hoveredItem.label}
              </span>
              <span className="tabular-nums text-slate-600 dark:text-slate-300">
                {hoveredItem.attemptsCount} {isBn ? 'চেষ্টা' : 'attempts'} ·{' '}
                {hoveredItem.sessionsCount} {isBn ? 'সেশন' : 'sessions'} ·{' '}
                {hoveredItem.completedLessonsCount} {isBn ? 'পাঠ' : 'lessons'}
              </span>
            </div>
          ) : (
            <span className="text-[11px] text-slate-400 dark:text-slate-500">
              {isBn ? 'বিস্তারিত দেখতে বারে হোভার করুন' : 'Hover any bar for exact values'}
            </span>
          )}
        </div>

        <div className="relative flex h-64 items-end gap-2 sm:h-72">
          {/* Y-Axis Labels */}
          <div className="flex h-full flex-col justify-between pb-7 pr-2 text-right text-[11px] font-medium tabular-nums text-slate-400 dark:text-slate-500">
            {yTicks.map((tick, idx) => (
              <span key={idx}>{tick}</span>
            ))}
          </div>

          {/* Plot Area */}
          <div className="relative flex h-full flex-1 flex-col">
            {/* Horizontal Reference Lines */}
            <div className="pointer-events-none absolute inset-x-0 top-0 bottom-7 flex flex-col justify-between">
              {yTicks.map((_, idx) => (
                <div
                  key={idx}
                  className="w-full border-t border-dashed border-slate-200/80 dark:border-slate-800"
                />
              ))}
            </div>

            {/* Vertical Bars */}
            <div className="relative z-10 flex flex-1 items-end justify-between gap-2 px-1 pt-2 sm:gap-3">
              {series.map((bar) => {
                const heightPct = bar.hasActivity
                  ? Math.max(8, Math.round((bar.activityScore / maxVal) * 100))
                  : 4;
                const isHovered = hoveredItem?.key === bar.key;

                return (
                  <button
                    key={bar.key}
                    type="button"
                    onMouseEnter={() => setHoveredItem(bar)}
                    onMouseLeave={() => setHoveredItem(null)}
                    onFocus={() => setHoveredItem(bar)}
                    onBlur={() => setHoveredItem(null)}
                    aria-label={`${bar.label}: ${bar.attemptsCount} attempts, ${bar.completedLessonsCount} lessons`}
                    className="group flex h-full flex-1 flex-col items-center justify-end focus:outline-none"
                  >
                    <div className="flex w-full flex-1 items-end justify-center">
                      <div
                        className={`w-full max-w-[44px] rounded-t-lg transition-all duration-300 ${
                          bar.hasActivity
                            ? isHovered
                              ? 'bg-emerald-800 dark:bg-emerald-400'
                              : 'bg-emerald-700 group-hover:bg-emerald-800 dark:bg-emerald-500 dark:group-hover:bg-emerald-400'
                            : 'bg-slate-200/70 dark:bg-slate-800'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* X-Axis Labels */}
            <div className="flex h-7 items-center justify-between gap-2 px-1 pt-1.5 sm:gap-3">
              {series.map((bar, idx) => {
                // Keep labels crisp when showing 12 weekly/monthly bars on smaller viewports
                const hideIntermediate = series.length > 8 && idx % 2 === 1;
                return (
                  <span
                    key={bar.key}
                    className={`flex-1 truncate text-center text-[11px] font-medium text-slate-500 dark:text-slate-400 ${
                      hideIntermediate ? 'hidden sm:block' : ''
                    }`}
                  >
                    {bar.shortLabel}
                  </span>
                );
              })}
            </div>

            {/* Clean Empty Overlay */}
            {!hasAnyData && (
              <div className="pointer-events-none absolute inset-x-0 top-0 bottom-7 flex items-center justify-center">
                <span className="rounded-lg border border-slate-200 bg-white/95 px-3.5 py-2 text-xs font-medium text-slate-500 dark:border-slate-700 dark:bg-[#111821]/95 dark:text-slate-400">
                  {isBn
                    ? 'এখনো কোনো কার্যক্রমের রেকর্ড নেই'
                    : 'No learning activity recorded yet'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
