import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  RotateCcw,
  SkipForward,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PronunciationButton } from '@/src/components/index.ts';
import { useSpeechPronunciation } from '@/src/hooks/index.ts';
import { UNSUPPORTED_SPEECH_MESSAGE } from '@/src/services/index.ts';
import type {
  SpellingAttemptRecord,
  SpellingCardMode,
  SpellingChallengeMinutes,
  SpellingEvaluationResult,
  SpellingQuestionItem,
  SpellingSessionSource,
  SpellingUiLanguage,
} from '@/src/types/index.ts';
import { getSpellingDifficultyLabel } from '../services/spelling.service.ts';

export interface SpellingSessionRunnerProps {
  questions: readonly SpellingQuestionItem[];
  currentIndex: number;
  sessionRunId: number;
  challengeMinutes: SpellingChallengeMinutes;
  attemptsByQuestionId: Record<string, SpellingAttemptRecord>;
  savedWordIds: ReadonlySet<string>;
  sessionSource: SpellingSessionSource;
  uiLanguage: SpellingUiLanguage;
  onSubmitAnswer: (
    question: SpellingQuestionItem,
    userAnswer: string
  ) => Promise<SpellingEvaluationResult>;
  onSkipQuestion: (question: SpellingQuestionItem) => void;
  onRetryQuestion: (questionId: string) => void;
  onToggleSaveWord: (wordId: string) => Promise<boolean>;
  onNavigate: (index: number) => void;
  onFinishSession: (options?: { timedOut?: boolean }) => void;
  onRestartSession: () => void;
  onExitSession: () => void;
}

const MODE_LABELS: Record<SpellingCardMode, { en: string; bn: string }> = {
  meaning_to_spelling: {
    en: 'Mode A · Bangla Meaning to English Spelling',
    bn: 'মোড A · বাংলা অর্থ থেকে ইংরেজি বানান',
  },
  listen_and_spell: {
    en: 'Mode B · Listen and Spell',
    bn: 'মোড B · শুনুন এবং বানান লিখুন',
  },
  missing_letters: {
    en: 'Mode C · Missing Letters',
    bn: 'মোড C · বাদ পড়া অক্ষর পূরণ',
  },
  word_correction: {
    en: 'Mode D · Word Correction',
    bn: 'মোড D · ভুল বানান সংশোধন',
  },
};

function formatTimer(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function SpellingSessionRunner({
  questions,
  currentIndex,
  sessionRunId,
  challengeMinutes,
  attemptsByQuestionId,
  savedWordIds,
  sessionSource,
  uiLanguage,
  onSubmitAnswer,
  onSkipQuestion,
  onRetryQuestion,
  onToggleSaveWord,
  onNavigate,
  onFinishSession,
  onRestartSession,
  onExitSession,
}: SpellingSessionRunnerProps) {
  const isBn = uiLanguage === 'bn';
  const currentQuestion = questions[currentIndex];
  const existingAttempt = currentQuestion
    ? attemptsByQuestionId[currentQuestion.id]
    : undefined;

  const [inputValue, setInputValue] = useState('');
  const [showAudioMeaningHint, setShowAudioMeaningHint] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(
    challengeMinutes > 0 ? challengeMinutes * 60 : 0
  );
  const inputRef = useRef<HTMLInputElement | null>(null);
  const timedFinishTriggeredRef = useRef(false);

  const {
    isSupported,
    isSpeaking,
    activeWord,
    activeSourceId,
    speechRate,
    voiceResolution,
    errorMessage: speechErrorMessage,
    clearError,
    speakWord,
    stopSpeaking,
    stopIfSourceMatches,
  } = useSpeechPronunciation();

  const onFinishSessionRef = useRef(onFinishSession);
  onFinishSessionRef.current = onFinishSession;
  const stopSpeakingRef = useRef(stopSpeaking);
  stopSpeakingRef.current = stopSpeaking;

  // Reset countdown timer cleanly whenever a new session or restart occurs
  useEffect(() => {
    timedFinishTriggeredRef.current = false;
    if (challengeMinutes > 0) {
      setRemainingSeconds(challengeMinutes * 60);
    } else {
      setRemainingSeconds(0);
    }
  }, [challengeMinutes, sessionRunId]);

  useEffect(() => {
    if (challengeMinutes <= 0) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          if (!timedFinishTriggeredRef.current) {
            timedFinishTriggeredRef.current = true;
            window.setTimeout(() => {
              stopSpeakingRef.current();
              onFinishSessionRef.current({ timedOut: true });
            }, 0);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [challengeMinutes, sessionRunId]);

  useEffect(() => {
    if (!currentQuestion) {
      return;
    }
    setInputValue(existingAttempt?.userAnswer ?? '');
    setShowAudioMeaningHint(false);
    clearError();

    if (!existingAttempt) {
      inputRef.current?.focus();
    }

    const questionSourceId = `spelling-listen-${currentQuestion.id}`;
    if (
      currentQuestion.cardMode === 'listen_and_spell' &&
      !existingAttempt &&
      isSupported
    ) {
      const timer = window.setTimeout(() => {
        speakWord(currentQuestion.headword, questionSourceId);
      }, 150);
      return () => {
        window.clearTimeout(timer);
        stopIfSourceMatches(questionSourceId);
      };
    }

    return () => {
      stopIfSourceMatches(questionSourceId);
    };
  }, [currentQuestion?.id, sessionRunId]);

  if (!currentQuestion) {
    return null;
  }

  const totalCount = questions.length;
  const answeredCount = Object.keys(attemptsByQuestionId).length;
  const isLastQuestion = currentIndex === totalCount - 1;
  const isCurrentSaved = savedWordIds.has(currentQuestion.wordId);
  const currentListenSourceId = `spelling-listen-${currentQuestion.id}`;
  const isPlayingCurrentAudio =
    isSpeaking &&
    (activeSourceId !== null
      ? activeSourceId === currentListenSourceId
      : activeWord !== null &&
        activeWord.trim().toLowerCase() === currentQuestion.headword.trim().toLowerCase());

  const handlePlayListenWord = () => {
    if (!isSupported) {
      return;
    }
    clearError();
    if (isPlayingCurrentAudio) {
      stopSpeaking();
      return;
    }
    speakWord(currentQuestion.headword, `spelling-listen-${currentQuestion.id}`);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || existingAttempt || isSubmitting) {
      return;
    }
    setIsSubmitting(true);
    try {
      await onSubmitAnswer(currentQuestion, inputValue);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNextOrFinish = () => {
    stopSpeaking();
    if (isLastQuestion) {
      onFinishSession({ timedOut: false });
    } else {
      onNavigate(currentIndex + 1);
    }
  };

  const spacedMaskedPattern = currentQuestion.maskedPattern
    ? Array.from(currentQuestion.maskedPattern).join(' ')
    : '';

  const isLowTime = challengeMinutes > 0 && remainingSeconds <= 20;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            stopSpeaking();
            onExitSession();
          }}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111821] dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isBn ? 'সেটআপে ফিরুন' : 'Back to Spelling'}</span>
        </button>

        <div className="flex flex-wrap items-center gap-3">
          {challengeMinutes > 0 ? (
            <div
              role="timer"
              aria-live="polite"
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold tabular-nums ${
                isLowTime
                  ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300'
              }`}
            >
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{formatTimer(remainingSeconds)}</span>
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              onRestartSession();
            }}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111821] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isBn ? 'পুনরায় শুরু' : 'Restart'}</span>
          </button>

          <span className="text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
            {currentIndex + 1} / {totalCount} ({answeredCount}{' '}
            {isBn ? 'সম্পন্ন' : 'answered'})
          </span>
        </div>
      </div>

      {/* Progress Strip */}
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
        role="progressbar"
        aria-valuenow={currentIndex + 1}
        aria-valuemin={1}
        aria-valuemax={totalCount}
        aria-label="Spelling session progress"
      >
        <div
          className="h-full bg-emerald-700 transition-all duration-200 dark:bg-emerald-500"
          style={{ width: `${Math.round(((currentIndex + 1) / totalCount) * 100)}%` }}
        />
      </div>

      {/* Distraction-Free Spelling Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-8 dark:border-slate-800 dark:bg-[#111821]">
        {/* Card Metadata */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span className="font-semibold text-emerald-700 dark:text-emerald-400">
            {isBn
              ? MODE_LABELS[currentQuestion.cardMode].bn
              : MODE_LABELS[currentQuestion.cardMode].en}
          </span>
          <div className="flex flex-wrap items-center gap-2.5">
            {sessionSource === 'wrong_words' ? (
              <span className="font-medium text-amber-700 dark:text-amber-400">
                {isBn ? 'ভুল শব্দ সংশোধন' : 'Wrong Words Revision'}
              </span>
            ) : sessionSource === 'saved_words' ? (
              <span className="font-medium text-emerald-700 dark:text-emerald-400">
                {isBn ? 'সংরক্ষিত শব্দ তালিকা' : 'Personal Word List'}
              </span>
            ) : sessionSource === 'difficult_words' ? (
              <span className="font-medium text-amber-700 dark:text-amber-400">
                {isBn ? 'কঠিন শব্দ অনুশীলন' : 'Difficult Words'}
              </span>
            ) : null}
            <span>{getSpellingDifficultyLabel(currentQuestion.difficulty)}</span>
            {currentQuestion.partOfSpeech ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="capitalize">{currentQuestion.partOfSpeech}</span>
              </>
            ) : null}
            <button
              type="button"
              onClick={() => void onToggleSaveWord(currentQuestion.wordId)}
              aria-pressed={isCurrentSaved}
              title={
                isCurrentSaved
                  ? isBn
                    ? 'ব্যক্তিগত তালিকা থেকে সরান'
                    : 'Remove from Personal Word List'
                  : isBn
                    ? 'ব্যক্তিগত তালিকায় সংরক্ষণ করুন'
                    : 'Save word to Personal Word List'
              }
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                isCurrentSaved
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <Bookmark
                className={`h-3 w-3 ${isCurrentSaved ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span>
                {isCurrentSaved
                  ? isBn
                    ? 'সংরক্ষিত'
                    : 'Saved'
                  : isBn
                    ? 'সংরক্ষণ'
                    : 'Save'}
              </span>
            </button>
          </div>
        </div>

        {/* Mode-Specific Prompt Area */}
        <div className="mt-6 space-y-4">
          {currentQuestion.cardMode === 'meaning_to_spelling' ? (
            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {isBn
                  ? 'নিচের বাংলা অর্থটির সঠিক ইংরেজি বানান লিখুন:'
                  : 'Type the English spelling for this Bangla meaning:'}
              </p>
              <p
                className="font-reading-bn text-2xl font-bold leading-snug text-slate-900 dark:text-slate-100"
                lang="bn"
              >
                {currentQuestion.banglaMeaning}
              </p>
              {currentQuestion.banglaPronunciation ? (
                <p
                  className="font-reading-bn text-xs text-slate-500 dark:text-slate-400"
                  lang="bn"
                >
                  উচ্চারণ সংকেত: {currentQuestion.banglaPronunciation}
                </p>
              ) : null}
            </div>
          ) : null}

          {currentQuestion.cardMode === 'listen_and_spell' ? (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {isBn
                    ? 'উচ্চারণ মনোযোগ দিয়ে শুনুন এবং ইংরেজি শব্দটি লিখুন (জমা দেওয়ার আগে শব্দটি দেখানো হবে না):'
                    : 'Listen to the word pronunciation and spell it (word remains hidden until submission):'}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Voice:{' '}
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {voiceResolution.selectedVoiceName ?? 'Browser Default English'}
                  </span>{' '}
                  · Speed: <span className="tabular-nums">{speechRate.toFixed(2)}x</span>
                </p>
              </div>

              {!isSupported ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200"
                >
                  <VolumeX className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <div>
                    <p>{UNSUPPORTED_SPEECH_MESSAGE.en}</p>
                    <p className="mt-0.5 font-reading-bn" lang="bn">
                      {UNSUPPORTED_SPEECH_MESSAGE.bn}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handlePlayListenWord}
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                  >
                    {isPlayingCurrentAudio ? (
                      <>
                        <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        <span>{isBn ? 'থামান (Stop)' : 'Stop Audio'}</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {isBn ? 'শব্দ শুনুন / পুনরায় বাজান' : 'Play / Replay Word'}
                        </span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowAudioMeaningHint((prev) => !prev)}
                    className="inline-flex min-h-10 items-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    {showAudioMeaningHint
                      ? isBn
                        ? 'বাংলা অর্থ লুকান'
                        : 'Hide Meaning Hint'
                      : isBn
                        ? 'বাংলা অর্থ সংকেত দেখুন'
                        : 'Show Meaning Hint'}
                  </button>
                </div>
              )}

              {speechErrorMessage ? (
                <p
                  role="alert"
                  className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200"
                >
                  {speechErrorMessage}
                </p>
              ) : null}

              {showAudioMeaningHint || !isSupported ? (
                <p
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-reading-bn text-sm text-slate-800 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-200"
                  lang="bn"
                >
                  বাংলা অর্থ: {currentQuestion.banglaMeaning}
                </p>
              ) : null}
            </div>
          ) : null}

          {currentQuestion.cardMode === 'missing_letters' ? (
            <div className="space-y-3">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {isBn
                  ? 'বাদ পড়া অক্ষরগুলো পূরণ করে সম্পূর্ণ ইংরেজি শব্দটি লিখুন:'
                  : 'Fill in the missing letters and type the complete English word:'}
              </p>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-center dark:border-slate-800 dark:bg-slate-900/60">
                <p className="font-mono text-2xl font-bold tracking-[0.18em] text-slate-900 dark:text-slate-100 sm:text-3xl">
                  {spacedMaskedPattern}
                </p>
              </div>
              <p
                className="font-reading-bn text-sm text-slate-700 dark:text-slate-300"
                lang="bn"
              >
                বাংলা অর্থ: {currentQuestion.banglaMeaning}
              </p>
            </div>
          ) : null}

          {currentQuestion.cardMode === 'word_correction' ? (
            <div className="space-y-3">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {isBn
                  ? 'নিচের বানানটিতে একটি ভুল আছে — সঠিক ইংরেজি বানানটি লিখুন:'
                  : 'The word below has a spelling mistake — type the corrected spelling:'}
              </p>
              <div className="rounded-xl border border-rose-200 bg-rose-50/60 px-4 py-3.5 dark:border-rose-900/50 dark:bg-rose-950/20">
                <p className="font-reading-en text-2xl font-bold tracking-wide text-rose-900 dark:text-rose-200">
                  {currentQuestion.misspelledPrompt}
                </p>
              </div>
              <p
                className="font-reading-bn text-sm text-slate-700 dark:text-slate-300"
                lang="bn"
              >
                বাংলা অর্থ: {currentQuestion.banglaMeaning}
              </p>
            </div>
          ) : null}
        </div>

        {/* Answer Input Form */}
        <form onSubmit={(e) => void handleFormSubmit(e)} className="mt-6 space-y-3">
          <label htmlFor={`spelling-answer-${currentQuestion.id}`} className="sr-only">
            Type English spelling
          </label>
          <input
            ref={inputRef}
            id={`spelling-answer-${currentQuestion.id}`}
            type="text"
            value={inputValue}
            disabled={Boolean(existingAttempt)}
            onChange={(e) => setInputValue(e.target.value)}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder={
              isBn ? 'এখানে ইংরেজি বানান লিখুন...' : 'Type the English spelling here...'
            }
            className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 font-reading-en text-lg font-medium text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none disabled:bg-slate-50 disabled:text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:disabled:bg-slate-900/60"
          />

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {!existingAttempt ? (
                <>
                  <button
                    type="submit"
                    disabled={!inputValue.trim() || isSubmitting}
                    className="inline-flex min-h-10 items-center justify-center rounded-lg bg-emerald-700 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                  >
                    {isSubmitting
                      ? isBn
                        ? 'যাচাই হচ্ছে...'
                        : 'Checking...'
                      : isBn
                        ? 'উত্তর জমা দিন'
                        : 'Submit Answer'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onSkipQuestion(currentQuestion)}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isBn ? 'স্কিপ করুন' : 'Skip'}</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onRetryQuestion(currentQuestion.id);
                    setInputValue('');
                    window.setTimeout(() => inputRef.current?.focus(), 20);
                  }}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isBn ? 'আবার লিখুন' : 'Retry Word'}</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => {
                  stopSpeaking();
                  onNavigate(currentIndex - 1);
                }}
                className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>{isBn ? 'পূর্ববর্তী' : 'Previous'}</span>
              </button>

              <button
                type="button"
                onClick={handleNextOrFinish}
                className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <span>
                  {isLastQuestion
                    ? isBn
                      ? 'ফলাফল দেখুন'
                      : 'Finish Session'
                    : isBn
                      ? 'পরবর্তী'
                      : 'Next'}
                </span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </form>

        {/* Post-Submission Structured Learning Feedback */}
        {existingAttempt ? (
          <div
            className={`mt-6 space-y-3 rounded-xl border p-4 sm:p-5 ${
              existingAttempt.isCorrect
                ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/30'
                : existingAttempt.isSkipped
                  ? 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50'
                  : 'border-amber-200 bg-amber-50/70 dark:border-amber-900/60 dark:bg-amber-950/25'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold">
                {existingAttempt.isCorrect ? (
                  <>
                    <CheckCircle2
                      className="h-4 w-4 text-emerald-700 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    <span className="text-emerald-900 dark:text-emerald-200">
                      {isBn ? 'সঠিক বানান হয়েছে!' : 'Correct Spelling!'}
                    </span>
                  </>
                ) : existingAttempt.isSkipped ? (
                  <span className="text-slate-700 dark:text-slate-300">
                    {isBn ? 'শব্দটি স্কিপ করা হয়েছে' : 'Question Skipped'}
                  </span>
                ) : (
                  <>
                    <AlertCircle
                      className="h-4 w-4 text-amber-700 dark:text-amber-400"
                      aria-hidden="true"
                    />
                    <span className="text-amber-900 dark:text-amber-200">
                      {existingAttempt.isNearMiss
                        ? isBn
                          ? 'প্রায় হয়ে গিয়েছিল — অক্ষরটি মিলিয়ে নিন'
                          : 'Close Attempt — Check One Detail'
                        : isBn
                          ? 'চলুন সঠিক বানানটি দেখে নিই'
                          : 'Let’s Review the Spelling'}
                    </span>
                  </>
                )}
              </div>

              <PronunciationButton
                word={currentQuestion.headword}
                sourceId={`spelling-feedback-${currentQuestion.id}`}
              />
            </div>

            <div className="grid gap-3 border-t border-slate-200/70 pt-3 text-xs sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800">
              <div>
                <p className="text-slate-500 dark:text-slate-400">
                  {isBn ? 'আমার উত্তর' : 'My Answer'}
                </p>
                <p className="mt-0.5 font-reading-en text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {existingAttempt.isSkipped
                    ? isBn
                      ? 'স্কিপড'
                      : 'Skipped'
                    : existingAttempt.userAnswer || '—'}
                </p>
              </div>

              <div>
                <p className="text-slate-500 dark:text-slate-400">
                  {isBn ? 'সঠিক বানান' : 'Correct Spelling'}
                </p>
                <p className="mt-0.5 font-reading-en text-sm font-bold text-emerald-800 dark:text-emerald-300">
                  {currentQuestion.headword}
                </p>
              </div>

              <div>
                <p className="text-slate-500 dark:text-slate-400">
                  {isBn ? 'বাংলা অর্থ' : 'Bangla Meaning'}
                </p>
                <p
                  className="mt-0.5 font-reading-bn text-sm font-medium text-slate-900 dark:text-slate-100"
                  lang="bn"
                >
                  {currentQuestion.banglaMeaning}
                </p>
              </div>

              {currentQuestion.banglaPronunciation ? (
                <div>
                  <p className="text-slate-500 dark:text-slate-400">
                    {isBn ? 'বাংলা উচ্চারণ' : 'Bangla Pronunciation'}
                  </p>
                  <p
                    className="mt-0.5 font-reading-bn text-sm font-medium text-slate-800 dark:text-slate-200"
                    lang="bn"
                  >
                    {currentQuestion.banglaPronunciation}
                  </p>
                </div>
              ) : null}
            </div>

            <div className="space-y-1 border-t border-slate-200/70 pt-3 text-xs dark:border-slate-800">
              <p
                className="font-reading-bn text-sm leading-relaxed text-slate-800 dark:text-slate-200"
                lang="bn"
              >
                {currentQuestion.explanationBangla}
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                {isBn ? existingAttempt.feedbackDetailBn : existingAttempt.feedbackDetailEn}
              </p>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
