import { useCallback, useEffect, useRef, useState } from 'react';
import { loadDailyLessonByNumber } from '@/src/data/daily-course/index.ts';
import { useLiveQuery } from '@/src/hooks/index.ts';
import type {
  DailyCourseChallengeState,
  DailyCourseDayProgress,
  DailyCourseEvaluationResult,
  DailyCourseExerciseState,
  DailyCourseLesson,
} from '@/src/types/index.ts';
import {
  completeDayAndUnlockNext,
  ensureDailyCourseInitialized,
  getDailyCourseSnapshot,
  revealDailyExerciseAnswer,
  saveDailyChallengeState,
  saveDailyExerciseState,
  toggleDailyChallengeHint,
  toggleDailyExerciseHint,
  type DailyCourseSnapshot,
} from '../services/dailyCourse.service.ts';
import {
  evaluateDailyChallengeAttempt,
  evaluateDailyExerciseAttempt,
} from '../services/dailyCourseEvaluator.ts';

export function useDailyCourse() {
  const [selectedDayNumber, setSelectedDayNumber] = useState<number | null>(null);
  const [activeLesson, setActiveLesson] = useState<DailyCourseLesson | null>(null);
  const [isLessonLoading, setIsLessonLoading] = useState<boolean>(true);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isCompletingDay, setIsCompletingDay] = useState(false);
  const completingDayRef = useRef<number | null>(null);

  useEffect(() => {
    void ensureDailyCourseInitialized().catch((err) => {
      setActionError(err instanceof Error ? err.message : 'Unable to initialize course state');
    });
  }, []);

  const {
    data: snapshot,
    isLoading,
    error: snapshotError,
  } = useLiveQuery<DailyCourseSnapshot>(() => getDailyCourseSnapshot(), []);

  // Automatically select the learner's current active day on first load
  useEffect(() => {
    if (!snapshot || selectedDayNumber !== null) {
      return;
    }
    setSelectedDayNumber(snapshot.metrics.currentDayNumber);
  }, [snapshot, selectedDayNumber]);

  const activeDayNumber =
    selectedDayNumber ?? snapshot?.metrics.currentDayNumber ?? 1;

  // Dynamically load active stage lesson chunk for the selected day
  useEffect(() => {
    let cancelled = false;
    setIsLessonLoading(true);
    void loadDailyLessonByNumber(activeDayNumber)
      .then((lesson) => {
        if (!cancelled) {
          setActiveLesson(lesson ?? null);
          setIsLessonLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setActionError(
            err instanceof Error ? err.message : 'Unable to load lesson content.'
          );
          setIsLessonLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [activeDayNumber]);

  const activeDayProgress: DailyCourseDayProgress | undefined =
    snapshot?.recordsByDay[activeDayNumber];

  const selectDay = useCallback(
    (dayNumber: number) => {
      const record = snapshot?.recordsByDay[dayNumber];
      if (!record || record.status === 'locked') {
        return;
      }
      setActionError(null);
      setSelectedDayNumber(dayNumber);
    },
    [snapshot]
  );

  const submitExercise = useCallback(
    async (
      dayNumber: number,
      exerciseId: string,
      userAnswer: string
    ): Promise<DailyCourseEvaluationResult | null> => {
      const lesson =
        activeLesson?.dayNumber === dayNumber
          ? activeLesson
          : await loadDailyLessonByNumber(dayNumber);
      const exercise = lesson?.exercises.find((item) => item.id === exerciseId);
      if (!exercise) return null;

      setActionError(null);
      const evaluation = evaluateDailyExerciseAttempt(exercise, userAnswer);
      const existing = snapshot?.recordsByDay[dayNumber]?.exerciseStates[exerciseId];

      const nextState: DailyCourseExerciseState = {
        exerciseId,
        userAnswer,
        isSubmitted: true,
        isCorrect: evaluation.isCorrect,
        attempts: (existing?.attempts ?? 0) + 1,
        hintShown: existing?.hintShown ?? false,
        answerRevealed: existing?.answerRevealed ?? false,
        feedbackBn: evaluation.feedbackBn,
        updatedAt: Date.now(),
      };

      try {
        await saveDailyExerciseState(dayNumber, nextState);
      } catch (err) {
        setActionError(
          err instanceof Error ? err.message : 'Failed to save exercise progress.'
        );
      }
      return evaluation;
    },
    [activeLesson, snapshot]
  );

  const toggleExerciseHint = useCallback(
    async (dayNumber: number, exerciseId: string) => {
      setActionError(null);
      try {
        await toggleDailyExerciseHint(dayNumber, exerciseId);
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Failed to update hint state.');
      }
    },
    []
  );

  const revealExerciseAnswer = useCallback(
    async (dayNumber: number, exerciseId: string) => {
      setActionError(null);
      try {
        await revealDailyExerciseAnswer(dayNumber, exerciseId);
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Failed to reveal answer.');
      }
    },
    []
  );

  const submitChallenge = useCallback(
    async (
      dayNumber: number,
      userAnswer: string
    ): Promise<DailyCourseEvaluationResult | null> => {
      const lesson =
        activeLesson?.dayNumber === dayNumber
          ? activeLesson
          : await loadDailyLessonByNumber(dayNumber);
      if (!lesson) return null;

      setActionError(null);
      const evaluation = evaluateDailyChallengeAttempt(lesson.dailyChallenge, userAnswer);
      const existing = snapshot?.recordsByDay[dayNumber]?.challengeState;

      const nextState: DailyCourseChallengeState = {
        userAnswer,
        isSubmitted: true,
        isCorrect: evaluation.isCorrect,
        attempts: (existing?.attempts ?? 0) + 1,
        hintShown: existing?.hintShown ?? false,
        answerRevealed: existing?.answerRevealed ?? false,
        feedbackBn: evaluation.feedbackBn,
        updatedAt: Date.now(),
      };

      try {
        await saveDailyChallengeState(dayNumber, nextState);
      } catch (err) {
        setActionError(
          err instanceof Error ? err.message : 'Failed to save challenge progress.'
        );
      }
      return evaluation;
    },
    [activeLesson, snapshot]
  );

  const toggleChallengeHint = useCallback(
    async (dayNumber: number) => {
      setActionError(null);
      try {
        await toggleDailyChallengeHint(dayNumber);
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Failed to update challenge hint.');
      }
    },
    []
  );

  const completeActiveDay = useCallback(
    async (dayNumber: number): Promise<number | null> => {
      if (completingDayRef.current === dayNumber) {
        return null;
      }
      completingDayRef.current = dayNumber;
      setIsCompletingDay(true);
      setActionError(null);
      try {
        const result = await completeDayAndUnlockNext(dayNumber);
        return result.unlockedNextDayNumber;
      } catch (err) {
        setActionError(
          err instanceof Error ? err.message : 'Could not complete this lesson.'
        );
        return null;
      } finally {
        completingDayRef.current = null;
        setIsCompletingDay(false);
      }
    },
    []
  );

  return {
    snapshot,
    isLoading,
    snapshotError: snapshotError ? snapshotError.message : null,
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
  };
}
