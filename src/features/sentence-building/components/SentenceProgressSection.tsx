import { AlertCircle, BarChart3, Calendar, Play, TrendingUp } from 'lucide-react';
import type { SentenceOverviewMetrics, SentenceUiLanguage } from '@/src/types/index.ts';

interface SentenceProgressSectionProps {
  uiLanguage: SentenceUiLanguage;
  metrics: SentenceOverviewMetrics | undefined;
  onPracticeTopic: (grammarTopic: string) => void;
}

function formatDuration(seconds: number, isBn: boolean): string {
  if (seconds <= 0) {
    return isBn ? '০ মি.' : '0m';
  }
  const mins = Math.floor(seconds / 60);
  if (mins < 60) {
    return isBn ? `${Math.max(1, mins)} মি.` : `${Math.max(1, mins)}m`;
  }
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return isBn ? `${hrs} ঘ. ${rem} মি.` : `${hrs}h ${rem}m`;
}

export function SentenceProgressSection({
  uiLanguage,
  metrics,
  onPracticeTopic,
}: SentenceProgressSectionProps) {
  const isBn = uiLanguage === 'bn';

  const summaryItems = [
    {
      label: isBn ? 'অনুশীলনকৃত বাক্য' : 'Sentences Practiced',
      value: metrics ? `${metrics.attemptedSentencesCount} / ${metrics.totalSentencesCount}` : '—',
      sub: metrics
        ? isBn
          ? `${metrics.learnedCount}টি শেখা · ${metrics.savedCount}টি সংরক্ষিত`
          : `${metrics.learnedCount} learned · ${metrics.savedCount} saved`
        : '',
    },
    {
      label: isBn ? 'মোট উত্তর ও সঠিক' : 'Attempts & Correct',
      value: metrics ? `${metrics.correctCount} / ${metrics.totalAttempts}` : '—',
      sub: metrics
        ? isBn
          ? `${metrics.incorrectCount}টি ভুল প্রচেষ্টা`
          : `${metrics.incorrectCount} incorrect attempts`
        : '',
    },
    {
      label: isBn ? 'সামগ্রিক সঠিকতা' : 'Writing Accuracy',
      value:
        metrics && metrics.accuracyPercent !== null ? `${metrics.accuracyPercent}%` : '—',
      sub: metrics
        ? isBn
          ? `${metrics.dueRevisionCount}টি বাক্য রিভিশনের জন্য বাকি`
          : `${metrics.dueRevisionCount} sentences due for revision`
        : '',
    },
    {
      label: isBn ? 'মোট লেখার সময়' : 'Total Writing Time',
      value: metrics ? formatDuration(metrics.totalPracticeSeconds, isBn) : '—',
      sub: metrics
        ? isBn
          ? `${metrics.dailyHistory.length} দিনের অনুশীলন ইতিহাস`
          : `${metrics.dailyHistory.length} active practice days`
        : '',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Real Learning Overview Grid */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
            {isBn ? 'বাক্য গঠনের বাস্তব অগ্রগতি' : 'Sentence Building Progress'}
          </h2>
        </div>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {isBn
            ? 'আপনার প্রকৃত অনুশীলন, সঠিকতার হার এবং ব্যাকরণ কাঠামো অনুযায়ী দক্ষতার পরিসংখ্যান।'
            : 'Real statistics calculated strictly from your submitted sentences, grammar topics, and timed sessions.'}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {summaryItems.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50"
            >
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {item.label}
              </p>
              <p className="mt-1 font-display text-xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
                {item.value}
              </p>
              {item.sub ? (
                <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                  {item.sub}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      {/* Difficult Grammar Structures Requiring Practice */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
            {isBn ? 'কঠিন ব্যাকরণ কাঠামো (বেশি অনুশীলন প্রয়োজন)' : 'Difficult Grammar Structures'}
          </h3>
        </div>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {isBn
            ? 'যে টপিকগুলোতে আপনার সঠিকতার হার তুলনামূলক কম, সেগুলো এক ক্লিকে অনুশীলন করুন।'
            : 'Grammar structures with lower writing accuracy appear here so you can drill them immediately.'}
        </p>

        {!metrics || metrics.difficultStructures.length === 0 ? (
          <p className="mt-4 rounded-lg border border-slate-200 bg-slate-50/60 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-300">
            {isBn
              ? 'এখনো কোনো দুর্বল ব্যাকরণ কাঠামো চিহ্নিত হয়নি। অনুশীলন চালিয়ে যান।'
              : 'No difficult grammar structures flagged yet. Complete a few practice sessions to surface weak areas.'}
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {metrics.difficultStructures.map((topic) => (
              <div
                key={topic.grammarTopic}
                className="flex flex-col justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/40 p-4 dark:border-amber-900/50 dark:bg-amber-950/20"
              >
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {topic.grammarTopic}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 tabular-nums dark:text-slate-300">
                    {isBn
                      ? `${topic.correct}/${topic.attempts} সঠিক · ${topic.accuracyPercent}% সঠিকতা`
                      : `${topic.correct}/${topic.attempts} correct · ${topic.accuracyPercent}% accuracy`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onPracticeTopic(topic.grammarTopic)}
                  className="inline-flex min-h-8 items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isBn ? 'এই টপিক অনুশীলন' : 'Practice This Topic'}</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Topic-by-Topic Accuracy & Daily Writing History */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111821]">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              {isBn ? 'ব্যাকরণ টপিক অনুযায়ী সঠিকতা' : 'Accuracy by Grammar Topic'}
            </h3>
          </div>

          {!metrics || metrics.topicStats.length === 0 ? (
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
              {isBn
                ? 'টপিক-ভিত্তিক ফলাফল দেখতে কমপক্ষে একটি অনুশীলন সেশন সম্পন্ন করুন।'
                : 'Practice sentences to view accuracy breakdowns across grammar topics.'}
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {metrics.topicStats.slice(0, 12).map((topic) => (
                <div
                  key={topic.grammarTopic}
                  className="rounded-lg border border-slate-200 px-3.5 py-2.5 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {topic.grammarTopic}
                    </span>
                    <div className="flex items-center gap-2.5">
                      <span className="tabular-nums text-slate-500 dark:text-slate-400">
                        {topic.correct}/{topic.attempts} ({topic.accuracyPercent}%)
                      </span>
                      <button
                        type="button"
                        onClick={() => onPracticeTopic(topic.grammarTopic)}
                        className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                      >
                        {isBn ? 'চর্চা' : 'Drill'}
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-emerald-600 dark:bg-emerald-500"
                      style={{ width: `${Math.max(4, topic.accuracyPercent)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111821]">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              {isBn ? 'দৈনিক লেখার অনুশীলন ইতিহাস' : 'Daily Writing Practice History'}
            </h3>
          </div>

          {!metrics || metrics.dailyHistory.length === 0 ? (
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
              {isBn
                ? 'এখনো কোনো দৈনিক সেশন রেকর্ড করা হয়নি।'
                : 'No completed Sentence Building sessions recorded yet.'}
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2 pr-3 font-semibold">{isBn ? 'তারিখ' : 'Date'}</th>
                    <th className="py-2 pr-3 font-semibold">{isBn ? 'সেশন' : 'Sessions'}</th>
                    <th className="py-2 pr-3 font-semibold">{isBn ? 'বাক্য' : 'Score'}</th>
                    <th className="py-2 pr-3 font-semibold">{isBn ? 'হার' : 'Accuracy'}</th>
                    <th className="py-2 font-semibold">{isBn ? 'সময়' : 'Time'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {metrics.dailyHistory.map((day) => (
                    <tr key={day.dateKey} className="text-slate-700 dark:text-slate-300">
                      <td className="py-2.5 pr-3 font-medium tabular-nums">{day.dateKey}</td>
                      <td className="py-2.5 pr-3 tabular-nums">{day.sessionsCount}</td>
                      <td className="py-2.5 pr-3 tabular-nums">
                        {day.correct}/{day.attempts}
                      </td>
                      <td className="py-2.5 pr-3 font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                        {day.accuracyPercent}%
                      </td>
                      <td className="py-2.5 tabular-nums">
                        {formatDuration(day.durationSeconds, isBn)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
