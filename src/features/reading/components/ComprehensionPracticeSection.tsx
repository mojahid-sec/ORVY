import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, RotateCcw } from 'lucide-react';
import type {
  ReadingProgressRecord,
  ReadingQuestion,
  ReadingQuestionType,
} from '@/src/types/index.ts';

export interface ComprehensionPracticeSectionProps {
  passageId: string;
  questions: readonly ReadingQuestion[];
  progress: ReadingProgressRecord | null;
  onSubmitAnswer: (question: ReadingQuestion, userAnswer: string) => Promise<unknown>;
  onResetComprehension: () => Promise<void>;
}

const QUESTION_TYPE_LABELS: Record<ReadingQuestionType, string> = {
  mcq: 'Multiple Choice',
  true_false: 'True or False',
  fill_blank: 'Fill in the Blank',
  short_answer: 'Short Answer',
  find_meaning: 'Find the Meaning',
  sentence_understanding: 'Sentence Understanding',
};

export function ComprehensionPracticeSection({
  passageId,
  questions,
  progress,
  onSubmitAnswer,
  onResetComprehension,
}: ComprehensionPracticeSectionProps) {
  const [draftAnswers, setDraftAnswers] = useState<Record<string, string>>({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [isResetting, setIsResetting] = useState(false);

  useEffect(() => {
    setDraftAnswers({});
  }, [passageId]);

  const attempts = progress?.questionAttempts ?? {};
  const attemptedCount = Object.keys(attempts).length;
  const correctCount = Object.values(attempts).filter((item) => item.isCorrect).length;

  const handleSetDraft = (questionId: string, value: string) => {
    setDraftAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const handleCheckAnswer = async (question: ReadingQuestion, explicitAnswer?: string) => {
    const answerToSubmit = (explicitAnswer ?? draftAnswers[question.id] ?? '').trim();
    if (!answerToSubmit) {
      return;
    }

    setSubmittingId(question.id);
    try {
      await onSubmitAnswer(question, answerToSubmit);
    } finally {
      setSubmittingId(null);
    }
  };

  const handleResetAll = async () => {
    setIsResetting(true);
    try {
      await onResetComprehension();
      setDraftAnswers({});
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <section
      aria-label="Reading comprehension practice"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7 dark:border-slate-800 dark:bg-[#111821]"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Comprehension Practice</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {attemptedCount} of {questions.length} attempted
            </span>
            {attemptedCount > 0 ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums font-medium text-emerald-700 dark:text-emerald-400">
                  {correctCount} correct
                </span>
              </>
            ) : null}
          </div>
          <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            Check Your Understanding
          </h2>
          <p className="mt-0.5 font-reading-bn text-xs text-slate-600 dark:text-slate-400" lang="bn">
            আগে নিজে উত্তর চেষ্টা করুন—উত্তর জমা দেয়ার পর সঠিক তথ্য ও সহজ বাংলা ব্যাখ্যা দেখতে পাবেন।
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
            <span>{isResetting ? 'Resetting...' : 'Try Questions Again'}</span>
          </button>
        ) : null}
      </div>

      <div className="mt-6 space-y-6">
        {questions.map((question, idx) => {
          const attempt = attempts[question.id];
          const currentValue = draftAnswers[question.id] ?? attempt?.userAnswer ?? '';
          const isOptionQuestion =
            question.type === 'mcq' ||
            question.type === 'true_false' ||
            question.type === 'find_meaning' ||
            question.type === 'sentence_understanding';

          return (
            <article
              key={question.id}
              className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900/40"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold tabular-nums text-slate-700 dark:text-slate-300">
                  Question {idx + 1} · {QUESTION_TYPE_LABELS[question.type]}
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

              <h3 className="mt-2 font-reading-en text-base font-semibold text-slate-900 dark:text-slate-100">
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

              {/* Option-based Questions */}
              {isOptionQuestion && question.options ? (
                <div className="mt-4 space-y-2">
                  {question.options.map((option) => {
                    const isSelected = currentValue === option;
                    const isAttemptedThisOption = attempt?.userAnswer === option;
                    const isCorrectOption = attempt !== undefined && option === question.correctAnswer;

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
                /* Fill-in-the-blank & Short Answer Input */
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleCheckAnswer(question);
                  }}
                  className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center"
                >
                  <label htmlFor={`q-input-${question.id}`} className="sr-only">
                    Your answer for question {idx + 1}
                  </label>
                  <input
                    id={`q-input-${question.id}`}
                    type="text"
                    value={currentValue}
                    onChange={(e) => handleSetDraft(question.id, e.target.value)}
                    placeholder={
                      question.type === 'fill_blank'
                        ? 'Type the missing word...'
                        : 'Write a short answer in English...'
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

              {/* Post-Attempt Feedback & Bangla Explanation ONLY after attempt */}
              {attempt ? (
                <div
                  className={`mt-4 rounded-lg border p-3.5 text-sm ${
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
                        Expected Answer: {question.correctAnswer}
                      </span>
                    )}
                  </div>
                  <p
                    className="mt-1.5 font-reading-bn text-sm leading-relaxed text-slate-800 dark:text-slate-200"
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
