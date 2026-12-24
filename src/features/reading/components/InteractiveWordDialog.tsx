import { BookOpen, X } from 'lucide-react';
import { PronunciationButton } from '@/src/components/index.ts';
import type { ReadingVocabularyLookupResult } from '@/src/types/index.ts';

export interface InteractiveWordDialogProps {
  word: string | null;
  lookupResult: ReadingVocabularyLookupResult | null;
  isLoading: boolean;
  onClose: () => void;
}

export function InteractiveWordDialog({
  word,
  lookupResult,
  isLoading,
  onClose,
}: InteractiveWordDialogProps) {
  if (!word) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 p-4 backdrop-blur-xs sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={`Vocabulary details for ${word}`}
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-lg rounded-xl border border-slate-200 bg-white p-5 shadow-lg dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5 dark:border-slate-800">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <BookOpen className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              <span>
                {lookupResult?.source === 'orvy_db'
                  ? 'ORVY Vocabulary Database'
                  : 'Passage Vocabulary Note'}
              </span>
              {lookupResult?.partOfSpeech ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">{lookupResult.partOfSpeech}</span>
                </>
              ) : null}
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              <h3 className="font-reading-en text-xl font-bold text-slate-900 dark:text-slate-100">
                {lookupResult?.word ?? word}
              </h3>
              <PronunciationButton
                word={lookupResult?.word ?? word}
                sourceId={`reading-word-${word}`}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close vocabulary details"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {isLoading || !lookupResult ? (
          <div className="space-y-3 py-6">
            <div className="h-5 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-slate-100 dark:bg-slate-800/70" />
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Bangla Meaning
              </p>
              <p
                className="font-reading-bn text-lg font-semibold text-slate-900 dark:text-slate-100"
                lang="bn"
              >
                {lookupResult.banglaMeaning}
              </p>
            </div>

            {lookupResult.banglaPronunciation ? (
              <div className="space-y-1">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Bangla Pronunciation
                </p>
                <p
                  className="font-reading-bn text-sm font-medium text-emerald-800 dark:text-emerald-300"
                  lang="bn"
                >
                  উচ্চারণ: {lookupResult.banglaPronunciation}
                </p>
              </div>
            ) : null}

            {lookupResult.englishDefinition ? (
              <div className="space-y-1">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  English Definition
                </p>
                <p className="font-reading-en text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {lookupResult.englishDefinition}
                </p>
              </div>
            ) : null}

            {lookupResult.contextNote ? (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Context Note
                </p>
                <p
                  className="mt-1 font-reading-bn text-sm text-slate-700 dark:text-slate-300"
                  lang="bn"
                >
                  {lookupResult.contextNote}
                </p>
              </div>
            ) : null}

            {lookupResult.otherMeanings && lookupResult.otherMeanings.length > 0 ? (
              <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Additional meanings in ORVY Vocabulary
                </p>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  {lookupResult.otherMeanings.map((meaning, idx) => (
                    <li key={idx}>
                      <span className="font-medium capitalize text-slate-800 dark:text-slate-200">
                        {meaning.partOfSpeech}:
                      </span>{' '}
                      <span className="font-reading-bn" lang="bn">
                        {meaning.banglaMeaning}
                      </span>{' '}
                      — {meaning.definition}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
