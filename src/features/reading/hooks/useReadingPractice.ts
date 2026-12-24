import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import { useLiveQuery } from '@/src/hooks/index.ts';
import type {
  ReadingQuestion,
  ReadingVocabularyItem,
  ReadingVocabularyLookupResult,
} from '@/src/types/index.ts';
import {
  getReadingPassageDetail,
  lookupReadingVocabularyWord,
  markPassageStarted,
  resetPassageComprehension,
  saveReadingWritingEntry,
  submitComprehensionAnswer,
  togglePassageBookmark,
  togglePassageCompleted,
  updatePassageReadingPosition,
} from '../services/reading.service.ts';

export function useReadingPractice(passageId: string | null) {
  const [selectedVocabWord, setSelectedVocabWord] = useState<string | null>(null);
  const [vocabLookup, setVocabLookup] = useState<ReadingVocabularyLookupResult | null>(null);
  const [isLookingUpWord, setIsLookingUpWord] = useState(false);

  const detailQuery = useLiveQuery(
    () =>
      passageId
        ? getReadingPassageDetail(passageId, DEFAULT_LOCAL_USER_ID)
        : Promise.resolve(null),
    [passageId]
  );

  useEffect(() => {
    if (!passageId) {
      setSelectedVocabWord(null);
      setVocabLookup(null);
      return;
    }

    void markPassageStarted(passageId, DEFAULT_LOCAL_USER_ID);
  }, [passageId]);

  const handleLookupWord = useCallback(
    async (word: string, passageItem?: ReadingVocabularyItem) => {
      setSelectedVocabWord(word);
      setIsLookingUpWord(true);
      try {
        const result = await lookupReadingVocabularyWord(word, passageItem);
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

  const handleUpdatePosition = useCallback(
    async (paragraphIndex: number, scrollPercent: number) => {
      if (!passageId) {
        return;
      }
      await updatePassageReadingPosition(
        passageId,
        paragraphIndex,
        scrollPercent,
        DEFAULT_LOCAL_USER_ID
      );
    },
    [passageId]
  );

  const handleToggleBookmark = useCallback(async () => {
    if (!passageId) {
      return;
    }
    await togglePassageBookmark(passageId, DEFAULT_LOCAL_USER_ID);
  }, [passageId]);

  const handleToggleCompleted = useCallback(async () => {
    if (!passageId) {
      return;
    }
    await togglePassageCompleted(passageId, DEFAULT_LOCAL_USER_ID);
  }, [passageId]);

  const handleSubmitAnswer = useCallback(
    async (question: ReadingQuestion, userAnswer: string) => {
      if (!passageId) {
        return null;
      }
      return submitComprehensionAnswer(
        passageId,
        question,
        userAnswer,
        DEFAULT_LOCAL_USER_ID
      );
    },
    [passageId]
  );

  const handleResetComprehension = useCallback(async () => {
    if (!passageId) {
      return;
    }
    await resetPassageComprehension(passageId, DEFAULT_LOCAL_USER_ID);
  }, [passageId]);

  const handleSaveWriting = useCallback(
    async (responseText: string) => {
      if (!passageId) {
        return null;
      }
      return saveReadingWritingEntry(passageId, responseText, DEFAULT_LOCAL_USER_ID);
    },
    [passageId]
  );

  return {
    passage: detailQuery.data?.passage ?? null,
    progress: detailQuery.data?.progress ?? null,
    writingEntry: detailQuery.data?.writingEntry ?? null,
    isLoadingDetail: passageId !== null && detailQuery.isLoading,
    selectedVocabWord,
    vocabLookup,
    isLookingUpWord,
    handleLookupWord,
    closeWordLookup,
    handleUpdatePosition,
    handleToggleBookmark,
    handleToggleCompleted,
    handleSubmitAnswer,
    handleResetComprehension,
    handleSaveWriting,
  };
}
