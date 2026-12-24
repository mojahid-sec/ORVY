import { useMemo, useState } from 'react';
import type { ProgressAnalyticsSnapshot, ProgressTimeRange } from '@/src/types/index.ts';
import {
  type ModuleComparisonDatum,
  buildModuleComparisonData,
} from '../services/progressCharts.ts';

interface ModuleComparisonChartCardProps {
  snapshot: ProgressAnalyticsSnapshot;
  timeRange: ProgressTimeRange;
  isBn: boolean;
}

type ModuleChartMetric = 'percent' | 'volume';

export function ModuleComparisonChartCard({
  snapshot,
  timeRange,
  isBn,
}: ModuleComparisonChartCardProps) {
  const [metricMode, setMetricMode] = useState<ModuleChartMetric>('percent');
  const [hoveredMod, setHoveredMod] = useState<ModuleComparisonDatum | null>(null);

  const modules = useMemo(
    () => buildModuleComparisonData(snapshot, timeRange),
    [snapshot, timeRange]
  );

  const maxVolume = Math.max(
    10,
    ...modules.map((m) =>
      m.evaluationKind === 'word_mastery' ? m.trackedItemsCount : m.attemptsCount
    )
  );

  return (
    <section
      aria-labelledby="chart-module-comparison-title"
      className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]"
    >
      {/* Header + Metric Mode Toggle */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="chart-module-comparison-title"
            className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100"
          >
            {isBn ? 'মডিউলভিত্তিক অগ্রগতির তুলনা' : 'Module Progress Comparison'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {metricMode === 'percent'
              ? isBn
                ? 'সেশন নির্ভুলতা (%) ও শব্দ আয়ত্ত (%) তুলনা'
                : 'Practice accuracy (%) and word mastery (%) across modules'
              : isBn
                ? 'অনুশীলনের চেষ্টা ও ট্র্যাককৃত শব্দের সংখ্যা'
                : 'Recorded attempts and tracked vocabulary items per module'}
          </p>
        </div>

        <div
          role="group"
          aria-label={isBn ? 'তুলনার মাপকাঠি' : 'Comparison metric'}
          className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-[#0D131A]"
        >
          <button
            type="button"
            onClick={() => setMetricMode('percent')}
            className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
              metricMode === 'percent'
                ? 'bg-white text-emerald-700 shadow-xs dark:bg-[#18222E] dark:text-emerald-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            {isBn ? 'শতাংশ (%)' : 'Rate %'}
          </button>
          <button
            type="button"
            onClick={() => setMetricMode('volume')}
            className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
              metricMode === 'volume'
                ? 'bg-white text-emerald-700 shadow-xs dark:bg-[#18222E] dark:text-emerald-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            {isBn ? 'পরিমাণ' : 'Volume'}
          </button>
        </div>
      </div>

      {/* Hover Detail Line */}
      <div className="mt-4 flex min-h-6 items-center justify-end">
        {hoveredMod ? (
          <div className="inline-flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs dark:border-slate-700 dark:bg-[#18222E]">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {isBn ? hoveredMod.titleBn : hoveredMod.titleEn}
            </span>
            {hoveredMod.evaluationKind === 'word_mastery' ? (
              <span className="tabular-nums text-slate-600 dark:text-slate-300">
                {hoveredMod.masteredCount} {isBn ? 'আয়ত্ত' : 'mastered'} ·{' '}
                {hoveredMod.familiarCount} {isBn ? 'পরিচিত' : 'familiar'} ·{' '}
                {hoveredMod.trackedItemsCount} {isBn ? 'ট্র্যাককৃত' : 'tracked'}
              </span>
            ) : (
              <span className="tabular-nums text-slate-600 dark:text-slate-300">
                {hoveredMod.sessionsCount} {isBn ? 'সেশন' : 'sessions'} ·{' '}
                {hoveredMod.correctCount}/{hoveredMod.attemptsCount}{' '}
                {isBn ? 'সঠিক' : 'correct'} ({hoveredMod.primaryPercent}%)
              </span>
            )}
          </div>
        ) : (
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            {isBn ? 'বিস্তারিত দেখতে যেকোনো বারে হোভার করুন' : 'Hover any bar for exact metrics'}
          </span>
        )}
      </div>

      {/* Large Horizontal Bar Chart */}
      <div className="mt-3 space-y-4">
        {modules.map((mod) => {
          const isWord = mod.evaluationKind === 'word_mastery';
          const volumeValue = isWord ? mod.trackedItemsCount : mod.attemptsCount;
          const barPercent =
            metricMode === 'percent'
              ? mod.hasData
                ? mod.primaryPercent
                : 0
              : volumeValue > 0
                ? Math.max(4, Math.round((volumeValue / maxVolume) * 100))
                : 0;

          const valueLabel =
            metricMode === 'percent'
              ? mod.hasData
                ? `${mod.primaryPercent}%`
                : '—'
              : `${volumeValue}`;

          const subTag = isWord
            ? isBn
              ? 'শব্দ দক্ষতা'
              : 'Mastery'
            : isBn
              ? 'নির্ভুলতা'
              : 'Accuracy';

          return (
            <button
              key={mod.moduleId}
              type="button"
              onMouseEnter={() => setHoveredMod(mod)}
              onMouseLeave={() => setHoveredMod(null)}
              onFocus={() => setHoveredMod(mod)}
              onBlur={() => setHoveredMod(null)}
              className="group block w-full text-left focus:outline-none"
              aria-label={`${mod.titleEn}: ${valueLabel}`}
            >
              <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs sm:text-sm">
                <div className="flex items-baseline gap-2">
                  <span className="font-semibold text-slate-800 group-hover:text-emerald-700 dark:text-slate-200 dark:group-hover:text-emerald-300">
                    {isBn ? mod.titleBn : mod.titleEn}
                  </span>
                  <span className="text-[11px] text-slate-400 dark:text-slate-500">
                    {metricMode === 'percent'
                      ? subTag
                      : isWord
                        ? isBn
                          ? 'শব্দ'
                          : 'words'
                        : isBn
                          ? 'চেষ্টা'
                          : 'attempts'}
                  </span>
                </div>

                <span className="font-bold tabular-nums text-slate-900 dark:text-slate-100">
                  {valueLabel}
                </span>
              </div>

              <div className="relative h-6 w-full overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800/80">
                {/* 25% / 50% / 75% subtle tick marks */}
                <span className="pointer-events-none absolute top-0 bottom-0 left-1/4 border-l border-slate-200/70 dark:border-slate-700/50" />
                <span className="pointer-events-none absolute top-0 bottom-0 left-1/2 border-l border-slate-200/70 dark:border-slate-700/50" />
                <span className="pointer-events-none absolute top-0 bottom-0 left-3/4 border-l border-slate-200/70 dark:border-slate-700/50" />

                {barPercent > 0 && (
                  <div
                    className={`h-full rounded-lg transition-all duration-500 ${
                      isWord
                        ? 'bg-emerald-600/80 group-hover:bg-emerald-600 dark:bg-emerald-500/75 dark:group-hover:bg-emerald-500'
                        : 'bg-emerald-700 group-hover:bg-emerald-800 dark:bg-emerald-500 dark:group-hover:bg-emerald-400'
                    }`}
                    style={{ width: `${barPercent}%` }}
                  />
                )}
              </div>
            </button>
          );
        })}

        {/* Shared Percentage Axis Ticks */}
        {metricMode === 'percent' && (
          <div className="flex justify-between pt-1 text-[11px] font-medium tabular-nums text-slate-400 dark:text-slate-500">
            <span>0%</span>
            <span>25%</span>
            <span>50%</span>
            <span>75%</span>
            <span>100%</span>
          </div>
        )}
      </div>
    </section>
  );
}
