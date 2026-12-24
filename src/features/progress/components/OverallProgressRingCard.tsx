import { useState } from 'react';
import type { ProgressDailyCourseSummary } from '@/src/types/index.ts';

interface OverallProgressRingCardProps {
  dailyCourse: ProgressDailyCourseSummary;
  isBn: boolean;
}

const RADIUS = 82;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function OverallProgressRingCard({
  dailyCourse,
  isBn,
}: OverallProgressRingCardProps) {
  const [hoveredSegment, setHoveredSegment] = useState<
    'completed' | 'in_progress' | 'remaining' | null
  >(null);

  const total = Math.max(1, dailyCourse.totalDays);
  const completed = dailyCourse.completedDays;
  const inProgress = dailyCourse.inProgressDays;
  const remaining = Math.max(0, total - completed - inProgress);
  const pct = dailyCourse.completionPercent;

  const completedLength = (completed / total) * CIRCUMFERENCE;
  const inProgressLength = (inProgress / total) * CIRCUMFERENCE;

  const tooltipData =
    hoveredSegment === 'completed'
      ? {
          label: isBn ? 'সম্পন্ন পাঠ' : 'Completed',
          value: `${completed} / ${total} (${pct}%)`,
        }
      : hoveredSegment === 'in_progress'
        ? {
            label: isBn ? 'চলমান পাঠ' : 'In Progress',
            value: `${inProgress} ${isBn ? 'দিন' : inProgress === 1 ? 'day' : 'days'}`,
          }
        : hoveredSegment === 'remaining'
          ? {
              label: isBn ? 'বাকি পাঠ' : 'Remaining',
              value: `${remaining} ${isBn ? 'দিন' : remaining === 1 ? 'day' : 'days'}`,
            }
          : null;

  return (
    <section
      aria-labelledby="chart-overall-progress-title"
      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2
            id="chart-overall-progress-title"
            className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100"
          >
            {isBn ? 'সামগ্রিক কোর্স অগ্রগতি' : 'Overall Learning Progress'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {isBn ? '৯০ দিনের দৈনিক কোর্স সম্পন্ন' : '90-Day Daily Course completion'}
          </p>
        </div>

        <span className="text-sm font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
          {completed} / {total}
        </span>
      </div>

      {/* Large Circular Ring */}
      <div className="relative my-6 flex items-center justify-center">
        <div className="relative flex h-52 w-52 items-center justify-center sm:h-56 sm:w-56">
          <svg
            viewBox="0 0 200 200"
            className="h-full w-full -rotate-90 overflow-visible"
            role="img"
            aria-label={`${pct}% overall learning progress`}
          >
            {/* Base Remaining Track */}
            <circle
              cx="100"
              cy="100"
              r={RADIUS}
              fill="none"
              strokeWidth="18"
              className="cursor-pointer stroke-slate-200 transition-opacity duration-200 hover:opacity-80 dark:stroke-slate-800"
              onMouseEnter={() => setHoveredSegment('remaining')}
              onMouseLeave={() => setHoveredSegment(null)}
            />

            {/* In Progress Arc (starts right after completed) */}
            {inProgress > 0 && (
              <circle
                cx="100"
                cy="100"
                r={RADIUS}
                fill="none"
                strokeWidth="18"
                strokeDasharray={`${inProgressLength} ${CIRCUMFERENCE}`}
                strokeDashoffset={-completedLength}
                className="cursor-pointer stroke-amber-400 transition-all duration-500 dark:stroke-amber-500/80"
                onMouseEnter={() => setHoveredSegment('in_progress')}
                onMouseLeave={() => setHoveredSegment(null)}
              />
            )}

            {/* Completed Sage Green Arc */}
            {completed > 0 && (
              <circle
                cx="100"
                cy="100"
                r={RADIUS}
                fill="none"
                strokeWidth="18"
                strokeLinecap="round"
                strokeDasharray={`${completedLength} ${CIRCUMFERENCE}`}
                strokeDashoffset={0}
                className="cursor-pointer stroke-emerald-700 transition-all duration-500 dark:stroke-emerald-500"
                onMouseEnter={() => setHoveredSegment('completed')}
                onMouseLeave={() => setHoveredSegment(null)}
              />
            )}
          </svg>

          {/* Center Value */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-display text-4xl font-bold tracking-tight tabular-nums text-slate-900 sm:text-5xl dark:text-slate-100">
              {pct}%
            </span>
            <span className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              {isBn ? `${completed} দিন সম্পন্ন` : `${completed} days done`}
            </span>
          </div>
        </div>

        {/* Hover Tooltip */}
        {tooltipData && (
          <div className="pointer-events-none absolute bottom-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs shadow-sm dark:border-slate-700 dark:bg-[#18222E]">
            <span className="text-slate-500 dark:text-slate-400">{tooltipData.label}: </span>
            <strong className="tabular-nums text-slate-900 dark:text-slate-100">
              {tooltipData.value}
            </strong>
          </div>
        )}
      </div>

      {/* Clean Minimal Legend */}
      <div className="grid grid-cols-3 gap-3 border-t border-slate-100 pt-4 text-center dark:border-slate-800/80">
        <div>
          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-700 dark:bg-emerald-500" />
            <span>{isBn ? 'সম্পন্ন' : 'Completed'}</span>
          </div>
          <p className="mt-1 text-base font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {completed}
          </p>
        </div>

        <div>
          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400 dark:bg-amber-500" />
            <span>{isBn ? 'চলমান' : 'In Progress'}</span>
          </div>
          <p className="mt-1 text-base font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {inProgress}
          </p>
        </div>

        <div>
          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-200 dark:bg-slate-700" />
            <span>{isBn ? 'বাকি' : 'Remaining'}</span>
          </div>
          <p className="mt-1 text-base font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {remaining}
          </p>
        </div>
      </div>
    </section>
  );
}
