import { useState } from 'react';
import type {
  ProgressCourseStageSummary,
  ProgressDailyCourseSummary,
} from '@/src/types/index.ts';

interface CourseProgressBarCardProps {
  dailyCourse: ProgressDailyCourseSummary;
  isBn: boolean;
}

export function CourseProgressBarCard({
  dailyCourse,
  isBn,
}: CourseProgressBarCardProps) {
  const [hoveredStage, setHoveredStage] = useState<ProgressCourseStageSummary | null>(
    null
  );

  const completed = dailyCourse.completedDays;
  const total = dailyCourse.totalDays;
  const inProgress = dailyCourse.inProgressDays;
  const remaining = dailyCourse.remainingDays;

  // Determine exact current lesson day number cleanly
  const nextLessonDay = Math.min(total, completed + 1);

  return (
    <section
      aria-labelledby="chart-course-progress-title"
      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="chart-course-progress-title"
            className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100"
          >
            {isBn ? '৯০ দিনের কোর্স অগ্রগতি' : '90-Day Course Progress'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {isBn
              ? `বর্তমান ধাপ: ${dailyCourse.currentStageNameBn}`
              : `Active stage: ${dailyCourse.currentStageNameEn}`}
          </p>
        </div>

        <span className="text-sm font-semibold tabular-nums text-slate-700 dark:text-slate-300">
          {dailyCourse.completionPercent}%
        </span>
      </div>

      {/* Main Horizontal 90-Day Track Visualization */}
      <div className="my-6 space-y-6">
        {/* Global Continuous 90-Day Horizontal Bar */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
            <span>{isBn ? 'দিন ১' : 'Day 1'}</span>
            <span className="font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
              {completed >= total
                ? isBn
                  ? '৯০ / ৯০ সম্পন্ন'
                  : '90 / 90 Completed'
                : isBn
                  ? `বর্তমান পাঠ: দিন ${nextLessonDay}`
                  : `Current Lesson: Day ${nextLessonDay}`}
            </span>
            <span>{isBn ? `দিন ${total}` : `Day ${total}`}</span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={dailyCourse.completionPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="90-Day Course horizontal progress"
            className="relative flex h-9 w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800/80"
          >
            {/* Completed Fill */}
            <div
              className="h-full bg-emerald-700 transition-all duration-500 dark:bg-emerald-500"
              style={{ width: `${(completed / Math.max(1, total)) * 100}%` }}
            />
            {/* In-Progress Segment */}
            {inProgress > 0 && (
              <div
                className="h-full bg-amber-400/90 transition-all duration-500 dark:bg-amber-500/75"
                style={{ width: `${(inProgress / Math.max(1, total)) * 100}%` }}
              />
            )}
          </div>
        </div>

        {/* 6 Stages Breakdown Visual Horizontal Bars */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              {isBn ? '৬টি ধাপ (প্রতি ধাপে ১৫ দিন)' : 'Course Stages (15 Days Each)'}
            </span>
            {hoveredStage && (
              <span className="text-xs font-medium tabular-nums text-emerald-700 dark:text-emerald-400">
                {isBn ? hoveredStage.nameBn : hoveredStage.nameEn}: {hoveredStage.completedDays}/
                {hoveredStage.totalDays} ({hoveredStage.percent}%)
              </span>
            )}
          </div>

          <div className="grid grid-cols-6 gap-2 sm:gap-3">
            {dailyCourse.stages.map((stage) => {
              const isCurrent = stage.stageId === dailyCourse.currentStageId && completed < total;
              return (
                <button
                  key={stage.stageId}
                  type="button"
                  onMouseEnter={() => setHoveredStage(stage)}
                  onMouseLeave={() => setHoveredStage(null)}
                  onFocus={() => setHoveredStage(stage)}
                  onBlur={() => setHoveredStage(null)}
                  className="group text-left focus:outline-none"
                  aria-label={`${stage.nameEn}: ${stage.completedDays} of ${stage.totalDays} completed`}
                >
                  <div
                    className={`relative h-14 overflow-hidden rounded-lg border transition-colors ${
                      isCurrent
                        ? 'border-emerald-500 bg-emerald-50/40 dark:border-emerald-500/70 dark:bg-emerald-950/20'
                        : 'border-slate-200 bg-slate-50 group-hover:border-slate-300 dark:border-slate-800 dark:bg-[#0D131A]'
                    }`}
                  >
                    {/* Vertical or Horizontal Progress Fill Inside Stage Block */}
                    <div
                      className="absolute bottom-0 left-0 right-0 bg-emerald-600/85 transition-all duration-500 dark:bg-emerald-500/80"
                      style={{ height: `${stage.percent}%` }}
                    />
                    <div className="relative z-10 flex h-full flex-col justify-between p-2">
                      <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                        S{stage.stageId}
                      </span>
                      <span className="text-[11px] font-semibold tabular-nums text-slate-900 dark:text-white">
                        {stage.completedDays}/{stage.totalDays}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Exact Numbers */}
      <div className="grid grid-cols-3 gap-3 border-t border-slate-100 pt-4 text-center dark:border-slate-800/80">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isBn ? 'সম্পন্ন দিন' : 'Completed'}
          </p>
          <p className="mt-1 text-base font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {completed}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isBn ? 'চলমান' : 'In Progress'}
          </p>
          <p className="mt-1 text-base font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {inProgress}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isBn ? 'বাকি দিন' : 'Remaining'}
          </p>
          <p className="mt-1 text-base font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {remaining}
          </p>
        </div>
      </div>
    </section>
  );
}
