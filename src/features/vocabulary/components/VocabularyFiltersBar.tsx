import { Search, X } from 'lucide-react';
import type {
  Category,
  CategoryGroupName,
  CefrLevel,
  DifficultyLevel,
  PartOfSpeech,
} from '@/src/types/index.ts';
import type {
  VocabularyFilterState,
  VocabularyOverviewMetrics,
  VocabularySortOrder,
  VocabularyUserFilter,
} from '../services/vocabularyExplorer.service.ts';

export interface VocabularyFiltersBarProps {
  filters: VocabularyFilterState;
  categories: readonly Category[];
  metrics: VocabularyOverviewMetrics | undefined;
  onUpdateFilter: <K extends keyof VocabularyFilterState>(
    key: K,
    value: VocabularyFilterState[K]
  ) => void;
  onResetFilters: () => void;
}

const CATEGORY_GROUPS: readonly CategoryGroupName[] = [
  'General English',
  'Academic English',
  'Grammar-related Vocabulary',
  'Technical English',
];

const PART_OF_SPEECH_OPTIONS: readonly { value: PartOfSpeech | 'all'; label: string }[] = [
  { value: 'all', label: 'All Parts of Speech' },
  { value: 'noun', label: 'Noun' },
  { value: 'verb', label: 'Verb' },
  { value: 'adjective', label: 'Adjective' },
  { value: 'adverb', label: 'Adverb' },
  { value: 'preposition', label: 'Preposition' },
  { value: 'conjunction', label: 'Conjunction' },
  { value: 'pronoun', label: 'Pronoun' },
  { value: 'determiner', label: 'Determiner / Number' },
  { value: 'interjection', label: 'Interjection' },
  { value: 'phrase', label: 'Phrase' },
  { value: 'idiom', label: 'Idiom' },
  { value: 'other', label: 'Infinitive / Other' },
];

const DIFFICULTY_OPTIONS: readonly { value: DifficultyLevel | 'all'; label: string }[] = [
  { value: 'all', label: 'All Difficulties' },
  { value: 'beginner', label: 'Beginner' },
  { value: 'elementary', label: 'Elementary' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'upper_intermediate', label: 'Upper Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

const CEFR_OPTIONS: readonly (CefrLevel | 'all')[] = [
  'all',
  'A1',
  'A2',
  'B1',
  'B2',
  'C1',
  'C2',
];

export function VocabularyFiltersBar({
  filters,
  categories,
  metrics,
  onUpdateFilter,
  onResetFilters,
}: VocabularyFiltersBarProps) {
  const userTabs: readonly {
    id: VocabularyUserFilter;
    label: string;
    count?: number;
  }[] = [
    { id: 'all', label: 'All Words', count: metrics?.totalWords },
    { id: 'favorites', label: 'Favorites', count: metrics?.favoritesCount },
    { id: 'learning', label: 'Learning', count: metrics?.learningCount },
    { id: 'learned', label: 'Learned', count: metrics?.learnedCount },
    { id: 'difficult', label: 'Difficult', count: metrics?.difficultCount },
    { id: 'needs_review', label: 'Needs Review', count: metrics?.needsReviewCount },
    { id: 'recent', label: 'Recently Viewed' },
  ];

  const hasActiveFilters =
    filters.searchQuery.trim().length > 0 ||
    filters.categoryId !== 'all' ||
    filters.partOfSpeech !== 'all' ||
    filters.difficulty !== 'all' ||
    filters.cefrLevel !== 'all' ||
    filters.userFilter !== 'all' ||
    filters.sortOrder !== 'az';

  return (
    <section
      aria-label="Search and filter vocabulary"
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821] sm:p-5"
    >
      {/* Search + Sort Row */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={filters.searchQuery}
            onChange={(e) => onUpdateFilter('searchQuery', e.target.value)}
            placeholder="Search English word or বাংলা অর্থ (e.g., Light, সুন্দর, Algorithm)..."
            aria-label="Search vocabulary by English word or Bangla meaning"
            className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:focus:bg-slate-900"
          />
          {filters.searchQuery ? (
            <button
              type="button"
              onClick={() => onUpdateFilter('searchQuery', '')}
              aria-label="Clear search query"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="vocab-sort-select" className="sr-only">
            Sort vocabulary
          </label>
          <select
            id="vocab-sort-select"
            value={filters.sortOrder}
            onChange={(e) => onUpdateFilter('sortOrder', e.target.value as VocabularySortOrder)}
            className="h-11 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="az">Sort: A to Z</option>
            <option value="za">Sort: Z to A</option>
            <option value="difficulty">Sort: Difficulty</option>
            <option value="recent">Sort: Recently Viewed</option>
          </select>

          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex h-11 items-center rounded-lg border border-slate-200 px-3.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              Reset
            </button>
          ) : null}
        </div>
      </div>

      {/* Attribute Filters */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="vocab-category-filter"
            className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400"
          >
            Category
          </label>
          <select
            id="vocab-category-filter"
            value={filters.categoryId}
            onChange={(e) => onUpdateFilter('categoryId', e.target.value)}
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="all">All Categories</option>
            {CATEGORY_GROUPS.map((group) => {
              const groupCats = categories.filter((c) => c.groupName === group);
              if (groupCats.length === 0) {
                return null;
              }
              return (
                <optgroup key={group} label={group}>
                  {groupCats.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </optgroup>
              );
            })}
          </select>
        </div>

        <div>
          <label
            htmlFor="vocab-pos-filter"
            className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400"
          >
            Part of Speech
          </label>
          <select
            id="vocab-pos-filter"
            value={filters.partOfSpeech}
            onChange={(e) =>
              onUpdateFilter('partOfSpeech', e.target.value as PartOfSpeech | 'all')
            }
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {PART_OF_SPEECH_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="vocab-difficulty-filter"
            className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400"
          >
            Difficulty
          </label>
          <select
            id="vocab-difficulty-filter"
            value={filters.difficulty}
            onChange={(e) =>
              onUpdateFilter('difficulty', e.target.value as DifficultyLevel | 'all')
            }
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {DIFFICULTY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="vocab-cefr-filter"
            className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400"
          >
            CEFR Level
          </label>
          <select
            id="vocab-cefr-filter"
            value={filters.cefrLevel}
            onChange={(e) => onUpdateFilter('cefrLevel', e.target.value as CefrLevel | 'all')}
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {CEFR_OPTIONS.map((level) => (
              <option key={level} value={level}>
                {level === 'all' ? 'All CEFR Levels' : level}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Interactive Segmented Scope Controls */}
      <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
        {userTabs.map((tab) => {
          const isActive = filters.userFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onUpdateFilter('userFilter', tab.id)}
              aria-pressed={isActive}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100'
              }`}
            >
              <span>{tab.label}</span>
              {typeof tab.count === 'number' ? (
                <span className="font-mono text-[11px] tabular-nums opacity-85">
                  ({tab.count})
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}
