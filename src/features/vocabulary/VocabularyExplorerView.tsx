import { useState } from 'react';
import { ChevronLeft, ChevronRight, Database, FileSpreadsheet, RefreshCw } from 'lucide-react';
import { DatasetImportExportModal } from './components/DatasetImportExportModal.tsx';
import { PronunciationControlsBar } from './components/PronunciationControlsBar.tsx';
import { VocabularyFiltersBar } from './components/VocabularyFiltersBar.tsx';
import { VocabularyWordCard } from './components/VocabularyWordCard.tsx';
import { WordDetailModal } from './components/WordDetailModal.tsx';
import { useVocabularyExplorer } from './hooks/useVocabularyExplorer.ts';

export function VocabularyExplorerView() {
  const [importModalOpen, setImportModalOpen] = useState(false);

  const {
    filters,
    isSeeding,
    seedError,
    actionError,
    clearActionError,
    oxfordSyncState,
    retryOxfordSync,
    categories,
    metrics,
    recentWords,
    pageResult,
    isLoadingPage,
    pageError,
    selectedWordId,
    selectedDetail,
    isLoadingDetail,
    updateFilter,
    resetFilters,
    openWordDetail,
    closeWordDetail,
    handleToggleFavorite,
    handleSetMastery,
    handleToggleDifficult,
    handleSetReviewStatus,
    handleSaveNote,
    handleDeleteNote,
    handleUpdateTranslation,
  } = useVocabularyExplorer();

  const activeError = seedError ?? pageError ?? actionError;
  const totalWords = pageResult?.total ?? 0;
  const currentPage = pageResult?.page ?? 1;
  const totalPages = pageResult?.totalPages ?? 1;
  const rangeStart = totalWords === 0 ? 0 : (currentPage - 1) * filters.pageSize + 1;
  const rangeEnd = Math.min(currentPage * filters.pageSize, totalWords);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821] sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>English & বাংলা Vocabulary Database</span>
            {metrics ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{metrics.totalWords} words</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{metrics.totalCategories} categories</span>
              </>
            ) : null}
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Vocabulary Explorer
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Search English words or Bangla meanings, explore context-specific definitions, and track
            your personal mastery.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setImportModalOpen(true)}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 whitespace-nowrap shrink-0 self-start sm:self-center"
        >
          <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
          <span>Import / Export JSON</span>
        </button>
      </section>

      {/* Oxford 3000 Background Sync Progress / Error */}
      {oxfordSyncState.isSyncing ? (
        <section
          aria-live="polite"
          aria-label="Oxford 3000 vocabulary synchronization progress"
          className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 dark:border-emerald-900/60 dark:bg-emerald-950/30"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-emerald-900 dark:text-emerald-200">
              Syncing Oxford 3000™ A1–B2 vocabulary
              {oxfordSyncState.currentChunkLabel ? ` · ${oxfordSyncState.currentChunkLabel}` : ''}
            </span>
            <span className="font-mono tabular-nums text-emerald-800 dark:text-emerald-300">
              {oxfordSyncState.completedChunks} / {oxfordSyncState.totalChunks} parts
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-emerald-200/70 dark:bg-emerald-900/60">
            <div
              className="h-full rounded-full bg-emerald-700 transition-all duration-300 dark:bg-emerald-500"
              style={{
                width: `${
                  oxfordSyncState.totalChunks > 0
                    ? Math.round(
                        (oxfordSyncState.completedChunks / oxfordSyncState.totalChunks) * 100
                      )
                    : 0
                }%`,
              }}
            />
          </div>
        </section>
      ) : oxfordSyncState.error ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200"
        >
          <span>
            Oxford 3000™ sync paused ({oxfordSyncState.completedChunks}/
            {oxfordSyncState.totalChunks} parts saved): {oxfordSyncState.error}
          </span>
          <button
            type="button"
            onClick={() => void retryOxfordSync(false)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 font-semibold text-rose-800 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-200 dark:hover:bg-rose-900"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Resume Sync</span>
          </button>
        </div>
      ) : null}

      {/* Recently Viewed Strip */}
      {recentWords.length > 0 ? (
        <section
          aria-label="Recently viewed words"
          className="flex flex-wrap items-center gap-2 text-xs"
        >
          <span className="font-medium text-slate-500 dark:text-slate-400">Recently viewed:</span>
          {recentWords.map((word) => (
            <button
              key={word.id}
              type="button"
              onClick={() => void openWordDetail(word.id)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 transition-colors hover:border-emerald-600 hover:text-emerald-700 dark:border-slate-800 dark:bg-[#111821] dark:text-slate-200 dark:hover:border-emerald-500 dark:hover:text-emerald-400"
            >
              {word.headword}
            </button>
          ))}
        </section>
      ) : null}

      {/* Audio Pronunciation Accent & Controls */}
      <PronunciationControlsBar />

      {/* Search & Multi-Facet Filter Controls */}
      <VocabularyFiltersBar
        filters={filters}
        categories={categories}
        metrics={metrics}
        onUpdateFilter={updateFilter}
        onResetFilters={resetFilters}
      />

      {activeError ? (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200"
        >
          <span>{activeError}</span>
          {actionError && !seedError && !pageError ? (
            <button
              type="button"
              onClick={clearActionError}
              className="rounded px-2 py-1 text-xs font-semibold hover:bg-rose-100 dark:hover:bg-rose-900/40"
            >
              Dismiss
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Paginated Results */}
      {isLoadingPage ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-52 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]"
            />
          ))}
        </div>
      ) : !pageResult || pageResult.items.length === 0 ? (
        <section className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#111821]">
          <Database
            className="mx-auto h-7 w-7 text-slate-400 dark:text-slate-500"
            aria-hidden="true"
          />
          <h2 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            {isSeeding ? 'Preparing local vocabulary database...' : 'No matching words found'}
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Try adjusting your English/Bangla search query or clearing active filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex min-h-9 items-center rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            Reset Filters
          </button>
        </section>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            {pageResult.items.map((item) => (
              <VocabularyWordCard
                key={item.word.id}
                item={item}
                onOpenDetail={openWordDetail}
                onToggleFavorite={handleToggleFavorite}
                onSetMastery={handleSetMastery}
                onToggleDifficult={handleToggleDifficult}
              />
            ))}
          </div>

          {/* Pagination Footer */}
          <nav
            aria-label="Vocabulary pagination"
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-xs dark:border-slate-800 dark:bg-[#111821]"
          >
            <div className="flex flex-wrap items-center gap-3 text-slate-600 dark:text-slate-300">
              <span className="tabular-nums">
                Showing {rangeStart}–{rangeEnd} of {totalWords} words
              </span>
              <label htmlFor="vocab-page-size" className="sr-only">
                Words per page
              </label>
              <select
                id="vocab-page-size"
                value={filters.pageSize}
                onChange={(e) => updateFilter('pageSize', Number(e.target.value))}
                className="h-8 rounded-md border border-slate-200 bg-slate-50 px-2 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <option value={30}>30 / page</option>
                <option value={40}>40 / page</option>
                <option value={50}>50 / page</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => updateFilter('page', currentPage - 1)}
                disabled={!pageResult.hasPreviousPage}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Previous</span>
              </button>

              <span className="px-2 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                {currentPage} / {totalPages}
              </span>

              <button
                type="button"
                onClick={() => updateFilter('page', currentPage + 1)}
                disabled={!pageResult.hasNextPage}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </nav>
        </>
      )}

      {selectedWordId ? (
        <WordDetailModal
          detail={selectedDetail}
          isLoading={isLoadingDetail}
          onClose={closeWordDetail}
          onToggleFavorite={handleToggleFavorite}
          onSetMastery={handleSetMastery}
          onToggleDifficult={handleToggleDifficult}
          onSetReviewStatus={handleSetReviewStatus}
          onSaveNote={handleSaveNote}
          onDeleteNote={handleDeleteNote}
          onUpdateTranslation={handleUpdateTranslation}
        />
      ) : null}

      {importModalOpen ? (
        <DatasetImportExportModal
          onClose={() => setImportModalOpen(false)}
          oxfordSyncState={oxfordSyncState}
          onRetryOxfordSync={retryOxfordSync}
        />
      ) : null}
    </div>
  );
}
