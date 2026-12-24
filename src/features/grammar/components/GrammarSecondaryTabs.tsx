import { Bookmark, Flag, PlayCircle, Sparkles } from 'lucide-react';
import { GRAMMAR_CATEGORIES, GRAMMAR_CATEGORY_MAP } from '@/src/data/grammar/index.ts';
import type {
  GrammarOverviewMetrics,
  GrammarRevisionSuggestion,
  GrammarTopicProgressItem,
  GrammarUiLanguage,
} from '@/src/types/index.ts';

export interface GrammarRevisionSectionProps {
  uiLanguage: GrammarUiLanguage;
  suggestions: GrammarRevisionSuggestion[];
  onStartMixedRevision: () => void;
  onPracticeTopic: (lessonId: string) => void;
  onOpenLesson: (lessonId: string) => void;
}

export function GrammarRevisionSection({
  uiLanguage,
  suggestions,
  onStartMixedRevision,
  onPracticeTopic,
  onOpenLesson,
}: GrammarRevisionSectionProps) {
  const isBn = uiLanguage === 'bn';

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821] sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
            {isBn ? 'স্মার্ট ব্যাকরণ রিভিশন' : 'Smart Grammar Revision'}
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            {isBn
              ? 'পূর্বের ভুল, স্পেসড রিপিটেশন এবং কম নির্ভুলতার অধ্যায়গুলো অগ্রাধিকার দিয়ে সাজানো দৈনিক রিভিশন।'
              : 'Prioritizes your unresolved mistakes, due spaced-repetition lessons, and lower-accuracy rules while reducing mastered repeats.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onStartMixedRevision}
          className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>
            {isBn ? 'স্মার্ট মিশ্র রিভিশন শুরু করুন' : 'Start Smart Revision Session'}
          </span>
        </button>
      </section>

      {suggestions.length === 0 ? (
        <section className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#111821]">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
            {isBn ? 'রিভিশনের জন্য কোনো বকেয়া অধ্যায় নেই' : 'All Caught Up on Revision'}
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {isBn
              ? 'নতুন অধ্যায় অনুশীলন করলে বা কোনো অধ্যায় কঠিন চিহ্নিত করলে স্মার্ট রিভিশন তালিকা স্বয়ংক্রিয়ভাবে তৈরি হবে।'
              : 'Practice topics or mark challenging lessons as difficult to build your daily smart revision queue.'}
          </p>
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {suggestions.map((item) => {
            const cat = GRAMMAR_CATEGORY_MAP[item.categoryId];
            return (
              <div
                key={item.lessonId}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111821]"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <span>{isBn ? cat.titleBn : cat.titleEn}</span>
                    {item.accuracyPercent !== null ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {item.accuracyPercent}% {isBn ? 'নির্ভুলতা' : 'accuracy'}
                        </span>
                      </>
                    ) : null}
                    {item.isDifficult ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-amber-700 dark:text-amber-400">
                          {isBn ? 'কঠিন চিহ্নিত' : 'Difficult'}
                        </span>
                      </>
                    ) : null}
                  </div>
                  <h3 className="mt-1.5 font-display text-base font-bold text-slate-900 dark:text-slate-100">
                    {isBn ? item.titleBn : item.titleEn}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    {isBn ? item.reasonBn : item.reasonEn}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onOpenLesson(item.lessonId)}
                    className="min-h-8 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {isBn ? 'নিয়ম দেখুন' : 'Review Rule'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onPracticeTopic(item.lessonId)}
                    className="inline-flex min-h-8 items-center gap-1 rounded-lg bg-emerald-700 px-3.5 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
                  >
                    <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isBn ? 'রিভিশন অনুশীলন' : 'Revise Now'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export interface GrammarSavedLessonsSectionProps {
  uiLanguage: GrammarUiLanguage;
  savedTopics: GrammarTopicProgressItem[];
  onOpenLesson: (lessonId: string) => void;
  onPracticeTopic: (lessonId: string) => void;
  onToggleSaved: (lessonId: string) => void;
  onToggleDifficult: (lessonId: string) => void;
}

export function GrammarSavedLessonsSection({
  uiLanguage,
  savedTopics,
  onOpenLesson,
  onPracticeTopic,
  onToggleSaved,
  onToggleDifficult,
}: GrammarSavedLessonsSectionProps) {
  const isBn = uiLanguage === 'bn';

  if (savedTopics.length === 0) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#111821]">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
          {isBn ? 'কোনো সংরক্ষিত অধ্যায় নেই' : 'No Saved or Difficult Lessons Yet'}
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {isBn
            ? 'যেকোনো ব্যাকরণ অধ্যায়ে বুকমার্ক বা কঠিন চিহ্নিত করলে দ্রুত অনুশীলনের জন্য এখানে জমা থাকবে।'
            : 'Bookmark any grammar lesson or mark a challenging topic as difficult to keep it handy here.'}
        </p>
      </section>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {savedTopics.map((topic) => {
        const cat = GRAMMAR_CATEGORY_MAP[topic.categoryId];
        return (
          <article
            key={topic.lessonId}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111821]"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>{isBn ? cat.titleBn : cat.titleEn}</span>
                {topic.accuracyPercent !== null ? (
                  <span className="tabular-nums">{topic.accuracyPercent}%</span>
                ) : null}
              </div>
              <h3 className="mt-1.5 font-display text-base font-bold text-slate-900 dark:text-slate-100">
                {topic.titleEn}
              </h3>
              <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
                {topic.titleBn}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onToggleSaved(topic.lessonId)}
                  aria-pressed={topic.savedLesson}
                  title={isBn ? 'সংরক্ষণ টগল করুন' : 'Toggle saved'}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${
                    topic.savedLesson
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-700 dark:bg-slate-800'
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleDifficult(topic.lessonId)}
                  aria-pressed={topic.isDifficult}
                  title={isBn ? 'কঠিন টগল করুন' : 'Toggle difficult'}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${
                    topic.isDifficult
                      ? 'border-amber-500 bg-amber-50 text-amber-700 dark:border-amber-600 dark:bg-amber-950/40 dark:text-amber-300'
                      : 'border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-700 dark:bg-slate-800'
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onOpenLesson(topic.lessonId)}
                  className="min-h-8 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {isBn ? 'পড়ুন' : 'Learn'}
                </button>
                <button
                  type="button"
                  onClick={() => onPracticeTopic(topic.lessonId)}
                  className="min-h-8 rounded-lg bg-emerald-700 px-3 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
                >
                  {isBn ? 'অনুশীলন' : 'Practice'}
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export interface GrammarProgressSectionProps {
  uiLanguage: GrammarUiLanguage;
  metrics: GrammarOverviewMetrics | undefined;
  topicProgressList: GrammarTopicProgressItem[];
  onOpenLesson: (lessonId: string) => void;
  onPracticeTopic: (lessonId: string) => void;
}

export function GrammarProgressSection({
  uiLanguage,
  metrics,
  topicProgressList,
  onOpenLesson,
  onPracticeTopic,
}: GrammarProgressSectionProps) {
  const isBn = uiLanguage === 'bn';

  return (
    <div className="space-y-6">
      {/* Category Completion Breakdown */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
          {isBn ? 'বিভাগভিত্তিক ব্যাকরণ অগ্রগতি' : 'Category Mastery Breakdown'}
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {GRAMMAR_CATEGORIES.map((category) => {
            const catTopics = topicProgressList.filter(
              (t) => t.categoryId === category.id
            );
            const completedCount = catTopics.filter((t) => t.lessonCompleted).length;
            const attempts = catTopics.reduce((sum, t) => sum + t.attemptsCount, 0);
            const correct = catTopics.reduce((sum, t) => sum + t.correctCount, 0);
            const pct =
              catTopics.length > 0
                ? Math.round((completedCount / catTopics.length) * 100)
                : 0;

            return (
              <div
                key={category.id}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/70"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {isBn ? category.titleBn : category.titleEn}
                  </h3>
                  <span className="text-xs font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
                    {completedCount} / {catTopics.length}
                  </span>
                </div>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full bg-emerald-600"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  {attempts > 0
                    ? isBn
                      ? `${attempts}টি প্রচেষ্টা · ${Math.round((correct / attempts) * 100)}% নির্ভুলতা`
                      : `${attempts} attempts · ${Math.round((correct / attempts) * 100)}% accuracy`
                    : isBn
                      ? 'এখনো অনুশীলন শুরু হয়নি'
                      : 'Not practiced yet'}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Weakest Practiced Topics & Recent Daily Practice History */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
            {isBn ? 'দুর্বল অধ্যায়সমূহ (বাস্তব পরিসংখ্যান)' : 'Weak Topics Needing Attention'}
          </h3>
          {!metrics || metrics.weakTopics.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              {isBn
                ? 'অনুশীলন করার পর কোনো অধ্যায়ে ভুল হলে এখানে দেখাবে।'
                : 'No weak topics recorded yet. Practice any lesson to track topic mastery.'}
            </p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
              {metrics.weakTopics.map((topic) => (
                <div
                  key={topic.lessonId}
                  className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => onOpenLesson(topic.lessonId)}
                      className="text-left text-xs font-semibold text-slate-900 hover:text-emerald-700 dark:text-slate-100 dark:hover:text-emerald-400"
                    >
                      {isBn ? topic.titleBn : topic.titleEn}
                    </button>
                    <p className="text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                      {topic.accuracyPercent ?? 0}% · {topic.correctCount}/{topic.attemptsCount}{' '}
                      {isBn ? 'সঠিক' : 'correct'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onPracticeTopic(topic.lessonId)}
                    className="min-h-8 rounded-lg bg-emerald-700 px-3 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
                  >
                    {isBn ? 'অনুশীলন' : 'Practice'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
            {isBn ? 'দৈনিক অনুশীলন ইতিহাস' : 'Recent Daily Grammar Activity'}
          </h3>
          {!metrics || metrics.dailyHistory.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              {isBn
                ? 'সম্পন্ন করা অনুশীলন সেশনগুলো এখানে তারিখ অনুযায়ী দেখাবে।'
                : 'Completed grammar practice sessions appear here by date.'}
            </p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
              {metrics.dailyHistory.map((day) => (
                <div
                  key={day.dateKey}
                  className="flex items-center justify-between py-2.5 text-xs tabular-nums first:pt-0 last:pb-0"
                >
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {day.dateKey}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {day.sessionsCount} {isBn ? 'সেশন' : 'sessions'} · {day.correct}/{day.attempts}{' '}
                    ({day.accuracyPercent}%)
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
