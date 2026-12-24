import { useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Play,
  Search,
  Upload,
} from 'lucide-react';
import { PronunciationButton } from '@/src/components/index.ts';
import {
  SENTENCE_CATEGORIES,
  SENTENCE_CATEGORY_MAP,
  SENTENCE_GRAMMAR_TOPICS,
} from '@/src/data/sentence-building/index.ts';
import type {
  DifficultyLevel,
  PaginatedResult,
  SentenceCategoryId,
  SentenceExercise,
  SentenceLibraryFilter,
  SentenceLibraryItem,
  SentenceUiLanguage,
} from '@/src/types/index.ts';
import type { SentenceBatchImportSummary } from '../services/sentenceBuilding.service.ts';

interface SentenceLibrarySectionProps {
  uiLanguage: SentenceUiLanguage;
  filter: SentenceLibraryFilter;
  pageResult: PaginatedResult<SentenceLibraryItem> | undefined;
  isImportingBatch: boolean;
  onUpdateFilter: <K extends keyof SentenceLibraryFilter>(
    key: K,
    value: SentenceLibraryFilter[K]
  ) => void;
  onToggleSaved: (sentenceId: string) => Promise<boolean>;
  onToggleLearned: (sentenceId: string) => Promise<boolean>;
  onPracticeSingle: (exercise: SentenceExercise) => void;
  onPracticeFiltered: (exercises: readonly SentenceExercise[]) => void;
  onImportBatch: (rawJson: string) => Promise<SentenceBatchImportSummary>;
}

export function SentenceLibrarySection({
  uiLanguage,
  filter,
  pageResult,
  isImportingBatch,
  onUpdateFilter,
  onToggleSaved,
  onToggleLearned,
  onPracticeSingle,
  onPracticeFiltered,
  onImportBatch,
}: SentenceLibrarySectionProps) {
  const isBn = uiLanguage === 'bn';
  const [showImportPanel, setShowImportPanel] = useState(false);
  const [jsonInput, setJsonInput] = useState('');
  const [importResult, setImportResult] = useState<SentenceBatchImportSummary | null>(null);

  const items = pageResult?.items ?? [];

  const handleImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jsonInput.trim()) return;
    const summary = await onImportBatch(jsonInput);
    setImportResult(summary);
    if (summary.insertedCount > 0 && summary.errors.length === 0) {
      setJsonInput('');
    }
  };

  return (
    <div className="space-y-5">
      {/* Search & Indexed Filters */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              {isBn ? 'বাক্য ভান্ডার ও অনুসন্ধান' : 'Sentence Library & Search'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {pageResult
                ? isBn
                  ? `মোট ${pageResult.total.toLocaleString()}টি বাক্য পাওয়া গেছে · পৃষ্ঠা ${pageResult.page}/${pageResult.totalPages}`
                  : `${pageResult.total.toLocaleString()} matching sentences · Page ${pageResult.page} of ${pageResult.totalPages}`
                : isBn
                  ? 'বাক্য লোড হচ্ছে...'
                  : 'Loading sentences...'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {items.length > 0 ? (
              <button
                type="button"
                onClick={() => onPracticeFiltered(items.map((i) => i.exercise))}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isBn ? `এই পৃষ্ঠার ${items.length}টি অনুশীলন` : `Practice These ${items.length}`}
                </span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => setShowImportPanel((prev) => !prev)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isBn ? 'JSON বাক্য যুক্ত করুন' : 'Batch Import JSON'}</span>
            </button>
          </div>
        </div>

        {/* Filter Inputs */}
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
              placeholder={
                isBn
                  ? 'বাংলা, ইংরেজি বা শব্দ খুঁজুন...'
                  : 'Search Bangla, English, or keyword...'
              }
              aria-label={isBn ? 'বাক্য অনুসন্ধান' : 'Search sentences'}
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <select
            aria-label={isBn ? 'বিভাগ ফিল্টার' : 'Category filter'}
            value={filter.categoryId}
            onChange={(e) =>
              onUpdateFilter('categoryId', e.target.value as SentenceCategoryId | 'all')
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="all">{isBn ? 'সব বিভাগ (৬টি)' : 'All Categories'}</option>
            {SENTENCE_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {isBn ? cat.titleBn : cat.titleEn}
              </option>
            ))}
          </select>

          <select
            aria-label={isBn ? 'স্তর ফিল্টার' : 'Difficulty filter'}
            value={filter.difficulty}
            onChange={(e) =>
              onUpdateFilter('difficulty', e.target.value as DifficultyLevel | 'all')
            }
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
            aria-label={isBn ? 'ব্যাকরণ টপিক ফিল্টার' : 'Grammar topic filter'}
            value={filter.grammarTopic}
            onChange={(e) => onUpdateFilter('grammarTopic', e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="all">{isBn ? 'সব ব্যাকরণ টপিক' : 'All Grammar Topics'}</option>
            {SENTENCE_GRAMMAR_TOPICS.map((topic) => (
              <option key={topic} value={topic}>
                {topic}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={filter.savedOnly}
              onChange={(e) => onUpdateFilter('savedOnly', e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-emerald-700"
            />
            <span>{isBn ? 'শুধু সংরক্ষিত বাক্য' : 'Saved Only'}</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={filter.learnedOnly}
              onChange={(e) => onUpdateFilter('learnedOnly', e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-emerald-700"
            />
            <span>{isBn ? 'শুধু শেখা বাক্য' : 'Learned Only'}</span>
          </label>
        </div>

        {/* Expandable Batch JSON Importer */}
        {showImportPanel ? (
          <form
            onSubmit={(e) => void handleImportSubmit(e)}
            className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60"
          >
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              {isBn
                ? 'নতুন বাক্য JSON অ্যারে হিসেবে যুক্ত করুন (১,০০০ থেকে ১০,০০০+ বাক্যে সম্প্রসারণযোগ্য)'
                : 'Import Custom Sentence Pack (JSON array — scales seamlessly to 10,000+ IndexedDB items)'}
            </p>
            <textarea
              rows={4}
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              placeholder='[{"cat":"daily_life","diff":"beginner","gTopic":"Present Simple","bn":"আমি বই পড়ি।","en":"I read books.","struct":"Subject + V1 + Object","expBn":"দৈনন্দিন অভ্যাস।","hintBn":"পড়া = read","vocab":[["read","পড়া","verb"]]}]'
              className="font-mono w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-[#111821] dark:text-slate-100"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="submit"
                disabled={isImportingBatch || !jsonInput.trim()}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 dark:bg-emerald-600"
              >
                {isImportingBatch
                  ? isBn
                    ? 'যুক্ত হচ্ছে...'
                    : 'Importing...'
                  : isBn
                    ? 'ডেটাবেসে সংরক্ষণ করুন'
                    : 'Import Into Library'}
              </button>
              {importResult ? (
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  Inserted: <strong>{importResult.insertedCount}</strong> · Skipped duplicates:{' '}
                  <strong>{importResult.skippedCount}</strong>
                  {importResult.errors.length > 0
                    ? ` · Errors: ${importResult.errors[0]}`
                    : ''}
                </p>
              ) : null}
            </div>
          </form>
        ) : null}
      </section>

      {/* Sentence Cards */}
      {items.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#111821] dark:text-slate-400">
          {isBn
            ? 'এই ফিল্টারের সাথে মিলে এমন কোনো বাক্য পাওয়া যায়নি।'
            : 'No sentences matched the selected filters.'}
        </div>
      ) : (
        <div className="space-y-3">
          {items.map(({ exercise, isSaved, isLearned, accuracyPercent }) => {
            const cat = SENTENCE_CATEGORY_MAP[exercise.categoryId];
            return (
              <article
                key={exercise.id}
                className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium text-emerald-700 dark:text-emerald-400">
                        {isBn ? cat.titleBn : cat.titleEn}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{exercise.difficulty.replace('_', ' ')}</span>
                      <span aria-hidden="true">·</span>
                      <span>{exercise.grammarTopic}</span>
                      {accuracyPercent !== null ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums font-medium text-slate-700 dark:text-slate-300">
                            {accuracyPercent}%
                          </span>
                        </>
                      ) : null}
                    </div>

                    <p className="font-reading-bn text-base font-bold text-slate-900 dark:text-slate-100">
                      {exercise.bangla}
                    </p>
                    <p className="font-reading-en text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                      {exercise.english}
                    </p>
                    <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      {exercise.structure}
                    </p>
                    <p className="font-reading-bn text-xs text-slate-600 dark:text-slate-300">
                      {exercise.explanationBn}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <PronunciationButton word={exercise.english} compact />

                    <button
                      type="button"
                      onClick={() => void onToggleSaved(exercise.id)}
                      aria-pressed={isSaved}
                      title={isBn ? 'সংরক্ষণ করুন' : 'Save sentence'}
                      className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium ${
                        isSaved
                          ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-300'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => void onToggleLearned(exercise.id)}
                      aria-pressed={isLearned}
                      title={isBn ? 'শেখা হিসেবে চিহ্নিত করুন' : 'Mark learned'}
                      className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium ${
                        isLearned
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onPracticeSingle(exercise)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
                    >
                      <Play className="h-3 w-3" aria-hidden="true" />
                      <span>{isBn ? 'লিখুন' : 'Practice'}</span>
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
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-[#111821]">
          <button
            type="button"
            disabled={!pageResult.hasPreviousPage}
            onClick={() => onUpdateFilter('page', pageResult.page - 1)}
            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isBn ? 'আগের পৃষ্ঠা' : 'Previous'}</span>
          </button>

          <span className="text-xs font-medium text-slate-600 tabular-nums dark:text-slate-300">
            {isBn
              ? `পৃষ্ঠা ${pageResult.page} / ${pageResult.totalPages}`
              : `Page ${pageResult.page} of ${pageResult.totalPages}`}
          </span>

          <button
            type="button"
            disabled={!pageResult.hasNextPage}
            onClick={() => onUpdateFilter('page', pageResult.page + 1)}
            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span>{isBn ? 'পরের পৃষ্ঠা' : 'Next'}</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
