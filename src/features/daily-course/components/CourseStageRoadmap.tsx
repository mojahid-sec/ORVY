import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Lock, PlayCircle } from 'lucide-react';
import {
  DAILY_COURSE_METADATA,
  DAILY_COURSE_STAGES,
  getDailyLessonMetaByNumber,
} from '@/src/data/daily-course/index.ts';
import type {
  DailyCourseDayProgress,
  DailyCourseStageId,
} from '@/src/types/index.ts';

interface CourseStageRoadmapProps {
  recordsByDay: Record<number, DailyCourseDayProgress>;
  activeDayNumber: number;
  onSelectDay: (dayNumber: number) => void;
}

export function CourseStageRoadmap({
  recordsByDay,
  activeDayNumber,
  onSelectDay,
}: CourseStageRoadmapProps) {
  const activeLesson = getDailyLessonMetaByNumber(activeDayNumber);
  const [selectedStageId, setSelectedStageId] = useState<DailyCourseStageId>(
    activeLesson?.stageId ?? 1
  );

  useEffect(() => {
    if (activeLesson) {
      setSelectedStageId(activeLesson.stageId);
    }
  }, [activeLesson]);

  const stageLessons = DAILY_COURSE_METADATA.filter(
    (lesson) => lesson.stageId === selectedStageId
  );
  const currentStageInfo = DAILY_COURSE_STAGES.find((s) => s.id === selectedStageId);

  return (
    <section
      aria-labelledby="course-roadmap-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111821]"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="course-roadmap-heading"
            className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            Course Stages & Daily Roadmap
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            যেকোনো আনলক বা সম্পন্ন করা দিন বেছে নিয়ে পড়ুন ও অনুশীলন করুন
          </p>
        </div>
      </div>

      {/* Stage Selector Tabs */}
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {DAILY_COURSE_STAGES.map((stage) => {
          const lessonsInStage = DAILY_COURSE_METADATA.filter((l) => l.stageId === stage.id);
          const completedInStage = lessonsInStage.filter(
            (l) => recordsByDay[l.dayNumber]?.status === 'completed'
          ).length;
          const isSelected = stage.id === selectedStageId;

          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => setSelectedStageId(stage.id)}
              className={`flex flex-col items-start rounded-lg border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                isSelected
                  ? 'border-emerald-600 bg-emerald-50/80 dark:border-emerald-500 dark:bg-emerald-950/40'
                  : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-slate-700'
              }`}
            >
              <span
                className={`text-[11px] font-bold uppercase tracking-wide ${
                  isSelected
                    ? 'text-emerald-800 dark:text-emerald-300'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Stage {stage.id} (Days {stage.dayRange[0]}–{stage.dayRange[1]})
              </span>
              <span className="mt-0.5 line-clamp-1 text-xs font-semibold text-slate-900 dark:text-slate-100">
                {stage.nameEn.replace(/^Stage \d+\s+—\s+/, '')}
              </span>
              <span className="mt-1 text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                {completedInStage}/{lessonsInStage.length} done
              </span>
            </button>
          );
        })}
      </div>

      {currentStageInfo ? (
        <p className="mt-3 rounded-lg bg-slate-50 px-3.5 py-2 text-xs text-slate-600 dark:bg-slate-900/60 dark:text-slate-300">
          <span className="font-semibold text-slate-800 dark:text-slate-100">
            {currentStageInfo.nameBn}:
          </span>{' '}
          {currentStageInfo.descriptionBn}
        </p>
      ) : null}

      {/* Days Grid for Selected Stage */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {stageLessons.map((lesson) => {
          const progress = recordsByDay[lesson.dayNumber];
          const status = progress?.status ?? (lesson.dayNumber === 1 ? 'unlocked' : 'locked');
          const isLocked = status === 'locked';
          const isCompleted = status === 'completed';
          const isInProgress = status === 'in_progress';
          const isActive = lesson.dayNumber === activeDayNumber;

          return (
            <button
              key={lesson.dayNumber}
              type="button"
              disabled={isLocked}
              onClick={() => onSelectDay(lesson.dayNumber)}
              aria-current={isActive ? 'step' : undefined}
              className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                isLocked
                  ? 'cursor-not-allowed border-slate-200 bg-slate-50/80 opacity-65 dark:border-slate-800 dark:bg-slate-900/40'
                  : isActive
                    ? 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600/30 dark:border-emerald-500 dark:bg-emerald-950/40'
                    : 'border-slate-200 bg-white hover:border-emerald-500/60 dark:border-slate-800 dark:bg-[#111821] dark:hover:border-emerald-500/60'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  Day {lesson.dayNumber}
                </span>

                <span className="inline-flex items-center gap-1 text-[11px] font-medium">
                  {isLocked ? (
                    <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      Locked
                    </span>
                  ) : isCompleted ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Completed
                    </span>
                  ) : isInProgress ? (
                    <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      In Progress
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                      <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Unlocked
                    </span>
                  )}
                </span>
              </div>

              <div className="mt-2">
                <p className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {lesson.titleEn}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                  {lesson.titleBn}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
