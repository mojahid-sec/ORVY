import {
  CheckCircle2,
  Flag,
  Headphones,
  HelpCircle,
  Play,
  Repeat,
} from 'lucide-react';
import {
  LISTENING_CATEGORY_BY_SLUG,
  LISTENING_PRACTICE_MODE_META,
} from '@/src/data/listening/registry.ts';
import type { ListeningLibraryItem } from '@/src/types/index.ts';
import { getListeningDifficultyLabel } from '../services/listening.service.ts';

export interface ListeningExerciseCardProps {
  item: ListeningLibraryItem;
  onOpenExercise: (exerciseId: string) => void;
  onToggleDifficult: (exerciseId: string) => void;
}

export function ListeningExerciseCard({
  item,
  onOpenExercise,
  onToggleDifficult,
}: ListeningExerciseCardProps) {
  const { exercise, progress } = item;
  const category = LISTENING_CATEGORY_BY_SLUG[exercise.categorySlug];
  const modeMeta = LISTENING_PRACTICE_MODE_META[exercise.primaryMode];
  const isCompleted = progress?.status === 'completed';
  const isInProgress = progress?.status === 'in_progress';
  const isDifficult = Boolean(progress?.isDifficult);
  const repeatCount = progress?.repeatCount ?? 0;

  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-[#111821] dark:hover:border-slate-700">
      <div className="space-y-3">
        {/* Top Metadata + Mark Difficult Action */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-emerald-700 dark:text-emerald-400">
              {category.name}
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
            <span>{modeMeta.label}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{exercise.estimatedMinutes} min</span>
          </div>

          <button
            type="button"
            onClick={() => onToggleDifficult(exercise.id)}
            aria-pressed={isDifficult}
            title={
              isDifficult ? 'Remove difficult flag' : 'Mark as difficult for repeat practice'
            }
            aria-label={
              isDifficult
                ? `Unmark ${exercise.title} as difficult`
                : `Mark ${exercise.title} as difficult`
            }
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
              isDifficult
                ? 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                : 'border-slate-200 bg-slate-50 text-slate-400 hover:text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Flag className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Titles */}
        <div>
          <h3 className="font-display text-lg font-semibold leading-snug text-slate-900 dark:text-slate-100">
            {exercise.title}
          </h3>
          <p
            className="mt-1 font-reading-bn text-sm font-medium text-slate-600 dark:text-slate-300"
            lang="bn"
          >
            {exercise.banglaTitle}
          </p>
        </div>

        {/* Summary */}
        {exercise.summaryEnglish ? (
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {exercise.summaryEnglish}
          </p>
        ) : null}
      </div>

      {/* Footer Meta + Action */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800/80">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
            {exercise.scriptLines.length}{' '}
            {exercise.scriptLines.length === 1 ? 'line' : 'lines'}
          </span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            {exercise.questions.length} checks
          </span>
          {repeatCount > 0 ? (
            <span className="inline-flex items-center gap-1 tabular-nums text-slate-600 dark:text-slate-300">
              <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
              {repeatCount}x repeated
            </span>
          ) : null}
          {isCompleted ? (
            <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Completed
            </span>
          ) : isInProgress ? (
            <span className="font-medium text-amber-700 dark:text-amber-400">
              In Progress
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => onOpenExercise(exercise.id)}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 whitespace-nowrap"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {isCompleted
              ? 'Practice Again'
              : isInProgress
                ? 'Continue Listening'
                : 'Start Listening'}
          </span>
        </button>
      </div>
    </article>
  );
}
