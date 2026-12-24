import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
} from 'lucide-react';
import { ComprehensionPracticeSection } from './components/ComprehensionPracticeSection.tsx';
import { InteractiveWordDialog } from './components/InteractiveWordDialog.tsx';
import { ReadingImportModal } from './components/ReadingImportModal.tsx';
import { ReadingLibraryFilters } from './components/ReadingLibraryFilters.tsx';
import { ReadingPassageCard } from './components/ReadingPassageCard.tsx';
import { ReadingReaderPanel } from './components/ReadingReaderPanel.tsx';
import { ReadingStatsOverview } from './components/ReadingStatsOverview.tsx';
import { ReadingWritingSection } from './components/ReadingWritingSection.tsx';
import { useReadingLibrary } from './hooks/useReadingLibrary.ts';
import { useReadingPractice } from './hooks/useReadingPractice.ts';

export function ReadingPracticeView() {
  const [activePassageId, setActivePassageId] = useState<string | null>(null);
  const [importModalOpen, setImportModalOpen] = useState(false);

  const {
    filters,
    isSeeding,
    seedError,
    isLoadingPage,
    pageResult,
    metrics,
    updateFilter,
    resetFilters,
    handleToggleBookmark: toggleLibraryBookmark,
  } = useReadingLibrary();

  const {
    passage,
    progress,
    writingEntry,
    isLoadingDetail,
    selectedVocabWord,
    vocabLookup,
    isLookingUpWord,
    handleLookupWord,
    closeWordLookup,
    handleUpdatePosition,
    handleToggleBookmark,
    handleToggleCompleted,
    handleSubmitAnswer,
    handleResetComprehension,
    handleSaveWriting,
  } = useReadingPractice(activePassageId);

  if (activePassageId !== null) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActivePassageId(null)}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111821] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Reading Library</span>
          </button>

          {passage ? (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Click any highlighted word for Bangla meaning & pronunciation
            </span>
          ) : null}
        </div>

        {isLoadingDetail ? (
          <div className="space-y-4">
            <div className="h-72 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]" />
            <div className="h-56 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]" />
          </div>
        ) : !passage ? (
          <section className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#111821]">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Passage not found
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              The selected reading passage could not be loaded from your local database.
            </p>
            <button
              type="button"
              onClick={() => setActivePassageId(null)}
              className="mt-4 inline-flex min-h-9 items-center rounded-lg bg-emerald-700 px-4 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
            >
              Return to Library
            </button>
          </section>
        ) : (
          <>
            <ReadingReaderPanel
              passage={passage}
              progress={progress}
              onSelectWord={(word, item) => void handleLookupWord(word, item)}
              onParagraphFocus={(idx, pct) => void handleUpdatePosition(idx, pct)}
              onToggleBookmark={() => void handleToggleBookmark()}
              onToggleCompleted={() => void handleToggleCompleted()}
            />

            <ComprehensionPracticeSection
              passageId={passage.id}
              questions={passage.comprehensionQuestions}
              progress={progress}
              onSubmitAnswer={handleSubmitAnswer}
              onResetComprehension={handleResetComprehension}
            />

            <ReadingWritingSection
              passage={passage}
              writingEntry={writingEntry}
              onSaveWriting={handleSaveWriting}
            />
          </>
        )}

        <InteractiveWordDialog
          word={selectedVocabWord}
          lookupResult={vocabLookup}
          isLoading={isLookingUpWord}
          onClose={closeWordLookup}
        />
      </div>
    );
  }

  const totalPassages = pageResult?.total ?? 0;
  const currentPage = pageResult?.page ?? 1;
  const totalPages = pageResult?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821] sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>English Reading & Comprehension</span>
            <span aria-hidden="true">·</span>
            <span>12 Open Categories</span>
            {metrics ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{metrics.totalPassages} passages</span>
              </>
            ) : null}
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Reading Practice
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Read leveled English passages with paragraph-aligned Bangla translations, instant word
            pronunciation, comprehension feedback, and saved written responses.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setImportModalOpen(true)}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 self-start sm:self-center"
        >
          <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
          <span>Import / Export JSON</span>
        </button>
      </section>

      {/* Progress Overview */}
      <ReadingStatsOverview metrics={metrics} />

      {/* Filters & 12 Category Tabs */}
      <ReadingLibraryFilters
        filters={filters}
        onUpdateFilter={updateFilter}
        onResetFilters={resetFilters}
      />

      {seedError ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200"
        >
          {seedError}
        </div>
      ) : null}

      {/* Paginated Reading Passages */}
      {isLoadingPage ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-56 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]"
            />
          ))}
        </div>
      ) : !pageResult || pageResult.items.length === 0 ? (
        <section className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#111821]">
          <BookOpen
            className="mx-auto h-7 w-7 text-slate-400 dark:text-slate-500"
            aria-hidden="true"
          />
          <h2 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            {isSeeding ? 'Loading reading library...' : 'No matching passages found'}
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Try clearing active category, difficulty, or status filters to view all passages.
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
              <ReadingPassageCard
                key={item.passage.id}
                item={item}
                onOpenPassage={(id) => {
                  setActivePassageId(id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onToggleBookmark={(id) => void toggleLibraryBookmark(id)}
              />
            ))}
          </div>

          {totalPages > 1 ? (
            <nav
              aria-label="Reading library pagination"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs dark:border-slate-800 dark:bg-[#111821]"
            >
              <span className="tabular-nums text-slate-500 dark:text-slate-400">
                Showing page {currentPage} of {totalPages} ({totalPassages} passages)
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!pageResult.hasPreviousPage}
                  onClick={() => updateFilter('page', currentPage - 1)}
                  className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  disabled={!pageResult.hasNextPage}
                  onClick={() => updateFilter('page', currentPage + 1)}
                  className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </nav>
          ) : null}
        </>
      )}

      {importModalOpen ? (
        <ReadingImportModal onClose={() => setImportModalOpen(false)} />
      ) : null}
    </div>
  );
}
