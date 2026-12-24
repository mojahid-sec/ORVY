import { ArrowRight, BookOpen, Check, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  DAILY_COURSE_STAGES,
  TOTAL_DAILY_COURSE_DAYS,
  getDailyLessonMetaByNumber,
  getStageIdForDay,
  getStageInfo,
} from '@/src/data/daily-course/index.ts';
import type { DailyCourseSnapshot } from '@/src/features/daily-course/services/dailyCourse.service.ts';

export interface DailyCourseHighlightCardProps {
  courseSnapshot?: DailyCourseSnapshot;
  isLoading?: boolean;
}

const RING_RADIUS = 44;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function DailyCourseHighlightCard({
  courseSnapshot,
  isLoading = false,
}: DailyCourseHighlightCardProps) {
  if (isLoading && !courseSnapshot) {
    return (
      <section
        aria-label="90-Day Daily English Course loading"
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]"
      >
        <div className="h-12 animate-pulse bg-emerald-700/85 dark:bg-emerald-900/70" />
        <div className="p-6">
          <div className="h-28 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60" />
        </div>
      </section>
    );
  }

  const metrics = courseSnapshot?.metrics;
  const recordsByDay = courseSnapshot?.recordsByDay ?? {};
  const currentDay = metrics?.currentDayNumber ?? 1;
  const currentLesson = getDailyLessonMetaByNumber(currentDay);
  const currentStageId = currentLesson?.stageId ?? getStageIdForDay(currentDay);
  const currentStage = getStageInfo(currentStageId);
  const completedDays = metrics?.completedDays ?? 0;
  const totalDays = metrics?.totalDays ?? TOTAL_DAILY_COURSE_DAYS;
  const completionPercent = metrics?.completionPercent ?? 0;
  const isCourseCompleted = completedDays >= totalDays;
  const strokeDashoffset =
    RING_CIRCUMFERENCE - (Math.min(100, Math.max(0, completionPercent)) / 100) * RING_CIRCUMFERENCE;

  return (
    <section
      aria-labelledby="daily-course-banner-heading"
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]"
    >
      {/* Top Emerald/Sage Header Strip using global ORVY accent */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-700 px-6 py-3.5 text-white dark:bg-emerald-900/80">
        <div className="flex items-center gap-2.5">
          <BookOpen className="h-5 w-5 shrink-0 text-emerald-100" aria-hidden="true" />
          <h2
            id="daily-course-banner-heading"
            className="font-display text-base font-bold tracking-tight sm:text-lg"
          >
            90-Day Daily English Course
          </h2>
        </div>

        <span className="rounded-lg bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-50 tabular-nums">
          6 Stages • {totalDays} Days
        </span>
      </div>

      {/* Main Split Body */}
      <div className="grid gap-6 p-6 lg:grid-cols-[1.25fr_1fr] lg:items-center">
        {/* Left: Progress Ring + Current Stage & Day + Start/Continue CTA */}
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          {/* Circular Progress Ring */}
          <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
            <svg className="h-28 w-28 -rotate-90" viewBox="0 0 108 108" aria-hidden="true">
              <circle
                cx="54"
                cy="54"
                r={RING_RADIUS}
                fill="none"
                strokeWidth="10"
                className="stroke-slate-200 dark:stroke-slate-800"
              />
              <circle
                cx="54"
                cy="54"
                r={RING_RADIUS}
                fill="none"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={strokeDashoffset}
                className="stroke-emerald-700 transition-[stroke-dashoffset] duration-300 dark:stroke-emerald-500"
              />
            </svg>
            <span className="absolute font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {completionPercent}%
            </span>
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <h3 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-xl">
                {isCourseCompleted
                  ? `All ${totalDays} Days Completed`
                  : (currentStage?.nameEn ?? `Stage ${currentStageId}`)}
              </h3>
              <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm">
                Day {currentDay} of {totalDays} •{' '}
                <span className="text-slate-900 dark:text-slate-100">
                  {currentLesson?.titleEn ?? 'Start Your English Journey'}
                </span>
              </p>
              {currentLesson ? (
                <p className="font-reading-bn mt-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  {currentLesson.titleBn}
                </p>
              ) : null}
            </div>

            {/* Linear Progress Bar */}
            <div
              className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
              role="progressbar"
              aria-valuenow={completionPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="90-Day Daily English Course completion"
            >
              <div
                className="h-full rounded-full bg-emerald-700 transition-all duration-300 dark:bg-emerald-500"
                style={{ width: `${completionPercent}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-0.5">
              <Link
                to="/daily-course"
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-emerald-700 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:bg-emerald-600 dark:hover:bg-emerald-500 dark:focus-visible:ring-offset-[#111821] sm:text-sm"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>{completedDays === 0 ? 'Start Learning' : 'Continue Learning'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <span className="text-xs font-medium tabular-nums text-slate-600 dark:text-slate-300">
                {completedDays} / {totalDays} Days Completed
              </span>
            </div>
          </div>
        </div>

        {/* Right: 6-Stage Roadmap Checklist */}
        <div className="border-t border-slate-200 pt-5 dark:border-slate-800 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0">
          <ul className="space-y-2.5" aria-label="6-stage course roadmap">
            {DAILY_COURSE_STAGES.map((stage) => {
              const [startDay, endDay] = stage.dayRange;
              let stageCompletedDays = 0;
              for (let day = startDay; day <= endDay; day += 1) {
                if (recordsByDay[day]?.status === 'completed') {
                  stageCompletedDays += 1;
                }
              }
              const totalStageDays = endDay - startDay + 1;
              const isStageCompleted = stageCompletedDays === totalStageDays;
              const isStageActive = !isCourseCompleted && stage.id === currentStageId;
              const shortTitle = stage.nameEn.replace(/^Stage \d+\s*[—-]\s*/i, '');

              return (
                <li key={stage.id}>
                  <Link
                    to="/daily-course"
                    className="group flex items-center gap-2.5 rounded-lg py-0.5 text-xs transition-colors hover:text-emerald-700 dark:hover:text-emerald-300 sm:text-[13px]"
                  >
                    {isStageCompleted ? (
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white dark:bg-emerald-600">
                        <Check className="h-2.5 w-2.5" aria-hidden="true" />
                      </span>
                    ) : isStageActive ? (
                      <span
                        className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 border-emerald-700 bg-white dark:border-emerald-400 dark:bg-[#111821]"
                        aria-hidden="true"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-700 dark:bg-emerald-400" />
                      </span>
                    ) : (
                      <span
                        className="h-4 w-4 shrink-0 rounded-full border border-slate-300 bg-transparent dark:border-slate-700"
                        aria-hidden="true"
                      />
                    )}

                    <span
                      className={`truncate ${
                        isStageActive || isStageCompleted
                          ? 'font-semibold text-slate-900 dark:text-slate-100'
                          : 'font-medium text-slate-600 group-hover:text-slate-900 dark:text-slate-400 dark:group-hover:text-slate-100'
                      }`}
                    >
                      Stage {stage.id}: {shortTitle}{' '}
                      <span className="font-normal text-slate-400 tabular-nums dark:text-slate-500">
                        (Day {startDay}–{endDay})
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
