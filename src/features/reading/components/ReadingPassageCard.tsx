import { ArrowRight, Bookmark, CheckCircle2 } from 'lucide-react';
import { READING_CATEGORY_BY_SLUG } from '@/src/data/reading/registry.ts';
import type { ReadingLibraryItem } from '@/src/types/index.ts';
import { getDifficultyDisplayLabel } from '../services/reading.service.ts';

export interface ReadingPassageCardProps {
  item: ReadingLibraryItem;
  onOpenPassage: (passageId: string) => void;
  onToggleBookmark: (passageId: string) => void;
}

export function ReadingPassageCard({
  item,
  onOpenPassage,
  onToggleBookmark,
}: ReadingPassageCardProps) {
  const { passage, progress, hasWritingEntry } = item;
  const category = READING_CATEGORY_BY_SLUG[passage.categorySlug];
  const isBookmarked = Boolean(progress?.isBookmarked);
  const status = progress?.status ?? 'not_started';
  const attempted = progress?.questionsAttempted ?? 0;
  const totalQuestions = passage.comprehensionQuestions.length;

  const actionLabel =
    status === 'completed'
      ? 'Review Passage'
      : status === 'in_progress'
        ? 'Continue Reading'
        : 'Start Reading';

  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-[#111821] dark:hover:border-slate-700">
      <div>
        {/* Top Metadata Line (Zero-Pill Rule) */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-emerald-700 dark:text-emerald-400">
              {category.name}
            </span>
            <span aria-hidden="true">·</span>
            <span>{getDifficultyDisplayLabel(passage.difficulty)}</span>
            {passage.cefrLevel ? (
              <>
                <span aria-hidden="true">·</span>
                <span>{passage.cefrLevel}</span>
              </>
            ) : null}
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{passage.estimatedMinutes} min read</span>
          </div>

          <button
            type="button"
            onClick={() => onToggleBookmark(passage.id)}
            aria-pressed={isBookmarked}
            aria-label={
              isBookmarked ? `Remove bookmark for ${passage.title}` : `Bookmark ${passage.title}`
            }
            title={isBookmarked ? 'Bookmarked' : 'Bookmark passage'}
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
              isBookmarked
                ? 'border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100 dark:border-amber-700/70 dark:bg-amber-950/40 dark:text-amber-300'
                : 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
            }`}
          >
            <Bookmark
              className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Titles */}
        <h2 className="mt-2 font-reading-en text-lg font-semibold leading-snug text-slate-900 dark:text-slate-100">
          {passage.title}
        </h2>
        <p
          className="mt-1 font-reading-bn text-sm font-medium text-slate-700 dark:text-slate-300"
          lang="bn"
        >
          {passage.banglaTitle}
        </p>

        {/* Summary */}
        {passage.summaryEnglish ? (
          <p className="mt-2.5 font-reading-en text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {passage.summaryEnglish}
          </p>
        ) : null}
      </div>

      {/* Footer Info & Action */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800/80">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span className="tabular-nums">{passage.paragraphs.length} paragraphs</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{passage.importantVocabulary.length} key words</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {attempted > 0
              ? `${attempted}/${totalQuestions} answered`
              : `${totalQuestions} questions`}
          </span>
          {status === 'completed' ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Completed</span>
              </span>
            </>
          ) : status === 'in_progress' ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-slate-700 dark:text-slate-300">In progress</span>
            </>
          ) : null}
          {hasWritingEntry ? (
            <>
              <span aria-hidden="true">·</span>
              <span>Written response saved</span>
            </>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => onOpenPassage(passage.id)}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 whitespace-nowrap shrink-0"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
