import { ArrowLeft, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { PronunciationButton } from '@/src/components/index.ts';
import type { SentenceExercise, SentenceUiLanguage } from '@/src/types/index.ts';
import type { SentenceSessionAttempt } from '../hooks/useSentenceWorkspace.ts';

interface SentenceSessionSummaryProps {
  uiLanguage: SentenceUiLanguage;
  sessionLabel: string;
  exercises: readonly SentenceExercise[];
  attemptsBySentenceId: Record<string, SentenceSessionAttempt>;
  onRetryMistakes: (missedIds: readonly string[]) => void;
  onBackToSetup: () => void;
}

export function SentenceSessionSummary({
  uiLanguage,
  sessionLabel,
  exercises,
  attemptsBySentenceId,
  onRetryMistakes,
  onBackToSetup,
}: SentenceSessionSummaryProps) {
  const isBn = uiLanguage === 'bn';
  const attempts = Object.values(attemptsBySentenceId);
  const attemptedCount = attempts.length;
  const correctCount = attempts.filter((a) => a.evaluation.isCorrect).length;
  const missedIds = attempts
    .filter((a) => !a.evaluation.isCorrect)
    .map((a) => a.exercise.id);
  const accuracy =
    attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 100) : 0;

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              {sessionLabel}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
              {isBn ? 'অনুশীলন সেশন সম্পন্ন হয়েছে' : 'Sentence Practice Summary'}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 tabular-nums">
              {isBn
                ? `${exercises.length}টির মধ্যে ${attemptedCount}টি উত্তর দেওয়া হয়েছে · ${correctCount}টি সঠিক (${accuracy}%)`
                : `${attemptedCount} of ${exercises.length} attempted · ${correctCount} correct (${accuracy}%)`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {missedIds.length > 0 ? (
              <button
                type="button"
                onClick={() => onRetryMistakes(missedIds)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isBn
                    ? `ভুলগুলো আবার অনুশীলন (${missedIds.length})`
                    : `Retry Missed (${missedIds.length})`}
                </span>
              </button>
            ) : null}
            <button
              type="button"
              onClick={onBackToSetup}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isBn ? 'অনুশীলন হোমে ফিরুন' : 'Back to Practice Setup'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Per-Sentence Review List */}
      <section className="space-y-3">
        {exercises.map((ex, idx) => {
          const item = attemptsBySentenceId[ex.id];
          return (
            <div
              key={ex.id}
              className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="tabular-nums font-semibold">#{idx + 1}</span>
                    <span aria-hidden="true">·</span>
                    <span>{ex.grammarTopic}</span>
                    {item ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            item.evaluation.isCorrect
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-rose-700 dark:text-rose-400'
                          }`}
                        >
                          {item.evaluation.isCorrect ? (
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {item.evaluation.isCorrect
                            ? isBn
                              ? 'সঠিক'
                              : 'Correct'
                            : isBn
                              ? 'ভুল / বাদ'
                              : 'Needs Review'}
                        </span>
                      </>
                    ) : (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{isBn ? 'উত্তর দেওয়া হয়নি' : 'Not answered'}</span>
                      </>
                    )}
                  </div>
                  <p className="font-reading-bn text-base font-semibold text-slate-900 dark:text-slate-100">
                    {ex.bangla}
                  </p>
                  {item && item.userAnswer.trim() ? (
                    <p className="font-reading-en text-xs text-slate-600 dark:text-slate-300">
                      <span className="font-semibold">
                        {isBn ? 'আপনার উত্তর: ' : 'Your answer: '}
                      </span>
                      {item.userAnswer}
                    </p>
                  ) : null}
                  <p className="font-reading-en text-sm font-medium text-emerald-800 dark:text-emerald-300">
                    <span className="font-semibold">
                      {isBn ? 'সঠিক উত্তর: ' : 'Best English: '}
                    </span>
                    {ex.english}
                  </p>
                </div>
                <PronunciationButton word={ex.english} compact />
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
