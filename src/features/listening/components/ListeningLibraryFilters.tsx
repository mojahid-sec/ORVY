import { RotateCcw, Search } from 'lucide-react';
import {
  LISTENING_CATEGORIES,
  LISTENING_PRACTICE_MODE_META,
} from '@/src/data/listening/registry.ts';
import type {
  ListeningCategorySlug,
  ListeningDifficultyLevel,
  ListeningFilterState,
  ListeningPracticeMode,
} from '@/src/types/index.ts';

export interface ListeningLibraryFiltersProps {
  filters: ListeningFilterState;
  onUpdateFilter: <K extends keyof ListeningFilterState>(
    key: K,
    value: ListeningFilterState[K]
  ) => void;
  onResetFilters: () => void;
}

const DIFFICULTY_OPTIONS: Array<{ value: ListeningDifficultyLevel | 'all'; label: string }> = [
  { value: 'all', label: 'All Levels' },
  { value: 'beginner', label: 'Beginner' },
  { value: 'elementary', label: 'Elementary' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

const PRACTICE_MODE_OPTIONS: Array<{ value: ListeningPracticeMode | 'all'; label: string }> = [
  { value: 'all', label: 'All Practice Modes' },
  {
    value: 'listen_and_understand',
    label: LISTENING_PRACTICE_MODE_META.listen_and_understand.label,
  },
  {
    value: 'listen_and_choose',
    label: LISTENING_PRACTICE_MODE_META.listen_and_choose.label,
  },
  {
    value: 'listen_and_fill_blank',
    label: LISTENING_PRACTICE_MODE_META.listen_and_fill_blank.label,
  },
  {
    value: 'listen_and_type',
    label: LISTENING_PRACTICE_MODE_META.listen_and_type.label,
  },
  {
    value: 'listen_and_identify',
    label: LISTENING_PRACTICE_MODE_META.listen_and_identify.label,
  },
];

const PROGRESS_OPTIONS: Array<{
  value: ListeningFilterState['progressFilter'];
  label: string;
}> = [
  { value: 'all', label: 'All Exercises' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'difficult', label: 'Marked Difficult' },
  { value: 'repeated', label: 'Repeated Practice' },
  { value: 'not_started', label: 'Not Started' },
];

export function ListeningLibraryFilters({
  filters,
  onUpdateFilter,
  onResetFilters,
}: ListeningLibraryFiltersProps) {
  const hasActiveFilters =
    filters.searchQuery.trim().length > 0 ||
    filters.categorySlug !== 'all' ||
    filters.difficulty !== 'all' ||
    filters.practiceMode !== 'all' ||
    filters.progressFilter !== 'all';

  return (
    <section
      aria-label="Listening library filters"
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]"
    >
      <div className="grid gap-3 md:grid-cols-12">
        {/* Search English or Bangla */}
        <div className="relative md:col-span-4">
          <label htmlFor="listening-search-input" className="sr-only">
            Search listening exercises in English or Bangla
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="listening-search-input"
            type="search"
            value={filters.searchQuery}
            onChange={(e) => onUpdateFilter('searchQuery', e.target.value)}
            placeholder="Search listening topics (English or বাংলা)..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>

        {/* Difficulty */}
        <div className="md:col-span-2">
          <label htmlFor="listening-difficulty-select" className="sr-only">
            Filter by difficulty
          </label>
          <select
            id="listening-difficulty-select"
            value={filters.difficulty}
            onChange={(e) =>
              onUpdateFilter('difficulty', e.target.value as ListeningDifficultyLevel | 'all')
            }
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {DIFFICULTY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Practice Mode */}
        <div className="md:col-span-3">
          <label htmlFor="listening-mode-select" className="sr-only">
            Filter by practice mode
          </label>
          <select
            id="listening-mode-select"
            value={filters.practiceMode}
            onChange={(e) =>
              onUpdateFilter(
                'practiceMode',
                e.target.value as ListeningPracticeMode | 'all'
              )
            }
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {PRACTICE_MODE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Progress */}
        <div className="md:col-span-2">
          <label htmlFor="listening-progress-select" className="sr-only">
            Filter by listening status
          </label>
          <select
            id="listening-progress-select"
            value={filters.progressFilter}
            onChange={(e) =>
              onUpdateFilter(
                'progressFilter',
                e.target.value as ListeningFilterState['progressFilter']
              )
            }
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {PROGRESS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Reset */}
        <div className="md:col-span-1 flex items-center">
          <button
            type="button"
            onClick={onResetFilters}
            disabled={!hasActiveFilters}
            title="Reset listening filters"
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="md:sr-only">Reset</span>
          </button>
        </div>
      </div>

      {/* Category Filter Buttons (All 15 Open Categories) */}
      <div className="space-y-1.5">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Listening Categories (all 15 unlocked from beginner to advanced)
        </p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Listening categories">
          <button
            type="button"
            onClick={() => onUpdateFilter('categorySlug', 'all')}
            aria-pressed={filters.categorySlug === 'all'}
            className={`min-h-8 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              filters.categorySlug === 'all'
                ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            All Categories
          </button>

          {LISTENING_CATEGORIES.map((category) => {
            const isActive = filters.categorySlug === category.slug;
            return (
              <button
                key={category.slug}
                type="button"
                onClick={() =>
                  onUpdateFilter('categorySlug', category.slug as ListeningCategorySlug)
                }
                aria-pressed={isActive}
                className={`min-h-8 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {category.name}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
