import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import { useLiveQuery } from '@/src/hooks/index.ts';
import type {
  ListeningExercise,
  ListeningQuestion,
  ListeningVocabularyItem,
  ListeningVocabularyLookupResult,
} from '@/src/types/index.ts';
import {
  getListeningExerciseDetail,
  lookupListeningVocabularyWord,
  markListeningStarted,
  recordListeningAudioPlay,
  resetListeningExerciseAttempts,
  submitListeningAnswer,
  toggleListeningCompleted,
  toggleListeningDifficult,
} from '../services/listening.service.ts';

export function useListeningPractice(exerciseId: string | null) {
  const [selectedVocabWord, setSelectedVocabWord] = useState<string | null>(null);
  const [vocabLookup, setVocabLookup] = useState<ListeningVocabularyLookupResult | null>(null);
  const [isLookingUpWord, setIsLookingUpWord] = useState(false);

  const detailQuery = useLiveQuery(
    () =>
      exerciseId
        ? getListeningExerciseDetail(exerciseId, DEFAULT_LOCAL_USER_ID)
        : Promise.resolve(null),
    [exerciseId]
  );

  useEffect(() => {
    if (!exerciseId) {
      setSelectedVocabWord(null);
      setVocabLookup(null);
      return;
    }

    void markListeningStarted(exerciseId, DEFAULT_LOCAL_USER_ID);
  }, [exerciseId]);

  const handleLookupWord = useCallback(
    async (word: string, vocabItem?: ListeningVocabularyItem) => {
      setSelectedVocabWord(word);
      setIsLookingUpWord(true);
      try {
        const result = await lookupListeningVocabularyWord(word, vocabItem);
        setVocabLookup(result);
      } finally {
        setIsLookingUpWord(false);
      }
    },
    []
  );

  const closeWordLookup = useCallback(() => {
    setSelectedVocabWord(null);
    setVocabLookup(null);
  }, []);

  const handleRecordAudioPlay = useCallback(
    async (isReplayAction: boolean = false) => {
      if (!exerciseId) {
        return;
      }
      await recordListeningAudioPlay(exerciseId, isReplayAction, DEFAULT_LOCAL_USER_ID);
    },
    [exerciseId]
  );

  const handleToggleDifficult = useCallback(async () => {
    if (!exerciseId) {
      return;
    }
    await toggleListeningDifficult(exerciseId, DEFAULT_LOCAL_USER_ID);
  }, [exerciseId]);

  const handleToggleCompleted = useCallback(async () => {
    if (!exerciseId) {
      return;
    }
    await toggleListeningCompleted(exerciseId, DEFAULT_LOCAL_USER_ID);
  }, [exerciseId]);

  const handleSubmitAnswer = useCallback(
    async (
      exercise: ListeningExercise,
      question: ListeningQuestion,
      userAnswer: string
    ) => {
      return submitListeningAnswer(exercise, question, userAnswer, DEFAULT_LOCAL_USER_ID);
    },
    []
  );

  const handleResetAttempts = useCallback(async () => {
    if (!exerciseId) {
      return;
    }
    await resetListeningExerciseAttempts(exerciseId, DEFAULT_LOCAL_USER_ID);
  }, [exerciseId]);

  return {
    exercise: detailQuery.data?.exercise ?? null,
    progress: detailQuery.data?.progress ?? null,
    isLoadingDetail: exerciseId !== null && detailQuery.isLoading,
    selectedVocabWord,
    vocabLookup,
    isLookingUpWord,
    handleLookupWord,
    closeWordLookup,
    handleRecordAudioPlay,
    handleToggleDifficult,
    handleToggleCompleted,
    handleSubmitAnswer,
    handleResetAttempts,
  };
}
