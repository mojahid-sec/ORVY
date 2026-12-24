import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LISTENING_PRACTICE_MODE_META } from '@/src/data/listening/registry.ts';
import { useSpeechPronunciation } from '@/src/hooks/index.ts';
import type {
  ListeningExercise,
  ListeningProgressRecord,
  ListeningQuestion,
  ListeningQuestionType,
} from '@/src/types/index.ts';
import { compareListeningTranscription } from '../services/listening.service.ts';

export interface ListeningQuestionsSectionProps {
  exercise: ListeningExercise;
  progress: ListeningProgressRecord | null;
  onSubmitAnswer: (
    exercise: ListeningExercise,
    question: ListeningQuestion,
    userAnswer: string
  ) => Promise<unknown>;
  onResetAttempts: () => Promise<void>;
}

const QUESTION_TYPE_LABELS: Record<ListeningQuestionType, string> = {
  multiple_choice: 'Multiple Choice',
  true_false: 'True or False',
  fill_blank: 'Fill in the Blank',
  short_answer: 'Short Answer',
  sentence_transcription: 'Listen & Type (Dictation)',
  meaning_identification: 'Meaning Identification',
};

export function ListeningQuestionsSection({
  exercise,
  progress,
  onSubmitAnswer,
  onResetAttempts,
}: ListeningQuestionsSectionProps) {
  const [draftAnswers, setDraftAnswers] = useState<Record<string, string>>({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [isResetting, setIsResetting] = useState(false);

  const {
    isSupported,
    isSpeaking,
    activeSourceId,
    speechRate,
    speakSequence,
    stopSpeaking,
  } = useSpeechPronunciation();

  useEffect(() => {
    setDraftAnswers({});
  }, [exercise.id]);

  const attempts = progress?.questionAttempts ?? {};
  const attemptedCount = Object.keys(attempts).length;
  const correctCount = Object.values(attempts).filter((item) => item.isCorrect).length;

  const handleSetDraft = (questionId: string, value: string) => {
    setDraftAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const handleCheckAnswer = async (question: ListeningQuestion, explicitAnswer?: string) => {
    const answerToSubmit = (explicitAnswer ?? draftAnswers[question.id] ?? '').trim();
    if (!answerToSubmit) {
      return;
    }

    setSubmittingId(question.id);
    try {
      await onSubmitAnswer(exercise, question, answerToSubmit);
    } finally {
      setSubmittingId(null);
    }
  };

  const handleResetAll = async () => {
    setIsResetting(true);
    try {
      await onResetAttempts();
      setDraftAnswers({});
    } finally {
      setIsResetting(false);
    }
  };

  const handlePlayQuestionAudio = (question: ListeningQuestion) => {
    if (!question.audioText || !isSupported) {
      return;
    }
    const qSourceId = `listening-q-${exercise.id}-${question.id}`;
    if (isSpeaking && activeSourceId === qSourceId) {
      stopSpeaking();
      return;
    }
    speakSequence([question.audioText], {
      sourceId: qSourceId,
      rate: Math.min(speechRate, exercise.recommendedRate || speechRate),
    });
  };

  return (
    <section
      aria-label="Listening comprehension and practice checks"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111821]"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Listening Practice Checks</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {attemptedCount} of {exercise.questions.length} attempted
            </span>
            {attemptedCount > 0 ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium tabular-nums text-emerald-700 dark:text-emerald-400">
                  {correctCount} correct
                </span>
              </>
            ) : null}
          </div>
          <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            Answer What You Hear
          </h2>
          <p
            className="mt-0.5 font-reading-bn text-xs text-slate-600 dark:text-slate-400"
            lang="bn"
          >
            প্রশ্নগুলো সমাধান না করা পর্যন্ত উত্তর ও ট্রান্সক্রিপ্ট লুকানো থাকবে। জমা দেওয়ার পর সঠিক বাক্য ও সহজ বাংলা ব্যাখ্যা দেখতে পাবেন।
          </p>
        </div>

        {attemptedCount > 0 ? (
          <button
            type="button"
            onClick={() => void handleResetAll()}
            disabled={isResetting}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isResetting ? 'Resetting...' : 'Retry Exercise'}</span>
          </button>
        ) : null}
      </div>

      <div className="mt-6 space-y-6">
        {exercise.questions.map((question, idx) => {
          const attempt = attempts[question.id];
          const currentValue = draftAnswers[question.id] ?? attempt?.userAnswer ?? '';
          const modeLabel = LISTENING_PRACTICE_MODE_META[question.practiceMode].label;
          const isOptionQuestion =
            question.type === 'multiple_choice' ||
            question.type === 'true_false' ||
            question.type === 'meaning_identification';
          const isTranscription = question.type === 'sentence_transcription';

          const qSourceId = `listening-q-${exercise.id}-${question.id}`;
          const isThisQuestionPlaying = isSpeaking && activeSourceId === qSourceId;

          const transcriptionDiff =
            isTranscription && attempt
              ? compareListeningTranscription(
                  question.correctAnswer,
                  attempt.userAnswer,
                  question.acceptableAnswers
                )
              : null;

          return (
            <article
              key={question.id}
              className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900/40"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold tabular-nums text-slate-700 dark:text-slate-300">
                  Question {idx + 1} · {modeLabel} · {QUESTION_TYPE_LABELS[question.type]}
                </span>

                {attempt ? (
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      attempt.isCorrect
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {attempt.isCorrect ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Correct</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Incorrect</span>
                      </>
                    )}
                  </span>
                ) : null}
              </div>

              <div className="mt-2.5 flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h3 className="font-reading-en text-base font-semibold text-slate-900 dark:text-slate-100">
                    {question.prompt}
                  </h3>
                  {question.promptBangla ? (
                    <p
                      className="mt-1 font-reading-bn text-xs text-slate-600 dark:text-slate-400"
                      lang="bn"
                    >
                      {question.promptBangla}
                    </p>
                  ) : null}
                </div>

                {question.audioText ? (
                  isSupported ? (
                    <button
                      type="button"
                      onClick={() => handlePlayQuestionAudio(question)}
                      aria-pressed={isThisQuestionPlaying}
                      className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        isThisQuestionPlaying
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-200'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                      }`}
                    >
                      {isThisQuestionPlaying ? (
                        <>
                          <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                          <span>Stop Clip</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Play Question Audio</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                      <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Audio unavailable</span>
                    </span>
                  )
                ) : null}
              </div>

              {/* Option Questions */}
              {isOptionQuestion && question.options ? (
                <div className="mt-4 space-y-2">
                  {question.options.map((option) => {
                    const isSelected = currentValue === option;
                    const isAttemptedThisOption = attempt?.userAnswer === option;
                    const isCorrectOption =
                      attempt !== undefined && option === question.correctAnswer;

                    let optionStyle =
                      'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800';

                    if (attempt) {
                      if (isCorrectOption) {
                        optionStyle =
                          'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-100';
                      } else if (isAttemptedThisOption && !attempt.isCorrect) {
                        optionStyle =
                          'border-rose-400 bg-rose-50 text-rose-950 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-100';
                      }
                    } else if (isSelected) {
                      optionStyle =
                        'border-emerald-600 bg-emerald-50/70 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-100';
                    }

                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={submittingId === question.id}
                        onClick={() => {
                          handleSetDraft(question.id, option);
                          void handleCheckAnswer(question, option);
                        }}
                        className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left font-reading-en text-sm transition-colors ${optionStyle}`}
                      >
                        <span>{option}</span>
                        {attempt && isCorrectOption ? (
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                            aria-hidden="true"
                          />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ) : (
                /* Fill Blank, Short Answer, & Sentence Transcription (Listen & Type) */
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleCheckAnswer(question);
                  }}
                  className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center"
                >
                  <label htmlFor={`lq-input-${question.id}`} className="sr-only">
                    Your answer for listening question {idx + 1}
                  </label>
                  <input
                    id={`lq-input-${question.id}`}
                    type="text"
                    value={currentValue}
                    onChange={(e) => handleSetDraft(question.id, e.target.value)}
                    placeholder={
                      isTranscription
                        ? 'Type the exact sentence you heard (include basic punctuation)...'
                        : question.type === 'fill_blank'
                          ? 'Type the missing English word...'
                          : 'Write a short English answer...'
                    }
                    className="h-10 flex-1 rounded-lg border border-slate-200 bg-white px-3 font-reading-en text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
                  />
                  <button
                    type="submit"
                    disabled={submittingId === question.id || !currentValue.trim()}
                    className="inline-flex h-10 items-center justify-center rounded-lg bg-emerald-700 px-4 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500 whitespace-nowrap shrink-0"
                  >
                    {submittingId === question.id ? 'Checking...' : 'Check Answer'}
                  </button>
                </form>
              )}

              {/* Post-Attempt Feedback + Dictation Word Diff + Bangla Explanation */}
              {attempt ? (
                <div
                  className={`mt-4 space-y-2.5 rounded-lg border p-3.5 text-sm ${
                    attempt.isCorrect
                      ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/30'
                      : 'border-rose-200 bg-rose-50/70 dark:border-rose-900/60 dark:bg-rose-950/30'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    {attempt.isCorrect ? (
                      <span className="text-emerald-800 dark:text-emerald-300">
                        Correct Answer
                      </span>
                    ) : (
                      <span className="text-rose-800 dark:text-rose-300">
                        {isTranscription ? 'Correct Sentence: ' : 'Expected Answer: '}
                        <span className="font-reading-en underline decoration-rose-400/60 underline-offset-2">
                          {question.correctAnswer}
                        </span>
                      </span>
                    )}
                  </div>

                  {transcriptionDiff && transcriptionDiff.punctuationOnlyDiff ? (
                    <p className="text-xs font-medium text-amber-800 dark:text-amber-300">
                      Word spelling matched! Check ending punctuation or commas (যেমন `.` বা `?`).
                    </p>
                  ) : null}

                  {transcriptionDiff && !attempt.isCorrect ? (
                    <div className="flex flex-wrap gap-1.5 pt-0.5 text-xs">
                      {transcriptionDiff.wordComparisons.map((item, wordIdx) => (
                        <span
                          key={wordIdx}
                          className={`rounded border px-2 py-0.5 font-reading-en ${
                            item.matched
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                              : 'border-rose-300 bg-white text-rose-900 dark:border-rose-800 dark:bg-slate-900 dark:text-rose-200'
                          }`}
                        >
                          {item.matched ? (
                            item.expected
                          ) : (
                            <>
                              <span className="line-through opacity-70">
                                {item.actual ?? '(missing)'}
                              </span>{' '}
                              <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                                → {item.expected ?? '(extra)'}
                              </span>
                            </>
                          )}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  <p
                    className="font-reading-bn text-sm leading-relaxed text-slate-800 dark:text-slate-200"
                    lang="bn"
                  >
                    {question.explanationBangla}
                  </p>
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}
