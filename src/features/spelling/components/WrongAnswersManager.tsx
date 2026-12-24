import { useEffect, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { PronunciationButton } from '@/src/components/index.ts';
import type {
  Category,
  PaginatedResult,
  SpellingDataOperationResult,
  SpellingUiLanguage,
  WrongAnswersDateFilter,
  WrongAnswersFilterState,
  WrongWordListItem,
} from '@/src/types/index.ts';
import { SpellingConfirmDialog } from './SpellingConfirmDialog.tsx';

export interface WrongAnswersManagerProps {
  wrongWordsResult: PaginatedResult<WrongWordListItem> | undefined;
  categories: readonly Category[];
  filters: WrongAnswersFilterState;
  isLoading: boolean;
  isBusy: boolean;
  totalVocabularyCount: number;
  uiLanguage: SpellingUiLanguage;
  onUpdateFilter: <K extends keyof WrongAnswersFilterState>(
    key: K,
    value: WrongAnswersFilterState[K]
  ) => void;
  onResetFilters: () => void;
  onPracticeWrongWords: (specificWordIds?: readonly string[]) => void;
  onResolveWord: (wordId: string) => void;
  onToggleSaveWord: (wordId: string) => Promise<boolean>;
  onDeleteWords: (wordIds: readonly string[]) => Promise<SpellingDataOperationResult>;
  onClearAllWrongAnswers: () => Promise<SpellingDataOperationResult>;
  onOfferBackup: () => Promise<void>;
}

const DATE_OPTIONS: Array<{ value: WrongAnswersDateFilter; labelEn: string; labelBn: string }> = [
  { value: 'all', labelEn: 'All Dates', labelBn: 'সব তারিখ' },
  { value: 'today', labelEn: 'Today', labelBn: 'আজ' },
  { value: '7d', labelEn: 'Last 7 Days', labelBn: 'গত ৭ দিন' },
  { value: '30d', labelEn: 'Last 30 Days', labelBn: 'গত ৩০ দিন' },
];

type PendingDeleteAction =
  | { type: 'single'; wordId: string; headword: string }
  | { type: 'selected'; wordIds: string[] }
  | { type: 'clear_all' }
  | null;

export function WrongAnswersManager({
  wrongWordsResult,
  categories,
  filters,
  isLoading,
  isBusy,
  totalVocabularyCount,
  uiLanguage,
  onUpdateFilter,
  onResetFilters,
  onPracticeWrongWords,
  onResolveWord,
  onToggleSaveWord,
  onDeleteWords,
  onClearAllWrongAnswers,
  onOfferBackup,
}: WrongAnswersManagerProps) {
  const isBn = uiLanguage === 'bn';
  const items = wrongWordsResult?.items ?? [];
  const total = wrongWordsResult?.total ?? 0;

  const [selectedWordIds, setSelectedWordIds] = useState<string[]>([]);
  const [pendingDelete, setPendingDelete] = useState<PendingDeleteAction>(null);
  const [statusFeedback, setStatusFeedback] = useState<SpellingDataOperationResult | null>(null);

  // Keep selected IDs tidy if records are removed from current dataset
  useEffect(() => {
    const visibleSet = new Set((wrongWordsResult?.items ?? []).map((i) => i.wordId));
    setSelectedWordIds((prev) => {
      const next = prev.filter((id) => visibleSet.has(id));
      return next.length === prev.length ? prev : next;
    });
  }, [wrongWordsResult?.items]);

  const toggleSelectOne = (wordId: string) => {
    setSelectedWordIds((prev) =>
      prev.includes(wordId) ? prev.filter((id) => id !== wordId) : [...prev, wordId]
    );
  };

  const allOnPageSelected =
    items.length > 0 && items.every((item) => selectedWordIds.includes(item.wordId));

  const handleToggleSelectPage = () => {
    if (allOnPageSelected) {
      const pageSet = new Set(items.map((i) => i.wordId));
      setSelectedWordIds((prev) => prev.filter((id) => !pageSet.has(id)));
    } else {
      const merged = new Set([...selectedWordIds, ...items.map((i) => i.wordId)]);
      setSelectedWordIds(Array.from(merged));
    }
  };

  const handleExecutePendingDelete = async () => {
    if (!pendingDelete) {
      return;
    }

    let result: SpellingDataOperationResult;
    if (pendingDelete.type === 'single') {
      result = await onDeleteWords([pendingDelete.wordId]);
    } else if (pendingDelete.type === 'selected') {
      result = await onDeleteWords(pendingDelete.wordIds);
    } else {
      result = await onClearAllWrongAnswers();
    }

    setStatusFeedback(result);
    if (result.ok) {
      setSelectedWordIds([]);
      setPendingDelete(null);
    }
  };

  const hasActiveFilters =
    filters.searchQuery.trim().length > 0 ||
    filters.categoryId !== 'all' ||
    filters.dateFilter !== 'all' ||
    filters.includeResolved;

  return (
    <section
      aria-label="Wrong answers manager"
      className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111821]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            {isBn ? 'ভুল উত্তর ব্যবস্থাপক (Wrong Answers Manager)' : 'Wrong Answers Manager'}
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {isBn
              ? 'ভুল বানানগুলো খুঁজুন, বিভাগ ও তারিখ অনুযায়ী ফিল্টার করুন, পুনরায় অনুশীলন করুন অথবা নিরাপদে মুছে ফেলুন।'
              : 'Search misspelled words by English or Bangla, filter by category and date, practice targeted sets, or safely remove records.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isLoading || items.length === 0 || isBusy}
            onClick={() =>
              onPracticeWrongWords(
                selectedWordIds.length > 0 ? selectedWordIds : undefined
              )
            }
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-emerald-600 dark:hover:bg-emerald-500 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {selectedWordIds.length > 0
                ? isBn
                  ? `নির্বাচিত ${selectedWordIds.length}টি অনুশীলন করুন`
                  : `Practice Selected (${selectedWordIds.length})`
                : isBn
                  ? 'ভুল শব্দগুলো অনুশীলন করুন'
                  : 'Practice Wrong Words'}
            </span>
          </button>

          <button
            type="button"
            disabled={isLoading || total === 0 || isBusy}
            onClick={() => setPendingDelete({ type: 'clear_all' })}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300 dark:hover:bg-rose-950/50 whitespace-nowrap"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isBn ? 'সব ভুল ইতিহাস মুছুন' : 'Clear All Wrong Answers'}</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {statusFeedback ? (
        <div
          role={statusFeedback.ok ? 'status' : 'alert'}
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
            statusFeedback.ok
              ? 'border-emerald-200 bg-emerald-50/80 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200'
              : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200'
          }`}
        >
          <span>{isBn ? statusFeedback.messageBn : statusFeedback.messageEn}</span>
          <button
            type="button"
            onClick={() => setStatusFeedback(null)}
            className="shrink-0 underline opacity-80 hover:opacity-100"
          >
            {isBn ? 'বন্ধ' : 'Dismiss'}
          </button>
        </div>
      ) : null}

      {/* Search & Filters */}
      <div className="grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={filters.searchQuery}
            onChange={(e) => onUpdateFilter('searchQuery', e.target.value)}
            placeholder={
              isBn
                ? 'ইংরেজি বা বাংলা অর্থ দিয়ে খুঁজুন...'
                : 'Search English word, Bangla meaning, or typed answer...'
            }
            aria-label="Search wrong answers"
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={filters.categoryId}
            onChange={(e) => onUpdateFilter('categoryId', e.target.value)}
            aria-label="Filter wrong answers by category"
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="all">{isBn ? 'সব বিভাগ' : 'All Categories'}</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={filters.dateFilter}
            onChange={(e) =>
              onUpdateFilter('dateFilter', e.target.value as WrongAnswersDateFilter)
            }
            aria-label="Filter wrong answers by date"
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {DATE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {isBn ? opt.labelBn : opt.labelEn}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between gap-2 md:col-span-2">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={filters.includeResolved}
              onChange={(e) => onUpdateFilter('includeResolved', e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-emerald-700"
            />
            <span>{isBn ? 'সমাধানসহ' : 'Include resolved'}</span>
          </label>
        </div>
      </div>

      {/* Multi-Select Toolbar */}
      {items.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900/40">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={allOnPageSelected}
                onChange={handleToggleSelectPage}
                className="h-4 w-4 rounded border-slate-300 accent-emerald-700"
              />
              <span>{isBn ? 'এই পৃষ্ঠার সব নির্বাচন' : 'Select all on page'}</span>
            </label>
            <span className="tabular-nums text-slate-500 dark:text-slate-400">
              {isBn ? `মোট ${total}টি রেকর্ড` : `${total} matching records`}
            </span>
          </div>

          {selectedWordIds.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isBusy}
                onClick={() =>
                  setPendingDelete({ type: 'selected', wordIds: selectedWordIds })
                }
                className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-45 dark:border-rose-900/60 dark:bg-slate-900 dark:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isBn
                    ? `নির্বাচিত ${selectedWordIds.length}টি মুছুন`
                    : `Delete Selected (${selectedWordIds.length})`}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedWordIds([])}
                className="text-xs text-slate-500 underline hover:text-slate-800 dark:text-slate-400"
              >
                {isBn ? 'বাছাই বাতিল' : 'Clear selection'}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Records List */}
      {isLoading ? (
        <div className="space-y-2.5">
          <div className="h-20 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60" />
          <div className="h-20 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60" />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-6 text-center text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-300">
          <p className="font-medium text-slate-800 dark:text-slate-200">
            {hasActiveFilters
              ? isBn
                ? 'এই ফিল্টার অনুযায়ী কোনো ভুল শব্দ পাওয়া যায়নি।'
                : 'No wrong-answer records matched your search or filters.'
              : isBn
                ? 'বর্তমানে কোনো ভুল শব্দের রেকর্ড নেই।'
                : 'No wrong words recorded yet — words misspelled in sessions will appear here.'}
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 underline dark:text-emerald-400"
            >
              {isBn ? 'ফিল্টার রিসেট করুন' : 'Reset filters'}
            </button>
          ) : null}
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map((item) => {
              const isSelected = selectedWordIds.includes(item.wordId);
              const dateLabel = new Date(item.lastOccurredAt).toLocaleDateString();

              return (
                <div
                  key={item.mistakeId}
                  className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-50/40 dark:border-emerald-500/80 dark:bg-emerald-950/20'
                      : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-900/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectOne(item.wordId)}
                        aria-label={`Select ${item.headword}`}
                        className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 accent-emerald-700"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-reading-en text-base font-bold text-slate-900 dark:text-slate-100">
                            {item.headword}
                          </span>
                          <span className="text-xs font-semibold tabular-nums text-rose-700 dark:text-rose-400">
                            {item.errorCount}{' '}
                            {isBn
                              ? 'বার ভুল'
                              : item.errorCount === 1
                                ? 'mistake'
                                : 'mistakes'}
                          </span>
                          {item.resolved ? (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              {isBn ? 'সমাধান' : 'Resolved'}
                            </span>
                          ) : null}
                        </div>

                        <p
                          className="mt-1 font-reading-bn text-sm text-slate-700 dark:text-slate-300"
                          lang="bn"
                        >
                          {item.primaryBanglaMeaning}
                        </p>

                        {item.banglaPronunciation ? (
                          <p
                            className="mt-0.5 font-reading-bn text-xs text-slate-500 dark:text-slate-400"
                            lang="bn"
                          >
                            উচ্চারণ: {item.banglaPronunciation}
                          </p>
                        ) : null}

                        <div className="mt-1.5 space-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {item.lastWrongAnswer ? (
                            <p>
                              {isBn ? 'আপনার ভুল উত্তর:' : 'Your incorrect answer:'}{' '}
                              <span className="font-reading-en font-medium line-through text-rose-700 dark:text-rose-400">
                                {item.lastWrongAnswer}
                              </span>
                            </p>
                          ) : null}
                          <p className="tabular-nums">
                            {dateLabel}
                            {item.categoryNames.length > 0
                              ? ` · ${item.categoryNames.slice(0, 2).join(', ')}`
                              : ''}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => void onToggleSaveWord(item.wordId)}
                        title={
                          item.isSaved
                            ? isBn
                              ? 'ব্যক্তিগত তালিকা থেকে সরান'
                              : 'Remove from Personal Word List'
                            : isBn
                              ? 'ব্যক্তিগত তালিকায় সংরক্ষণ করুন'
                              : 'Save to Personal Word List'
                        }
                        aria-label={
                          item.isSaved ? 'Remove from personal list' : 'Save to personal list'
                        }
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                          item.isSaved
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400'
                            : 'border-slate-200 bg-white text-slate-400 hover:text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        <Bookmark
                          className={`h-3.5 w-3.5 ${item.isSaved ? 'fill-current' : ''}`}
                          aria-hidden="true"
                        />
                      </button>

                      <PronunciationButton
                        compact
                        word={item.headword}
                        sourceId={`wrong-mgr-${item.wordId}`}
                      />
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3 dark:border-slate-800">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onPracticeWrongWords([item.wordId])}
                        className="inline-flex min-h-8 items-center rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        {isBn ? 'অনুশীলন' : 'Practice'}
                      </button>

                      {!item.resolved ? (
                        <button
                          type="button"
                          onClick={() => onResolveWord(item.wordId)}
                          className="inline-flex min-h-8 items-center rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-900 dark:text-emerald-400 dark:hover:bg-slate-800"
                        >
                          {isBn ? 'সমাধান চিহ্নিত' : 'Resolve'}
                        </button>
                      ) : null}
                    </div>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        setPendingDelete({
                          type: 'single',
                          wordId: item.wordId,
                          headword: item.headword,
                        })
                      }
                      aria-label={`Remove ${item.headword} from wrong answers`}
                      className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-rose-200/80 bg-white px-2.5 text-xs font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-45 dark:border-rose-900/50 dark:bg-slate-900 dark:text-rose-400 dark:hover:bg-rose-950/30"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isBn ? 'মুছুন' : 'Remove'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {wrongWordsResult && wrongWordsResult.totalPages > 1 ? (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="tabular-nums">
                Page {wrongWordsResult.page} of {wrongWordsResult.totalPages} ({total}{' '}
                {isBn ? 'টি রেকর্ড' : 'records'})
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!wrongWordsResult.hasPreviousPage}
                  onClick={() => onUpdateFilter('page', wrongWordsResult.page - 1)}
                  className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 font-medium text-slate-700 disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isBn ? 'পূর্ববর্তী' : 'Prev'}</span>
                </button>
                <button
                  type="button"
                  disabled={!wrongWordsResult.hasNextPage}
                  onClick={() => onUpdateFilter('page', wrongWordsResult.page + 1)}
                  className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 font-medium text-slate-700 disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <span>{isBn ? 'পরবর্তী' : 'Next'}</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : null}
        </>
      )}

      {/* Confirmation Dialog */}
      <SpellingConfirmDialog
        isOpen={pendingDelete !== null}
        uiLanguage={uiLanguage}
        titleEn={
          pendingDelete?.type === 'single'
            ? `Remove "${pendingDelete.headword}" from Wrong Answers?`
            : pendingDelete?.type === 'selected'
              ? `Delete ${pendingDelete.wordIds.length} Selected Wrong-Answer Records?`
              : 'Clear All Spelling Wrong-Answer History?'
        }
        titleBn={
          pendingDelete?.type === 'single'
            ? `"${pendingDelete.headword}" ভুল উত্তর তালিকা থেকে মুছবেন?`
            : pendingDelete?.type === 'selected'
              ? `নির্বাচিত ${pendingDelete.wordIds.length}টি ভুল উত্তরের রেকর্ড মুছবেন?`
              : 'সব ভুল উত্তরের ইতিহাস মুছে ফেলবেন?'
        }
        descriptionEn={
          pendingDelete?.type === 'clear_all'
            ? 'This permanently removes all spelling wrong-answer records. Your accuracy stats, session history, and vocabulary remain untouched.'
            : 'This removes the selected wrong-answer entry from your revision list without affecting vocabulary or unrelated modules.'
        }
        descriptionBn={
          pendingDelete?.type === 'clear_all'
            ? 'এতে সব বানান ভুল উত্তরের রেকর্ড মুছে যাবে। তবে বানান অগ্রগতি, সেশন ইতিহাস এবং শব্দভান্ডার সুরক্ষিত থাকবে।'
            : 'এতে নির্বাচিত ভুল উত্তরের রেকর্ড মুছে যাবে, তবে মূল শব্দভান্ডার বা অন্য কোনো মডিউলের ক্ষতি হবে না।'
        }
        itemsToDelete={
          pendingDelete?.type === 'single'
            ? [
                {
                  labelEn: `Wrong-answer record for "${pendingDelete.headword}"`,
                  labelBn: `"${pendingDelete.headword}"-এর ভুল উত্তরের রেকর্ড`,
                  count: 1,
                },
              ]
            : pendingDelete?.type === 'selected'
              ? [
                  {
                    labelEn: 'Selected spelling wrong-answer records',
                    labelBn: 'নির্বাচিত বানান ভুল উত্তরের রেকর্ড',
                    count: pendingDelete.wordIds.length,
                  },
                ]
              : [
                  {
                    labelEn: 'All saved spelling wrong-answer records',
                    labelBn: 'সংরক্ষিত সব বানান ভুল উত্তরের রেকর্ড',
                    count: total,
                  },
                ]
        }
        protectedItems={[
          {
            labelEn: `Oxford 3000 & OrvyDB vocabulary (${totalVocabularyCount.toLocaleString()} words)`,
            labelBn: `Oxford 3000 ও মূল শব্দভান্ডার (${totalVocabularyCount.toLocaleString()} শব্দ)`,
          },
          {
            labelEn: 'Spelling session history & Reading / Listening / Vocabulary data',
            labelBn: 'বানান সেশন ইতিহাস এবং Reading / Listening / Vocabulary ডেটা',
          },
        ]}
        confirmLabelEn={
          pendingDelete?.type === 'clear_all'
            ? 'Clear All Wrong Answers'
            : 'Confirm Removal'
        }
        confirmLabelBn={
          pendingDelete?.type === 'clear_all' ? 'সব ভুল উত্তর মুছুন' : 'মুছে ফেলুন'
        }
        variant={pendingDelete?.type === 'clear_all' ? 'danger' : 'warning'}
        isProcessing={isBusy}
        onOfferBackup={onOfferBackup}
        onConfirm={handleExecutePendingDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </section>
  );
}
