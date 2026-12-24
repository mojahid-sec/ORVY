import { memo } from 'react';
import { AlertTriangle, BookOpenCheck, CheckCircle2, Star } from 'lucide-react';
import type { MasteryLevel, TranslationVerificationStatus } from '@/src/types/index.ts';
import type { VocabularyListItem } from '../services/vocabularyExplorer.service.ts';
import { PronunciationButton } from './PronunciationButton.tsx';

export interface VocabularyWordCardProps {
  item: VocabularyListItem;
  onOpenDetail: (wordId: string) => void;
  onToggleFavorite: (wordId: string) => void;
  onSetMastery: (wordId: string, level: MasteryLevel) => void;
  onToggleDifficult: (wordId: string) => void;
}

const VERIFICATION_LABEL: Record<TranslationVerificationStatus, string> = {
  verified: 'Verified Bangla',
  needs_review: 'Needs review',
  draft: 'Draft Bangla',
};

const DIFFICULTY_LABEL: Record<string, string> = {
  beginner: 'Beginner',
  elementary: 'Elementary',
  intermediate: 'Intermediate',
  upper_intermediate: 'Upper Intermediate',
  advanced: 'Advanced',
};

export const VocabularyWordCard = memo(function VocabularyWordCard({
  item,
  onOpenDetail,
  onToggleFavorite,
  onSetMastery,
  onToggleDifficult,
}: VocabularyWordCardProps) {
  const { word, primaryMeaning, meaningCount, firstExample, categories, userState } = item;
  const ipa = word.phoneticUs ?? word.phoneticUk;
  const isLearned = userState.masteryLevel === 'mastered';
  const isLearning =
    userState.masteryLevel === 'learning' || userState.masteryLevel === 'familiar';

  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-[#111821] dark:hover:border-slate-700">
      <div className="space-y-3">
        {/* Quiet unboxed metadata line */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-1.5">
            {primaryMeaning ? (
              <span className="capitalize font-medium text-slate-700 dark:text-slate-300">
                {primaryMeaning.partOfSpeech.replace('_', ' ')}
              </span>
            ) : null}
            {word.cefrLevels && word.cefrLevels.length > 0 ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{word.cefrLevels.join(' · ')}</span>
              </>
            ) : word.cefrLevel ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{word.cefrLevel}</span>
              </>
            ) : null}
            <span aria-hidden="true">·</span>
            <span>{DIFFICULTY_LABEL[word.difficulty] ?? word.difficulty}</span>
            {meaningCount > 1 ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{meaningCount} meanings</span>
              </>
            ) : null}
          </div>

          <span
            className={`text-[11px] font-medium ${
              word.verificationStatus === 'verified'
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-amber-700 dark:text-amber-400'
            }`}
          >
            {VERIFICATION_LABEL[word.verificationStatus]}
          </span>
        </div>

        {/* Headword + Pronunciation + Bangla */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => onOpenDetail(word.id)}
              className="text-left font-display text-xl font-bold tracking-tight text-slate-900 hover:text-emerald-700 focus-visible:outline-none focus-visible:underline dark:text-slate-100 dark:hover:text-emerald-400"
            >
              {word.headword}
            </button>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              {ipa ? <span className="font-mono">{ipa}</span> : null}
              {word.pronunciation ? (
                <>
                  {ipa ? <span aria-hidden="true">·</span> : null}
                  <span>/{word.pronunciation}/</span>
                </>
              ) : null}
            </div>
          </div>

          <PronunciationButton word={word.headword} compact />
        </div>

        <p lang="bn" className="text-base font-semibold text-emerald-800 dark:text-emerald-300">
          {word.primaryBanglaMeaning}
        </p>

        {primaryMeaning ? (
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {primaryMeaning.definition}
          </p>
        ) : null}

        {firstExample ? (
          <div className="border-t border-slate-100 pt-2.5 text-xs dark:border-slate-800/80">
            <p className="italic text-slate-700 dark:text-slate-300">
              &ldquo;{firstExample.sentence}&rdquo;
            </p>
            {firstExample.banglaTranslation ? (
              <p lang="bn" className="mt-1 text-slate-500 dark:text-slate-400">
                {firstExample.banglaTranslation}
              </p>
            ) : null}
          </div>
        ) : null}

        {categories.length > 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {categories.map((c) => c.name).join(' · ')}
          </p>
        ) : null}
      </div>

      {/* Footer Actions */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleFavorite(word.id)}
            aria-pressed={userState.isFavorite}
            aria-label={userState.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            className={`inline-flex h-9 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              userState.isFavorite
                ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-300'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <Star
              className={`h-3.5 w-3.5 ${userState.isFavorite ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
            <span>Favorite</span>
          </button>

          <button
            type="button"
            onClick={() => onSetMastery(word.id, isLearning ? 'new' : 'learning')}
            aria-pressed={isLearning}
            className={`inline-flex h-9 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              isLearning
                ? 'border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-800/70 dark:bg-sky-950/40 dark:text-sky-300'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Learning</span>
          </button>

          <button
            type="button"
            onClick={() => onSetMastery(word.id, isLearned ? 'learning' : 'mastered')}
            aria-pressed={isLearned}
            className={`inline-flex h-9 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              isLearned
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Learned</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleDifficult(word.id)}
            aria-pressed={userState.isDifficult}
            aria-label={userState.isDifficult ? 'Unmark as difficult' : 'Mark as difficult'}
            className={`inline-flex h-9 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              userState.isDifficult
                ? 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Difficult</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onOpenDetail(word.id)}
          className="inline-flex h-9 items-center rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white whitespace-nowrap shrink-0"
        >
          Details
        </button>
      </div>
    </article>
  );
});
