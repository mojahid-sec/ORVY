import { CheckCircle2, ChevronLeft, ChevronRight, Search, Star } from 'lucide-react';
import { PronunciationButton } from '@/src/components/index.ts';
import { ALL_TECHNICAL_CATEGORIES } from '@/src/data/technical-english/index.ts';
import type {
  DifficultyLevel,
  PaginatedResult,
} from '@/src/types/index.ts';
import type { TechnicalUiLanguage } from '../hooks/useTechnicalWorkspace.ts';
import type { TechnicalFilterState, TechnicalListItem } from '../services/technicalEnglish.service.ts';

interface TechnicalVocabularySectionProps {
  uiLanguage: TechnicalUiLanguage;
  filter: TechnicalFilterState;
  pageResult: PaginatedResult<TechnicalListItem> | undefined;
  isLoading?: boolean;
  actionError?: string | null;
  onClearActionError?: () => void;
  onUpdateFilter: <K extends keyof TechnicalFilterState>(
    key: K,
    value: TechnicalFilterState[K]
  ) => void;
  onToggleFavorite: (wordId: string, currentFavorite?: boolean) => Promise<boolean>;
  onToggleDifficult: (wordId: string, currentDifficult?: boolean) => Promise<boolean>;
  onMarkLearned: (wordId: string, currentLearned?: boolean) => Promise<boolean>;
}

export function TechnicalVocabularySection({
  uiLanguage,
  filter,
  pageResult,
  isLoading = false,
  actionError = null,
  onClearActionError,
  onUpdateFilter,
  onToggleFavorite,
  onMarkLearned,
}: TechnicalVocabularySectionProps) {
  const isBn = uiLanguage === 'bn';
  const items = pageResult?.items ?? [];

  return (
    <div className="space-y-5">
      {/* Search & Filter Toolbar */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              {isBn ? 'টেকনিক্যাল শব্দভান্ডার ও অভিধান' : 'Technical Vocabulary & Dictionary'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {pageResult
                ? isBn
                  ? `মোট ${pageResult.total.toLocaleString()}টি প্রযুক্তিগত শব্দ পাওয়া গেছে · পৃষ্ঠা ${pageResult.page}/${pageResult.totalPages}`
                  : `${pageResult.total.toLocaleString()} technical terms found · Page ${pageResult.page} of ${pageResult.totalPages}`
                : isBn
                  ? 'শব্দ লোড হচ্ছে...'
                  : 'Loading technical dictionary...'}
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={filter.searchQuery}
              onChange={(e) => onUpdateFilter('searchQuery', e.target.value)}
              placeholder={isBn ? 'ইংরেজি বা বাংলা শব্দ খুঁজুন...' : 'Search IT & CS terms...'}
              aria-label={isBn ? 'টেকনিক্যাল শব্দ অনুসন্ধান' : 'Search technical vocabulary'}
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <select
            value={filter.categoryId}
            onChange={(e) => onUpdateFilter('categoryId', e.target.value)}
            aria-label={isBn ? 'ক্যাটাগরি ফিল্টার' : 'Category filter'}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="all">{isBn ? 'সব ক্যাটাগরি (১৪টি)' : 'All 14 Categories'}</option>
            {ALL_TECHNICAL_CATEGORIES.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={filter.difficulty}
            onChange={(e) => onUpdateFilter('difficulty', e.target.value as DifficultyLevel | 'all')}
            aria-label={isBn ? 'কঠিনতা স্তর' : 'Difficulty level'}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="all">{isBn ? 'সব কঠিনতা স্তর' : 'All Difficulties'}</option>
            <option value="beginner">Beginner</option>
            <option value="elementary">Elementary</option>
            <option value="intermediate">Intermediate</option>
            <option value="upper_intermediate">Upper Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>

          <select
            value={filter.userFilter}
            onChange={(e) =>
              onUpdateFilter(
                'userFilter',
                e.target.value as TechnicalFilterState['userFilter']
              )
            }
            aria-label={isBn ? 'ব্যবহারকারী ফিল্টার' : 'User filter'}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="all">{isBn ? 'সব শব্দ' : 'All Terms'}</option>
            <option value="favorites">{isBn ? 'প্রিয় শব্দসমূহ' : 'Favorites'}</option>
            <option value="learning">{isBn ? 'শেখার প্রক্রিয়াধীন' : 'Learning'}</option>
            <option value="learned">{isBn ? 'শেখা সম্পন্ন' : 'Learned'}</option>
            <option value="difficult">{isBn ? 'কঠিন শব্দসমূহ' : 'Difficult'}</option>
          </select>
        </div>
      </section>

      {actionError ? (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200"
        >
          <span>{actionError}</span>
          {onClearActionError ? (
            <button
              type="button"
              onClick={onClearActionError}
              className="rounded px-2 py-1 font-semibold hover:bg-rose-100 dark:hover:bg-rose-900/40"
            >
              {isBn ? 'বন্ধ করুন' : 'Dismiss'}
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Vocabulary List */}
      {isLoading && !pageResult ? (
        <div className="space-y-3" aria-busy="true" aria-label={isBn ? 'শব্দ লোড হচ্ছে' : 'Loading vocabulary'}>
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#111821] dark:text-slate-400">
          {isBn
            ? 'আপনার অনুসন্ধানের সাথে মিলে এমন কোনো টেকনিক্যাল শব্দ পাওয়া যায়নি।'
            : 'No technical vocabulary items matched your filter criteria.'}
        </div>
      ) : (
        <div className="space-y-3">
          {items.map(({ word, primaryMeaning, firstExample, isFavorite, masteryLevel }) => {
            const isLearned = masteryLevel === 'mastered';
            return (
              <article
                key={word.id}
                className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-display font-bold text-slate-900 dark:text-slate-100 text-base">
                        {word.headword}
                      </span>
                      {word.pronunciation ? (
                        <span className="font-mono text-slate-400">{word.pronunciation}</span>
                      ) : null}
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{word.difficulty}</span>
                      {primaryMeaning?.partOfSpeech ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="italic">{primaryMeaning.partOfSpeech}</span>
                        </>
                      ) : null}
                    </div>

                    <p className="font-reading-bn text-base font-bold text-emerald-800 dark:text-emerald-300">
                      {word.primaryBanglaMeaning}
                    </p>

                    {primaryMeaning?.definition ? (
                      <p className="text-xs text-slate-700 dark:text-slate-300">
                        <span className="font-semibold">{isBn ? 'সংজ্ঞা: ' : 'Definition: '}</span>
                        {primaryMeaning.definition}
                      </p>
                    ) : null}

                    {primaryMeaning?.simpleDefinition ? (
                      <p className="font-reading-bn text-xs text-slate-600 dark:text-slate-400">
                        <span className="font-semibold">{isBn ? 'সহজ অর্থ: ' : 'Simple Meaning: '}</span>
                        {primaryMeaning.simpleDefinition}
                      </p>
                    ) : null}

                    {firstExample?.sentence ? (
                      <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-2.5 dark:border-slate-800/80 dark:bg-slate-900/50">
                        <p className="font-reading-en text-xs font-medium text-slate-800 dark:text-slate-200">
                          "{firstExample.sentence}"
                        </p>
                        {firstExample.banglaTranslation ? (
                          <p className="font-reading-bn mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                            {firstExample.banglaTranslation}
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <PronunciationButton word={word.headword} compact />

                    <button
                      type="button"
                      onClick={() => {
                        void onToggleFavorite(word.id, isFavorite).catch(() => {});
                      }}
                      aria-pressed={isFavorite}
                      aria-label={isFavorite ? (isBn ? 'প্রিয় তালিকা থেকে সরান' : 'Remove from favorites') : (isBn ? 'প্রিয় হিসেবে সংরক্ষণ' : 'Add to favorites')}
                      title={isBn ? 'প্রিয় হিসেবে সংরক্ষণ' : 'Toggle Favorite'}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                        isFavorite
                          ? 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-300'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <Star
                        className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        void onMarkLearned(word.id, isLearned).catch(() => {});
                      }}
                      aria-pressed={isLearned}
                      title={isBn ? 'শেখা সম্পন্ন' : 'Mark Learned'}
                      className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
                        isLearned
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isLearned ? (isBn ? 'শেখা হয়েছে' : 'Learned') : (isBn ? 'শেখা চিহ্ন' : 'Mark')}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination Bar */}
      {pageResult && pageResult.totalPages > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-[#111821]">
          <button
            type="button"
            disabled={!pageResult.hasPreviousPage}
            onClick={() => onUpdateFilter('page', pageResult.page - 1)}
            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isBn ? 'আগের পৃষ্ঠা' : 'Previous'}</span>
          </button>

          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-slate-600 tabular-nums dark:text-slate-300">
              {isBn
                ? `পৃষ্ঠা ${pageResult.page} / ${pageResult.totalPages}`
                : `Page ${pageResult.page} of ${pageResult.totalPages}`}
            </span>

            <select
              value={filter.pageSize}
              onChange={(e) => onUpdateFilter('pageSize', Number(e.target.value))}
              aria-label={isBn ? 'প্রতি পৃষ্ঠায় শব্দ' : 'Words per page'}
              className="h-7 rounded-md border border-slate-200 bg-slate-50 px-2 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value={30}>30 / page</option>
              <option value={40}>40 / page</option>
              <option value={50}>50 / page</option>
            </select>
          </div>

          <button
            type="button"
            disabled={!pageResult.hasNextPage}
            onClick={() => onUpdateFilter('page', pageResult.page + 1)}
            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
          >
            <span>{isBn ? 'পরের পৃষ্ঠা' : 'Next'}</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
