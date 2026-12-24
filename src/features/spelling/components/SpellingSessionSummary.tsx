import { ArrowLeft, Bookmark, CheckCircle2, Clock, RotateCcw } from 'lucide-react';
import { PronunciationButton } from '@/src/components/index.ts';
import type {
  SpellingAttemptRecord,
  SpellingQuestionItem,
  SpellingSessionResultMeta,
  SpellingUiLanguage,
} from '@/src/types/index.ts';

export interface SpellingSessionSummaryProps {
  questions: readonly SpellingQuestionItem[];
  attemptsByQuestionId: Record<string, SpellingAttemptRecord>;
  sessionMeta: SpellingSessionResultMeta;
  savedWordIds: ReadonlySet<string>;
  uiLanguage: SpellingUiLanguage;
  onToggleSaveWord: (wordId: string) => Promise<boolean>;
  onRetryMissedWords: () => void;
  onRestartSession: () => void;
  onBackToSetup: () => void;
}

function formatDuration(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

export function SpellingSessionSummary({
  questions,
  attemptsByQuestionId,
  sessionMeta,
  savedWordIds,
  uiLanguage,
  onToggleSaveWord,
  onRetryMissedWords,
  onRestartSession,
  onBackToSetup,
}: SpellingSessionSummaryProps) {
  const isBn = uiLanguage === 'bn';
  const totalQuestions = questions.length;
  const attemptList = questions.map((q) => attemptsByQuestionId[q.id]);

  const correctAnswers = attemptList.filter((a) => a?.isCorrect).length;
  const incorrectAnswers = attemptList.filter(
    (a) => a && !a.isCorrect && !a.isSkipped
  ).length;
  const skippedCount = totalQuestions - correctAnswers - incorrectAnswers;
  const answeredCount = correctAnswers + incorrectAnswers;
  const accuracyPercent =
    answeredCount > 0 ? Math.round((correctAnswers / answeredCount) * 100) : 0;

  const wordsToRevise = questions.filter((q) => {
    const attempt = attemptsByQuestionId[q.id];
    return !attempt || !attempt.isCorrect;
  });

  const isTimedChallenge = sessionMeta.challengeMinutes > 0;
  const challengeScore = correctAnswers * 10;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex items-start gap-3 border-b border-slate-100 pb-5 dark:border-slate-800">
          {isTimedChallenge ? (
            <Clock
              className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700 dark:text-emerald-400"
              aria-hidden="true"
            />
          ) : (
            <CheckCircle2
              className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700 dark:text-emerald-400"
              aria-hidden="true"
            />
          )}
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
              {isTimedChallenge
                ? sessionMeta.timedOut
                  ? isBn
                    ? `${sessionMeta.challengeMinutes} মিনিটের চ্যালেঞ্জের সময় শেষ!`
                    : `${sessionMeta.challengeMinutes}-Minute Challenge Time Up!`
                  : isBn
                    ? `${sessionMeta.challengeMinutes} মিনিটের চ্যালেঞ্জ সম্পন্ন!`
                    : `${sessionMeta.challengeMinutes}-Minute Spelling Challenge Complete`
                : isBn
                  ? 'বানান অনুশীলন সম্পন্ন হয়েছে'
                  : 'Spelling Session Complete'}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {isTimedChallenge
                ? isBn
                  ? `ব্যয়িত সময়: ${formatDuration(sessionMeta.elapsedSeconds)} · চ্যালেঞ্জ স্কোর: ${challengeScore} পয়েন্ট`
                  : `Time used: ${formatDuration(sessionMeta.elapsedSeconds)} · Challenge Score: ${challengeScore} pts`
                : isBn
                  ? 'আপনার সেশনের ফলাফল ও সংশোধনের জন্য শব্দগুলো নিচে সংরক্ষিত হয়েছে।'
                  : 'Your answers, accuracy, and any words needing revision have been saved to your local database.'}
            </p>
          </div>
        </div>

        {/* Summary KPI Grid */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {isTimedChallenge
                ? isBn
                  ? 'চ্যালেঞ্জ স্কোর'
                  : 'Challenge Score'
                : isBn
                  ? 'মোট প্রশ্ন'
                  : 'Total Questions'}
            </p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {isTimedChallenge ? challengeScore : totalQuestions}
            </p>
            {isTimedChallenge ? (
              <p className="mt-0.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                {answeredCount}/{totalQuestions} {isBn ? 'উত্তরিত' : 'answered'}
              </p>
            ) : null}
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/25">
            <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
              {isBn ? 'সঠিক উত্তর' : 'Correct Answers'}
            </p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-emerald-900 dark:text-emerald-200">
              {correctAnswers}
            </p>
          </div>

          <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4 dark:border-rose-900/50 dark:bg-rose-950/25">
            <p className="text-xs font-medium text-rose-800 dark:text-rose-300">
              {isBn ? 'ভুল উত্তর' : 'Incorrect Answers'}
            </p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-rose-900 dark:text-rose-200">
              {incorrectAnswers}
              {skippedCount > 0 ? (
                <span className="ml-1.5 text-xs font-normal text-slate-500 dark:text-slate-400">
                  (+{skippedCount} skipped)
                </span>
              ) : null}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {isBn ? 'নির্ভুলতার হার' : 'Accuracy Percentage'}
            </p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {accuracyPercent}%
            </p>
          </div>
        </div>

        {/* Words to Revise */}
        <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            {isBn
              ? `পুনরাবৃত্তির শব্দসমূহ (${wordsToRevise.length})`
              : `Words to Revise (${wordsToRevise.length})`}
          </h3>

          {wordsToRevise.length === 0 ? (
            <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-400">
              {isBn
                ? 'অসাধারণ! এই সেশনের প্রতিটি শব্দ সঠিকভাবে লিখেছেন।'
                : 'Every word in this session was spelled accurately — nothing needs revision.'}
            </p>
          ) : (
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {wordsToRevise.map((word) => {
                const attempt = attemptsByQuestionId[word.id];
                const isSaved = savedWordIds.has(word.wordId);
                return (
                  <div
                    key={word.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-900/40"
                  >
                    <div className="min-w-0">
                      <p className="font-reading-en text-sm font-bold text-slate-900 dark:text-slate-100">
                        {word.headword}
                      </p>
                      <p
                        className="mt-0.5 font-reading-bn text-xs text-slate-700 dark:text-slate-300"
                        lang="bn"
                      >
                        {word.banglaMeaning}
                      </p>
                      {word.banglaPronunciation ? (
                        <p
                          className="mt-0.5 font-reading-bn text-[11px] text-slate-500 dark:text-slate-400"
                          lang="bn"
                        >
                          উচ্চারণ: {word.banglaPronunciation}
                        </p>
                      ) : null}
                      {attempt?.userAnswer ? (
                        <p className="mt-1 text-xs text-rose-700 dark:text-rose-400">
                          Your answer: <span className="line-through">{attempt.userAnswer}</span>
                        </p>
                      ) : (
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Skipped / Not attempted
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => void onToggleSaveWord(word.wordId)}
                        aria-label={isSaved ? 'Remove from personal list' : 'Save word'}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                          isSaved
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400'
                            : 'border-slate-200 bg-white text-slate-400 hover:text-slate-700 dark:border-slate-700 dark:bg-slate-900'
                        }`}
                      >
                        <Bookmark
                          className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                      <PronunciationButton
                        compact
                        word={word.headword}
                        sourceId={`summary-revise-${word.id}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
          {wordsToRevise.length > 0 ? (
            <button
              type="button"
              onClick={onRetryMissedWords}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isBn
                  ? `ভুল ${wordsToRevise.length}টি শব্দ আবার অনুশীলন করুন`
                  : `Practice ${wordsToRevise.length} Missed Words`}
              </span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={onRestartSession}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isBn ? 'একই সেশন পুনরায় করুন' : 'Retry Full Session'}</span>
          </button>

          <button
            type="button"
            onClick={onBackToSetup}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isBn ? 'নতুন সেশন তৈরি করুন' : 'New Practice Setup'}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
