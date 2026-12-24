import { PlayCircle, RotateCcw } from 'lucide-react';
import { GRAMMAR_LESSON_MAP } from '@/src/data/grammar/index.ts';
import type { GrammarQuestion, GrammarUiLanguage } from '@/src/types/index.ts';
import type { GrammarSessionAttemptState } from '../hooks/useGrammarWorkspace.ts';

export interface GrammarSessionSummaryProps {
  uiLanguage: GrammarUiLanguage;
  sessionLabel: string;
  questions: GrammarQuestion[];
  attemptsByQuestionId: Record<string, GrammarSessionAttemptState>;
  onRetryMistakes: (questionIds: readonly string[]) => void;
  onPracticeWeakTopic: (lessonId: string) => void;
  onOpenLesson: (lessonId: string) => void;
  onBackToSetup: () => void;
}

export function GrammarSessionSummary({
  uiLanguage,
  sessionLabel,
  questions,
  attemptsByQuestionId,
  onRetryMistakes,
  onPracticeWeakTopic,
  onOpenLesson,
  onBackToSetup,
}: GrammarSessionSummaryProps) {
  const isBn = uiLanguage === 'bn';
  const attempts = Object.values(attemptsByQuestionId);
  const totalAnswered = attempts.length;
  const correctCount = attempts.filter((a) => a.evaluation.isCorrect).length;
  const incorrectCount = totalAnswered - correctCount;
  const accuracyPercent =
    totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;

  const missedAttempts = attempts.filter((a) => !a.evaluation.isCorrect);
  const missedQuestionIds = missedAttempts.map((a) => a.question.id);

  // Aggregate weak topics from missed questions in this session
  const weakTopicMap = new Map<string, { lessonId: string; missedCount: number }>();
  for (const item of missedAttempts) {
    const curr = weakTopicMap.get(item.question.lessonId) ?? {
      lessonId: item.question.lessonId,
      missedCount: 0,
    };
    curr.missedCount += 1;
    weakTopicMap.set(item.question.lessonId, curr);
  }
  const weakTopics = Array.from(weakTopicMap.values()).sort(
    (a, b) => b.missedCount - a.missedCount
  );

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {sessionLabel} · {questions.length} {isBn ? 'টি নির্ধারিত প্রশ্ন' : 'questions in set'}
        </p>
        <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
          {isBn ? 'অনুশীলন সেশনের ফলাফল' : 'Grammar Practice Session Summary'}
        </h2>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isBn ? 'মোট উত্তর' : 'Total Answered'}
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
              {totalAnswered}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isBn ? 'সঠিক উত্তর' : 'Correct'}
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
              {correctCount}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isBn ? 'ভুল / এড়ানো' : 'Incorrect / Skipped'}
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-rose-700 tabular-nums dark:text-rose-400">
              {incorrectCount}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isBn ? 'নির্ভুলতা' : 'Accuracy'}
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
              {accuracyPercent}%
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onBackToSetup}
            className="inline-flex min-h-10 items-center rounded-lg bg-emerald-700 px-4 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
          >
            {isBn ? 'নতুন অনুশীলন শুরু করুন' : 'Start Another Practice'}
          </button>

          {missedQuestionIds.length > 0 ? (
            <button
              type="button"
              onClick={() => onRetryMistakes(missedQuestionIds)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-4 text-xs font-semibold text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isBn
                  ? `ভুলগুলো আবার অনুশীলন করুন (${missedQuestionIds.length})`
                  : `Retry Missed Questions (${missedQuestionIds.length})`}
              </span>
            </button>
          ) : null}
        </div>
      </section>

      {weakTopics.length > 0 ? (
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
            {isBn ? 'উন্নতির জন্য চিহ্নিত অধ্যায়সমূহ' : 'Topics to Improve'}
          </h3>
          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {weakTopics.map(({ lessonId, missedCount }) => {
              const lesson = GRAMMAR_LESSON_MAP.get(lessonId);
              if (!lesson) {
                return null;
              }
              return (
                <div
                  key={lessonId}
                  className="flex flex-col justify-between gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {isBn ? lesson.titleBn : lesson.titleEn}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      {missedCount}{' '}
                      {isBn ? 'টি প্রশ্নে ভুল হয়েছে' : 'missed questions in this session'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenLesson(lessonId)}
                      className="min-h-8 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {isBn ? 'নিয়ম পড়ুন' : 'Read Lesson'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onPracticeWeakTopic(lessonId)}
                      className="inline-flex min-h-8 items-center gap-1 rounded-lg bg-emerald-700 px-3 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
                    >
                      <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isBn ? 'অনুশীলন' : 'Practice'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}
