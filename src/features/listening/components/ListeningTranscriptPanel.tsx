import { useEffect, useState } from 'react';
import { BookOpen, Eye, EyeOff, Languages, Lock } from 'lucide-react';
import { PronunciationButton } from '@/src/components/index.ts';
import type { ListeningExercise, ListeningVocabularyItem } from '@/src/types/index.ts';

export interface ListeningTranscriptPanelProps {
  exercise: ListeningExercise;
  hasAttempted: boolean;
  onSelectWord: (word: string, item?: ListeningVocabularyItem) => void;
}

export function ListeningTranscriptPanel({
  exercise,
  hasAttempted,
  onSelectWord,
}: ListeningTranscriptPanelProps) {
  const [showEnglishTranscript, setShowEnglishTranscript] = useState(false);
  const [showBanglaTranslation, setShowBanglaTranslation] = useState(false);

  useEffect(() => {
    setShowEnglishTranscript(false);
    setShowBanglaTranslation(false);
  }, [exercise.id]);

  return (
    <section
      aria-label="Transcript, Bangla translation, and key vocabulary"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111821]"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Transcript, Translation & Vocabulary Support
          </p>
          <h2 className="mt-1 font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Script & Meanings
          </h2>
        </div>

        {hasAttempted ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowEnglishTranscript((prev) => !prev)}
              aria-pressed={showEnglishTranscript}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                showEnglishTranscript
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-200'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {showEnglishTranscript ? (
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {showEnglishTranscript
                  ? 'Hide English Transcript'
                  : 'Show English Transcript'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (!showEnglishTranscript && !showBanglaTranslation) {
                  setShowEnglishTranscript(true);
                }
                setShowBanglaTranslation((prev) => !prev);
              }}
              aria-pressed={showBanglaTranslation}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                showBanglaTranslation
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-200'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Languages className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {showBanglaTranslation
                  ? 'Hide Bangla Translation'
                  : 'Show Bangla Translation'}
              </span>
            </button>
          </div>
        ) : null}
      </div>

      {!hasAttempted ? (
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300">
          <Lock
            className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              Transcript is hidden during your first listening attempt
            </p>
            <p className="mt-1 font-reading-bn leading-relaxed text-slate-600 dark:text-slate-400" lang="bn">
              আগে অডিও শুনে অন্তত একটি প্রশ্নের উত্তর দিন। চেষ্টা করার সাথে সাথেই সম্পূর্ণ ইংরেজি ট্রান্সক্রিপ্ট, বাংলা অনুবাদ এবং গুরুত্বপূর্ণ শব্দের অর্থ খুলে যাবে।
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-5 space-y-6">
          {/* Script Lines (only shown when user clicks Show Transcript or Show Bangla Translation) */}
          {showEnglishTranscript || showBanglaTranslation ? (
            <div className="space-y-3">
              {exercise.scriptLines.map((line, index) => (
                <div
                  key={line.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/40"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                      {line.speaker ? `${line.speaker} · ` : ''}Line {index + 1}
                    </span>
                    <PronunciationButton
                      compact
                      word={line.english}
                      sourceId={`listening-line-${exercise.id}-${line.id}`}
                    />
                  </div>

                  {showEnglishTranscript ? (
                    <p className="mt-2 font-reading-en text-sm leading-relaxed text-slate-900 dark:text-slate-100">
                      {line.english}
                    </p>
                  ) : null}

                  {showBanglaTranslation ? (
                    <p
                      className="mt-2 font-reading-bn text-sm leading-relaxed text-slate-700 dark:text-slate-300"
                      lang="bn"
                    >
                      {line.bangla}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Use the buttons above whenever you want to inspect the English script or Bangla
              translation.
            </p>
          )}

          {/* Difficult / Important Vocabulary Support (unlocked after attempt) */}
          {exercise.importantVocabulary.length > 0 ? (
            <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <BookOpen className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                <span>Key Listening Vocabulary (Click any word for ORVY dictionary details)</span>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {exercise.importantVocabulary.map((vocab) => (
                  <div
                    key={vocab.word}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/40"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectWord(vocab.word, vocab)}
                          className="text-left font-reading-en text-sm font-semibold text-emerald-800 underline decoration-emerald-600/40 underline-offset-2 hover:text-emerald-900 dark:text-emerald-300 dark:hover:text-emerald-200"
                        >
                          {vocab.word}
                        </button>
                        <PronunciationButton
                          compact
                          word={vocab.word}
                          sourceId={`listening-vocab-${exercise.id}-${vocab.word}`}
                        />
                      </div>

                      {vocab.partOfSpeech ? (
                        <p className="mt-0.5 text-[11px] capitalize text-slate-500 dark:text-slate-400">
                          {vocab.partOfSpeech}
                        </p>
                      ) : null}

                      <p
                        className="mt-1.5 font-reading-bn text-sm font-medium text-slate-900 dark:text-slate-100"
                        lang="bn"
                      >
                        {vocab.banglaMeaning}
                      </p>

                      <p
                        className="mt-1 font-reading-bn text-xs text-slate-600 dark:text-slate-400"
                        lang="bn"
                      >
                        উচ্চারণ: {vocab.banglaPronunciation}
                      </p>
                    </div>

                    {vocab.contextNote ? (
                      <p
                        className="mt-2 border-t border-slate-200/70 pt-2 font-reading-bn text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400"
                        lang="bn"
                      >
                        {vocab.contextNote}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}
