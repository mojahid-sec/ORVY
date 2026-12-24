import { useMemo, useState } from 'react';
import type { ProgressAnalyticsSnapshot, ProgressTimeRange } from '@/src/types/index.ts';
import {
  type HeatmapCellDatum,
  buildMonthlyHeatmapGrid,
} from '../services/progressCharts.ts';

interface MonthlyActivityHeatmapCardProps {
  snapshot: ProgressAnalyticsSnapshot;
  timeRange: ProgressTimeRange;
  isBn: boolean;
}

const WEEKDAY_LABELS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAY_LABELS_BN = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহ', 'শুক্র', 'শনি'];

const INTENSITY_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-slate-100 text-slate-500 dark:bg-slate-800/70 dark:text-slate-400',
  1: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/80 dark:text-emerald-200',
  2: 'bg-emerald-300 text-emerald-950 dark:bg-emerald-800/90 dark:text-emerald-100',
  3: 'bg-emerald-500 text-white dark:bg-emerald-600 dark:text-white',
  4: 'bg-emerald-700 text-white dark:bg-emerald-500 dark:text-slate-950',
};

export function MonthlyActivityHeatmapCard({
  snapshot,
  timeRange,
  isBn,
}: MonthlyActivityHeatmapCardProps) {
  const [hoveredCell, setHoveredCell] = useState<HeatmapCellDatum | null>(null);

  const heatmap = useMemo(
    () => buildMonthlyHeatmapGrid(snapshot, timeRange),
    [snapshot, timeRange]
  );

  const isMultiWeekMatrix = timeRange === '90d' || timeRange === 'all';
  const weekdayLabels = isBn ? WEEKDAY_LABELS_BN : WEEKDAY_LABELS_EN;

  // Group cells into week columns for rolling 90D/All matrix
  const weekColumns = useMemo(() => {
    if (!isMultiWeekMatrix) return [];
    const cols: HeatmapCellDatum[][] = [];
    for (let i = 0; i < heatmap.cells.length; i += 7) {
      cols.push(heatmap.cells.slice(i, i + 7));
    }
    return cols;
  }, [heatmap.cells, isMultiWeekMatrix]);

  return (
    <section
      aria-labelledby="chart-monthly-heatmap-title"
      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2
            id="chart-monthly-heatmap-title"
            className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100"
          >
            {isBn ? 'মাসিক ক্যালেন্ডার হিটম্যাপ' : 'Monthly Learning Activity'}
          </h2>
          <p className="mt-0.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {isBn ? heatmap.titleSuffixBn : heatmap.titleSuffixEn} ·{' '}
            {heatmap.activeDaysInWindow} {isBn ? 'সক্রিয় দিন' : 'active days'}
          </p>
        </div>

        {/* Intensity Scale Legend */}
        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <span>{isBn ? 'কম' : 'Less'}</span>
          {([0, 1, 2, 3, 4] as const).map((lvl) => (
            <span
              key={lvl}
              className={`h-3 w-3 rounded-[3px] ${INTENSITY_CLASSES[lvl]}`}
              aria-hidden="true"
            />
          ))}
          <span>{isBn ? 'বেশি' : 'More'}</span>
        </div>
      </div>

      {/* Tooltip / Detail Readout */}
      <div className="mt-4 flex h-6 items-center justify-end">
        {hoveredCell ? (
          <div className="inline-flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-[#18222E]">
            <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {hoveredCell.dateKey}
            </span>
            <span className="tabular-nums text-slate-600 dark:text-slate-300">
              {hoveredCell.completedLessonsCount} {isBn ? 'পাঠ' : 'lessons'} ·{' '}
              {hoveredCell.sessionsCount} {isBn ? 'সেশন' : 'sessions'} ·{' '}
              {hoveredCell.attemptsCount} {isBn ? 'চেষ্টা' : 'attempts'}
            </span>
          </div>
        ) : (
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            {isBn ? 'তারিখে হোভার করে বিস্তারিত দেখুন' : 'Hover any day to inspect activity'}
          </span>
        )}
      </div>

      {/* Calendar Grid (7d / 30d) vs Multi-week Matrix (90d / All) */}
      {!isMultiWeekMatrix ? (
        <div className="mt-3">
          <div className="mb-2 grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium text-slate-400 dark:text-slate-500">
            {weekdayLabels.map((lbl) => (
              <span key={lbl}>{lbl}</span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {heatmap.cells.map((cell) => {
              const isToday = cell.dateKey === snapshot.todayKey && !cell.isOutsideRange;
              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  disabled={cell.isOutsideRange}
                  onMouseEnter={() => !cell.isOutsideRange && setHoveredCell(cell)}
                  onMouseLeave={() => setHoveredCell(null)}
                  onFocus={() => !cell.isOutsideRange && setHoveredCell(cell)}
                  onBlur={() => setHoveredCell(null)}
                  aria-label={`${cell.dateKey}: ${cell.sessionsCount} sessions, ${cell.completedLessonsCount} lessons`}
                  className={`flex h-9 items-center justify-center rounded-lg text-xs font-semibold tabular-nums transition-transform duration-150 focus:outline-none ${
                    cell.isOutsideRange
                      ? 'cursor-default bg-transparent text-slate-300/60 dark:text-slate-700/60'
                      : `${INTENSITY_CLASSES[cell.intensity]} hover:scale-105 ${
                          isToday
                            ? 'ring-2 ring-emerald-700 ring-offset-1 ring-offset-white dark:ring-emerald-400 dark:ring-offset-[#111821]'
                            : ''
                        }`
                  }`}
                >
                  {cell.dayOfMonth}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto pb-1">
          <div className="inline-flex min-w-full items-start gap-1.5">
            <div className="grid grid-rows-7 gap-1.5 pr-1 text-[10px] font-medium text-slate-400 dark:text-slate-500">
              {weekdayLabels.map((lbl, idx) => (
                <span key={lbl} className="flex h-4 items-center">
                  {idx % 2 === 1 ? lbl : ''}
                </span>
              ))}
            </div>
            <div className="flex flex-1 justify-between gap-1">
              {weekColumns.map((col, colIdx) => (
                <div key={colIdx} className="grid grid-rows-7 gap-1.5">
                  {col.map((cell) => (
                    <button
                      key={cell.dateKey}
                      type="button"
                      disabled={cell.isOutsideRange}
                      onMouseEnter={() => !cell.isOutsideRange && setHoveredCell(cell)}
                      onMouseLeave={() => setHoveredCell(null)}
                      onFocus={() => !cell.isOutsideRange && setHoveredCell(cell)}
                      onBlur={() => setHoveredCell(null)}
                      aria-label={`${cell.dateKey}: ${cell.sessionsCount} sessions, ${cell.completedLessonsCount} lessons`}
                      className={`h-4 w-4 rounded-[4px] transition-transform duration-150 focus:outline-none sm:h-[18px] sm:w-[18px] ${
                        cell.isOutsideRange
                          ? 'cursor-default opacity-20 bg-slate-100 dark:bg-slate-800'
                          : `${INTENSITY_CLASSES[cell.intensity]} hover:scale-110`
                      }`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Streak Footer */}
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs dark:border-slate-800/80">
        <span className="text-slate-500 dark:text-slate-400">
          {isBn ? 'বর্তমান ধারাবাহিকতা: ' : 'Current streak: '}
          <strong className="tabular-nums text-slate-900 dark:text-slate-100">
            {snapshot.overview.currentStreakDays} {isBn ? 'দিন' : 'days'}
          </strong>
        </span>
        <span className="text-slate-500 dark:text-slate-400">
          {isBn ? 'সর্বোচ্চ: ' : 'Longest: '}
          <strong className="tabular-nums text-slate-900 dark:text-slate-100">
            {snapshot.overview.longestStreakDays} {isBn ? 'দিন' : 'days'}
          </strong>
        </span>
      </div>
    </section>
  );
}
