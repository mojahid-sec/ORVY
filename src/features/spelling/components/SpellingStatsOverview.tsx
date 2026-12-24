import { Calendar, SpellCheck, TrendingDown, TrendingUp } from 'lucide-react';
import { PronunciationButton } from '@/src/components/index.ts';
import type { SpellingOverviewMetrics, SpellingUiLanguage } from '@/src/types/index.ts';

export interface SpellingStatsOverviewProps {
  metrics: SpellingOverviewMetrics | undefined;
  uiLanguage: SpellingUiLanguage;
}

export function SpellingStatsOverview({
  metrics,
  uiLanguage,
}: SpellingStatsOverviewProps) {
  const isBn = uiLanguage === 'bn';

  if (metrics === undefined) {
    return (
      <section
        aria-label="Spelling progress overview loading"
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]"
          />
        ))}
      </section>
    );
  }

  const hasActivity =
    metrics.totalAttempts > 0 ||
    metrics.sessionsCompletedCount > 0 ||
    metrics.wrongWordsToReviseCount > 0;

  return (
    <section aria-label="Spelling progress overview" className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {isBn ? 'মোট বানান প্রচেষ্টা' : 'Total Attempts'}
          </p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.totalAttempts}
          </p>
          <p className="mt-0.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {isBn
              ? `${metrics.correctAnswers} সঠিক · ${metrics.incorrectAnswers} ভুল`
              : `${metrics.correctAnswers} correct · ${metrics.incorrectAnswers} incorrect`}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {isBn ? 'বানানের নির্ভুলতা' : 'Spelling Accuracy'}
          </p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.accuracyPercent !== null ? `${metrics.accuracyPercent}%` : '—'}
          </p>
          <p className="mt-0.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {metrics.sessionsCompletedCount > 0
              ? isBn
                ? `${metrics.sessionsCompletedCount}টি সেশন সম্পন্ন`
                : `${metrics.sessionsCompletedCount} completed ${
                    metrics.sessionsCompletedCount === 1 ? 'session' : 'sessions'
                  }`
              : isBn
                ? 'এখনো কোনো সেশন নেই'
                : 'No completed sessions yet'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {isBn ? 'অনুশীলিত ও সংরক্ষিত' : 'Practiced & Saved'}
          </p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.practicedWordsCount}
          </p>
          <p className="mt-0.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {isBn
              ? `${metrics.savedWordsCount} সংরক্ষিত · ${metrics.totalVocabularyCount.toLocaleString()} শব্দ`
              : `${metrics.savedWordsCount} saved · ${metrics.totalVocabularyCount.toLocaleString()} words`}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {isBn ? 'সংশোধনের বাকি শব্দ' : 'Words to Revise'}
          </p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.wrongWordsToReviseCount}
          </p>
          <p className="mt-0.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {metrics.dueRevisionCount > 0
              ? isBn
                ? `${metrics.dueRevisionCount}টি স্মার্ট রিভিশনের জন্য প্রস্তুত`
                : `${metrics.dueRevisionCount} due for Smart Revision`
              : isBn
                ? 'কোনো বাকি ভুল শব্দ নেই'
                : 'All caught up'}
          </p>
        </div>
      </div>

      {!hasActivity ? (
        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-300">
          <SpellCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400"
            aria-hidden="true"
          />
          <div>
            <p className="font-medium text-slate-800 dark:text-slate-200">
              {isBn
                ? 'এখনো কোনো বানান অনুশীলনের তথ্য নেই — নিচ থেকে একটি মোড বেছে নিয়ে শুরু করুন।'
                : 'No spelling attempts recorded yet — pick a practice mode and start your first session below.'}
            </p>
            <p className="mt-0.5 font-reading-bn text-slate-500 dark:text-slate-400" lang="bn">
              সব ধাপ ও ক্যাটাগরি শুরু থেকেই উন্মুক্ত। আপনার প্রকৃত অনুশীলন অনুযায়ী এখানে নির্ভুলতা ও অগ্রগতি হিসাব হবে।
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Daily Practice History & Improvement Trend */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#111821]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Calendar
                  className="h-4 w-4 text-emerald-700 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {isBn
                    ? 'দৈনিক অনুশীলন ও উন্নতির ধারা'
                    : 'Daily Practice History & Improvement'}
                </h2>
              </div>

              {metrics.improvementDeltaPercent !== null ? (
                <span
                  className={`inline-flex items-center gap-1 text-xs font-semibold tabular-nums ${
                    metrics.improvementDeltaPercent >= 0
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {metrics.improvementDeltaPercent >= 0 ? (
                    <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {metrics.improvementDeltaPercent >= 0 ? '+' : ''}
                    {metrics.improvementDeltaPercent}% trend
                  </span>
                </span>
              ) : null}
            </div>

            {metrics.dailyHistory.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                {isBn
                  ? 'একটি সম্পূর্ণ সেশন শেষ করলে দৈনিক অনুশীলনের ইতিহাস এখানে দেখাবে।'
                  : 'Complete a session to record daily accuracy history.'}
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100 text-xs dark:divide-slate-800/80">
                {metrics.dailyHistory.map((day) => (
                  <li
                    key={day.dateKey}
                    className="flex items-center justify-between gap-3 py-2"
                  >
                    <span className="font-medium tabular-nums text-slate-700 dark:text-slate-300">
                      {day.dateKey}
                    </span>
                    <span className="tabular-nums text-slate-500 dark:text-slate-400">
                      {day.correct}/{day.attempts} correct · {day.sessionsCount}{' '}
                      {day.sessionsCount === 1 ? 'session' : 'sessions'}
                    </span>
                    <span className="font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                      {day.accuracyPercent}%
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Most Difficult Words */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#111821]">
            <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                {isBn ? 'সর্বাধিক কঠিন শব্দসমূহ' : 'Most Difficult Words'}
              </h2>
            </div>

            {metrics.difficultWords.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                {isBn
                  ? 'এখনো কোনো কঠিন বা বারবার ভুল হওয়া শব্দ শনাক্ত হয়নি।'
                  : 'No difficult words logged yet — keep practicing across categories.'}
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100 text-xs dark:divide-slate-800/80">
                {metrics.difficultWords.map((item) => (
                  <li
                    key={item.wordId}
                    className="flex items-center justify-between gap-3 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-reading-en font-semibold text-slate-900 dark:text-slate-100">
                          {item.headword}
                        </span>
                        <span className="tabular-nums text-rose-700 dark:text-rose-400">
                          {item.errorCount}x
                        </span>
                        {item.resolved ? (
                          <span className="text-emerald-700 dark:text-emerald-400">
                            · Resolved
                          </span>
                        ) : null}
                      </div>
                      <p
                        className="truncate font-reading-bn text-slate-500 dark:text-slate-400"
                        lang="bn"
                      >
                        {item.primaryBanglaMeaning}
                      </p>
                    </div>
                    <PronunciationButton
                      compact
                      word={item.headword}
                      sourceId={`spelling-diff-${item.wordId}`}
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
