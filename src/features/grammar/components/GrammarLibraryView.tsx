import { Bookmark, CheckCircle2, Flag, PlayCircle, Search, X } from 'lucide-react';
import { GRAMMAR_CATEGORIES, GRAMMAR_CATEGORY_MAP } from '@/src/data/grammar/index.ts';
import type {
  DifficultyLevel,
  GrammarCategoryId,
  GrammarLesson,
  GrammarTopicProgressItem,
  GrammarUiLanguage,
} from '@/src/types/index.ts';

export interface GrammarLibraryViewProps {
  uiLanguage: GrammarUiLanguage;
  selectedCategoryFilter: GrammarCategoryId | 'all';
  onSelectCategoryFilter: (cat: GrammarCategoryId | 'all') => void;
  selectedDifficultyFilter: DifficultyLevel | 'all';
  onSelectDifficultyFilter: (diff: DifficultyLevel | 'all') => void;
  lessonSearchQuery: string;
  onChangeSearchQuery: (query: string) => void;
  filteredLessons: GrammarLesson[];
  topicProgressMap: Record<string, GrammarTopicProgressItem>;
  onOpenLesson: (lessonId: string) => void;
  onQuickPracticeLesson: (lessonId: string) => void;
  onToggleSaved: (lessonId: string) => void;
}

const DIFFICULTY_LABELS: Record<DifficultyLevel, { en: string; bn: string }> = {
  beginner: { en: 'Beginner', bn: 'শুরুর ধাপ' },
  elementary: { en: 'Elementary', bn: 'প্রাথমিক' },
  intermediate: { en: 'Intermediate', bn: 'মধ্যম' },
  upper_intermediate: { en: 'Upper Intermediate', bn: 'উচ্চ মধ্যম' },
  advanced: { en: 'Advanced', bn: 'উচ্চতর' },
};

export function GrammarLibraryView({
  uiLanguage,
  selectedCategoryFilter,
  onSelectCategoryFilter,
  selectedDifficultyFilter,
  onSelectDifficultyFilter,
  lessonSearchQuery,
  onChangeSearchQuery,
  filteredLessons,
  topicProgressMap,
  onOpenLesson,
  onQuickPracticeLesson,
  onToggleSaved,
}: GrammarLibraryViewProps) {
  const isBn = uiLanguage === 'bn';

  const groupedByCategory = GRAMMAR_CATEGORIES.map((category) => ({
    category,
    lessons: filteredLessons.filter((l) => l.categoryId === category.id),
  })).filter((group) => group.lessons.length > 0);

  return (
    <div className="space-y-6">
      {/* Search + Category & Difficulty Filter Controls */}
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={lessonSearchQuery}
              onChange={(e) => onChangeSearchQuery(e.target.value)}
              placeholder={
                isBn
                  ? 'অধ্যায় বা বিষয় খুঁজুন (যেমন: Tense, Passive, Conditional, ব্যবহার)...'
                  : 'Search any grammar lesson, rule, or keyword (e.g., Tense, Passive, Article)...'
              }
              aria-label={isBn ? 'ব্যাকরণ অধ্যায় খুঁজুন' : 'Search grammar lessons'}
              className="min-h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-950"
            />
            {lessonSearchQuery ? (
              <button
                type="button"
                onClick={() => onChangeSearchQuery('')}
                aria-label={isBn ? 'সার্চ মুছুন' : 'Clear search'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="grammar-difficulty-filter" className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {isBn ? 'স্তর:' : 'Level:'}
            </label>
            <select
              id="grammar-difficulty-filter"
              value={selectedDifficultyFilter}
              onChange={(e) =>
                onSelectDifficultyFilter(e.target.value as DifficultyLevel | 'all')
              }
              className="min-h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-800 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="all">{isBn ? 'সব স্তর (উন্মুক্ত)' : 'All Levels (Unlocked)'}</option>
              <option value="beginner">{isBn ? 'শুরুর ধাপ (Beginner)' : 'Beginner'}</option>
              <option value="elementary">{isBn ? 'প্রাথমিক (Elementary)' : 'Elementary'}</option>
              <option value="intermediate">{isBn ? 'মধ্যম (Intermediate)' : 'Intermediate'}</option>
              <option value="upper_intermediate">
                {isBn ? 'উচ্চ মধ্যম (Upper Intermediate)' : 'Upper Intermediate'}
              </option>
              <option value="advanced">{isBn ? 'উচ্চতর (Advanced)' : 'Advanced'}</option>
            </select>
          </div>
        </div>

        {/* Interactive Category Tabs */}
        <div
          className="flex flex-wrap gap-1.5"
          role="tablist"
          aria-label={isBn ? 'ব্যাকরণ বিভাগ' : 'Grammar categories'}
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategoryFilter === 'all'}
            onClick={() => onSelectCategoryFilter('all')}
            className={`min-h-9 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedCategoryFilter === 'all'
                ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {isBn ? 'সব বিভাগ (৬১)' : 'All Categories (61)'}
          </button>

          {GRAMMAR_CATEGORIES.map((category) => {
            const isActive = selectedCategoryFilter === category.id;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectCategoryFilter(category.id)}
                className={`min-h-9 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {isBn ? category.titleBn : category.titleEn}{' '}
                <span className="opacity-80 tabular-nums">({category.expectedLessonCount})</span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          {isBn
            ? `সব ৬১টি অধ্যায় শুরু থেকেই উন্মুক্ত। প্রদর্শিত হচ্ছে ${filteredLessons.length}টি অধ্যায়।`
            : `All 61 lessons across 5 categories are unlocked from the start. Showing ${filteredLessons.length} lessons.`}
        </p>
      </section>

      {/* Empty Search Result */}
      {groupedByCategory.length === 0 ? (
        <section className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#111821]">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            {isBn ? 'কোনো অধ্যায় পাওয়া যায়নি' : 'No matching grammar lessons'}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {isBn
              ? 'অনুগ্রহ করে অনুসন্ধান বা স্তরের ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।'
              : 'Try clearing your search query or switching the category/difficulty filter.'}
          </p>
          <button
            type="button"
            onClick={() => {
              onSelectCategoryFilter('all');
              onSelectDifficultyFilter('all');
              onChangeSearchQuery('');
            }}
            className="mt-4 inline-flex min-h-9 items-center rounded-lg bg-emerald-700 px-4 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
          >
            {isBn ? 'ফিল্টার রিসেট করুন' : 'Reset Filters'}
          </button>
        </section>
      ) : (
        <div className="space-y-8">
          {groupedByCategory.map(({ category, lessons }) => (
            <section key={category.id} className="space-y-3">
              <div className="flex flex-col justify-between gap-1 border-b border-slate-200 pb-2.5 dark:border-slate-800 sm:flex-row sm:items-end">
                <div>
                  <h2 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
                    {category.order}. {isBn ? category.titleBn : category.titleEn}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {isBn ? category.descriptionBn : category.descriptionEn}
                  </p>
                </div>
                <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                  {lessons.length} {isBn ? 'টি অধ্যায়' : 'lessons'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {lessons.map((lesson) => {
                  const prog = topicProgressMap[lesson.id];
                  const diffLabel = DIFFICULTY_LABELS[lesson.difficulty];
                  const catInfo = GRAMMAR_CATEGORY_MAP[lesson.categoryId];

                  return (
                    <article
                      key={lesson.id}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-emerald-500/60 dark:border-slate-800 dark:bg-[#111821] dark:hover:border-emerald-500/50"
                    >
                      <div>
                        {/* Unboxed metadata line */}
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="tabular-nums">
                              {lesson.order.toString().padStart(2, '0')}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{isBn ? diffLabel.bn : diffLabel.en}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {lesson.questions.length} {isBn ? 'প্রশ্ন' : 'Q'}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            {prog?.lessonCompleted ? (
                              <span
                                className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400"
                                title={isBn ? 'সম্পন্ন অধ্যায়' : 'Lesson completed'}
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{isBn ? 'সম্পন্ন' : 'Done'}</span>
                              </span>
                            ) : null}
                            {prog?.isDifficult ? (
                              <span
                                className="inline-flex items-center gap-1 font-medium text-amber-700 dark:text-amber-400"
                                title={isBn ? 'কঠিন চিহ্নিত' : 'Marked difficult'}
                              >
                                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                              </span>
                            ) : null}
                          </div>
                        </div>

                        <h3 className="mt-2 font-display text-base font-bold text-slate-900 dark:text-slate-100">
                          <button
                            type="button"
                            onClick={() => onOpenLesson(lesson.id)}
                            className="text-left transition-colors hover:text-emerald-700 focus-visible:outline-none focus-visible:underline dark:hover:text-emerald-400"
                          >
                            {lesson.titleEn}
                          </button>
                        </h3>
                        <p className="mt-0.5 text-sm font-medium text-emerald-800 dark:text-emerald-300">
                          {lesson.titleBn}
                        </p>
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {isBn ? lesson.summaryBn : lesson.summaryEn}
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800/80">
                        <div className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                          {prog && prog.attemptsCount > 0 ? (
                            <span>
                              {isBn ? 'নির্ভুলতা:' : 'Accuracy:'}{' '}
                              <strong className="text-slate-800 dark:text-slate-200">
                                {prog.accuracyPercent ?? 0}%
                              </strong>
                            </span>
                          ) : (
                            <span>{isBn ? catInfo.titleBn : catInfo.titleEn}</span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onToggleSaved(lesson.id)}
                            aria-pressed={Boolean(prog?.savedLesson)}
                            title={
                              prog?.savedLesson
                                ? isBn
                                  ? 'সংরক্ষিত তালিকা থেকে সরান'
                                  : 'Remove bookmark'
                                : isBn
                                  ? 'অধ্যায় সংরক্ষণ করুন'
                                  : 'Save lesson'
                            }
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                              prog?.savedLesson
                                ? 'border-emerald-600 bg-emerald-50 text-emerald-700 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-300'
                                : 'border-slate-200 bg-slate-50 text-slate-500 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:text-slate-100'
                            }`}
                          >
                            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            onClick={() => onQuickPracticeLesson(lesson.id)}
                            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                          >
                            <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isBn ? 'অনুশীলন' : 'Practice'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onOpenLesson(lesson.id)}
                            className="inline-flex min-h-8 items-center rounded-lg bg-emerald-700 px-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                          >
                            {isBn ? 'পড়ুন' : 'Learn'}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
