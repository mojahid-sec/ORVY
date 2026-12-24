import { AlertCircle } from 'lucide-react';
import { CourseOverviewHeader } from './components/CourseOverviewHeader.tsx';
import { CourseStageRoadmap } from './components/CourseStageRoadmap.tsx';
import { DailyLessonWorkspace } from './components/DailyLessonWorkspace.tsx';
import { useDailyCourse } from './hooks/useDailyCourse.ts';

export function DailyCourseView() {
  const {
    snapshot,
    isLoading,
    snapshotError,
    isLessonLoading,
    actionError,
    isCompletingDay,
    activeDayNumber,
    activeLesson,
    activeDayProgress,
    selectDay,
    submitExercise,
    toggleExerciseHint,
    revealExerciseAnswer,
    submitChallenge,
    toggleChallengeHint,
    completeActiveDay,
  } = useDailyCourse();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-44 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]" />
        <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]" />
      </div>
    );
  }

  if (!snapshot) {
    return (
      <div
        role="alert"
        className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200"
      >
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-medium">Unable to load Daily English Course storage</p>
          <p className="mt-0.5 text-xs opacity-90">
            {snapshotError ??
              actionError ??
              'Local browser storage is unavailable or restricted in this browsing session.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {actionError ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{actionError}</p>
        </div>
      ) : null}

      <CourseOverviewHeader
        metrics={snapshot.metrics}
        activeDayNumber={activeDayNumber}
        onContinueLearning={selectDay}
      />

      <CourseStageRoadmap
        recordsByDay={snapshot.recordsByDay}
        activeDayNumber={activeDayNumber}
        onSelectDay={selectDay}
      />

      {isLessonLoading || !activeLesson ? (
        <div
          aria-busy="true"
          aria-label="Loading daily lesson"
          className="space-y-4"
        >
          <div className="h-48 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]" />
          <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]" />
        </div>
      ) : (
        <DailyLessonWorkspace
          lesson={activeLesson}
          dayProgress={activeDayProgress}
          isCompletingDay={isCompletingDay}
          onSubmitExercise={submitExercise}
          onToggleExerciseHint={toggleExerciseHint}
          onRevealExerciseAnswer={revealExerciseAnswer}
          onSubmitChallenge={submitChallenge}
          onToggleChallengeHint={toggleChallengeHint}
          onCompleteDay={completeActiveDay}
          onSelectDay={selectDay}
        />
      )}
    </div>
  );
}
