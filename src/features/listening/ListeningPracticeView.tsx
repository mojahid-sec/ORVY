import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  Flag,
  Headphones,
} from 'lucide-react';
import {
  LISTENING_CATEGORY_BY_SLUG,
  LISTENING_PRACTICE_MODE_META,
} from '@/src/data/listening/registry.ts';
import { ListeningAudioPlayer } from './components/ListeningAudioPlayer.tsx';
import { ListeningExerciseCard } from './components/ListeningExerciseCard.tsx';
import { ListeningImportModal } from './components/ListeningImportModal.tsx';
import { ListeningLibraryFilters } from './components/ListeningLibraryFilters.tsx';
import { ListeningQuestionsSection } from './components/ListeningQuestionsSection.tsx';
import { ListeningStatsOverview } from './components/ListeningStatsOverview.tsx';
import { ListeningTranscriptPanel } from './components/ListeningTranscriptPanel.tsx';
import { ListeningVocabDialog } from './components/ListeningVocabDialog.tsx';
import { useListeningLibrary } from './hooks/useListeningLibrary.ts';
import { useListeningPractice } from './hooks/useListeningPractice.ts';
import { getListeningDifficultyLabel } from './services/listening.service.ts';

export function ListeningPracticeView() {
  const [activeExerciseId, setActiveExerciseId] = useState<string | null>(null);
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
    handleToggleDifficult: toggleLibraryDifficult,
  } = useListeningLibrary();

  const {
    exercise,
    progress,
    isLoadingDetail,
    selectedVocabWord,
    vocabLookup,
    isLookingUpWord,
    handleLookupWord,
    closeWordLookup,
    handleRecordAudioPlay,
    handleToggleDifficult,
    handleToggleCompleted,
    handleSubmitAnswer,
    handleResetAttempts,
  } = useListeningPractice(activeExerciseId);

  if (activeExerciseId !== null) {
    const isCompleted = progress?.status === 'completed';
    const isDifficult = Boolean(progress?.isDifficult);
    const hasAttempted =
      (progress?.questionsAttempted ?? 0) > 0 || progress?.status === 'completed';

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveExerciseId(null)}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111821] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Listening Library</span>
          </button>

          {exercise ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleToggleDifficult()}
                aria-pressed={isDifficult}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  isDifficult
                    ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isDifficult ? 'Marked Difficult' : 'Mark Difficult'}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleToggleCompleted()}
                aria-pressed={isCompleted}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isCompleted
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-200'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isCompleted ? 'Completed' : 'Mark Completed'}</span>
              </button>
            </div>
          ) : null}
        </div>

        {isLoadingDetail ? (
          <div className="space-y-4">
            <div className="h-52 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]" />
            <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]" />
          </div>
        ) : !exercise ? (
          <section className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#111821]">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Listening exercise not found
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              The selected listening exercise could not be loaded from your local database.
            </p>
            <button
              type="button"
              onClick={() => setActiveExerciseId(null)}
              className="mt-4 inline-flex min-h-9 items-center rounded-lg bg-emerald-700 px-4 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
            >
              Return to Library
            </button>
          </section>
        ) : (
          <>
            {/* Exercise Header */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111821]">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                  {LISTENING_CATEGORY_BY_SLUG[exercise.categorySlug].name}
                </span>
                <span aria-hidden="true">·</span>
                <span>{getListeningDifficultyLabel(exercise.difficulty)}</span>
                {exercise.cefrLevel ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{exercise.cefrLevel}</span>
                  </>
                ) : null}
                <span aria-hidden="true">·</span>
                <span>{LISTENING_PRACTICE_MODE_META[exercise.primaryMode].label}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{exercise.estimatedMinutes} min</span>
              </div>

              <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {exercise.title}
              </h1>
              <p
                className="mt-1 font-reading-bn text-base font-medium text-slate-700 dark:text-slate-300"
                lang="bn"
              >
                {exercise.banglaTitle}
              </p>

              {exercise.summaryEnglish || exercise.summaryBangla ? (
                <div className="mt-3 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                  {exercise.summaryEnglish ? <p>{exercise.summaryEnglish}</p> : null}
                  {exercise.summaryBangla ? (
                    <p className="font-reading-bn" lang="bn">
                      {exercise.summaryBangla}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </section>

            <ListeningAudioPlayer
              exercise={exercise}
              playCount={progress?.playCount ?? 0}
              repeatCount={progress?.repeatCount ?? 0}
              onAudioStarted={handleRecordAudioPlay}
            />

            <ListeningQuestionsSection
              exercise={exercise}
              progress={progress}
              onSubmitAnswer={handleSubmitAnswer}
              onResetAttempts={handleResetAttempts}
            />

            <ListeningTranscriptPanel
              exercise={exercise}
              hasAttempted={hasAttempted}
              onSelectWord={(word, item) => void handleLookupWord(word, item)}
            />
          </>
        )}

        <ListeningVocabDialog
          word={selectedVocabWord}
          lookupResult={vocabLookup}
          isLoading={isLookingUpWord}
          onClose={closeWordLookup}
        />
      </div>
    );
  }

  const totalExercises = pageResult?.total ?? 0;
  const currentPage = pageResult?.page ?? 1;
  const totalPages = pageResult?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821] sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>English Listening & Dictation</span>
            <span aria-hidden="true">·</span>
            <span>15 Open Categories</span>
            {metrics ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{metrics.totalExercises} exercises</span>
              </>
            ) : null}
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Listening Practice
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Train your ear with browser speech synthesis, everyday and technical topics, listen &
            type dictation checks, and unlockable transcripts with Bangla explanations.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setImportModalOpen(true)}
          className="inline-flex min-h-10 shrink-0 items-center gap-2 self-start rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap sm:self-center"
        >
          <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
          <span>Import / Export JSON</span>
        </button>
      </section>

      {/* Progress Overview */}
      <ListeningStatsOverview metrics={metrics} />

      {/* Filters & 15 Category Tabs */}
      <ListeningLibraryFilters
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

      {/* Paginated Listening Exercises */}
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
          <Headphones
            className="mx-auto h-7 w-7 text-slate-400 dark:text-slate-500"
            aria-hidden="true"
          />
          <h2 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            {isSeeding ? 'Loading listening library...' : 'No matching listening exercises found'}
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Try resetting active category, difficulty, mode, or status filters to browse all
            listening sets.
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
              <ListeningExerciseCard
                key={item.exercise.id}
                item={item}
                onOpenExercise={(id) => {
                  setActiveExerciseId(id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onToggleDifficult={(id) => void toggleLibraryDifficult(id)}
              />
            ))}
          </div>

          {totalPages > 1 ? (
            <nav
              aria-label="Listening library pagination"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs dark:border-slate-800 dark:bg-[#111821]"
            >
              <span className="tabular-nums text-slate-500 dark:text-slate-400">
                Showing page {currentPage} of {totalPages} ({totalExercises} exercises)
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
        <ListeningImportModal onClose={() => setImportModalOpen(false)} />
      ) : null}
    </div>
  );
}
