import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Pencil,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSpeechPronunciation } from '@/src/hooks/index.ts';
import { UNSUPPORTED_SPEECH_MESSAGE } from '@/src/services/index.ts';
import type {
  MasteryLevel,
  RevisionStatus,
  TranslationVerificationStatus,
  WordMeaning,
} from '@/src/types/index.ts';
import type { VocabularyWordDetail } from '../services/vocabularyExplorer.service.ts';
import { PronunciationButton } from './PronunciationButton.tsx';

export interface WordDetailModalProps {
  detail: VocabularyWordDetail | null;
  isLoading: boolean;
  onClose: () => void;
  onToggleFavorite: (wordId: string) => Promise<void>;
  onSetMastery: (wordId: string, level: MasteryLevel) => Promise<void>;
  onToggleDifficult: (wordId: string) => Promise<void>;
  onSetReviewStatus: (wordId: string, status: RevisionStatus) => Promise<void>;
  onSaveNote: (
    wordId: string,
    headword: string,
    content: string,
    noteId?: string
  ) => Promise<void>;
  onDeleteNote: (noteId: string) => Promise<void>;
  onUpdateTranslation: (
    wordId: string,
    meaningId: string,
    banglaMeanings: string[],
    status: TranslationVerificationStatus,
    contextNote?: string
  ) => Promise<void>;
}

const MASTERY_OPTIONS: readonly { value: MasteryLevel; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'learning', label: 'Learning' },
  { value: 'familiar', label: 'Familiar' },
  { value: 'mastered', label: 'Learned' },
];

const REVIEW_STATUS_OPTIONS: readonly { value: RevisionStatus; label: string }[] = [
  { value: 'due', label: 'Due for Review' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'graduated', label: 'Graduated' },
  { value: 'suspended', label: 'Suspended' },
];

export function WordDetailModal({
  detail,
  isLoading,
  onClose,
  onToggleFavorite,
  onSetMastery,
  onToggleDifficult,
  onSetReviewStatus,
  onSaveNote,
  onDeleteNote,
  onUpdateTranslation,
}: WordDetailModalProps) {
  const [noteDraft, setNoteDraft] = useState('');
  const [noteError, setNoteError] = useState<string | null>(null);
  const [isSavingNote, setIsSavingNote] = useState(false);

  const [editingMeaningId, setEditingMeaningId] = useState<string | null>(null);
  const [banglaInput, setBanglaInput] = useState('');
  const [contextInput, setContextInput] = useState('');
  const [statusInput, setStatusInput] = useState<TranslationVerificationStatus>('verified');
  const [translationError, setTranslationError] = useState<string | null>(null);
  const {
    isSupported: isSpeechSupported,
    preferredAccent,
    preferredVoiceName,
    speechRate,
    voiceResolution,
    errorMessage: speechErrorMessage,
    setAccent,
  } = useSpeechPronunciation();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    setEditingMeaningId(null);
    setNoteDraft('');
    setNoteError(null);
    setTranslationError(null);
  }, [detail?.word.id]);

  const startEditingMeaning = (meaning: WordMeaning) => {
    setEditingMeaningId(meaning.id);
    setBanglaInput(meaning.banglaMeanings.join(', '));
    setContextInput(meaning.contextNote ?? '');
    setStatusInput(meaning.verificationStatus);
    setTranslationError(null);
  };

  const handleSaveMeaningEdit = async (wordId: string, meaningId: string) => {
    setTranslationError(null);
    const items = banglaInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length === 0) {
      setTranslationError('Please provide at least one Bangla meaning.');
      return;
    }
    try {
      await onUpdateTranslation(wordId, meaningId, items, statusInput, contextInput);
      setEditingMeaningId(null);
    } catch (err) {
      setTranslationError(err instanceof Error ? err.message : 'Unable to save translation.');
    }
  };

  const handleSubmitNote = async () => {
    if (!detail) {
      return;
    }
    setNoteError(null);
    if (!noteDraft.trim()) {
      setNoteError('Enter a note before saving.');
      return;
    }
    setIsSavingNote(true);
    try {
      await onSaveNote(detail.word.id, detail.word.headword, noteDraft);
      setNoteDraft('');
    } catch (err) {
      setNoteError(err instanceof Error ? err.message : 'Unable to save note.');
    } finally {
      setIsSavingNote(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={detail ? `Word details for ${detail.word.headword}` : 'Word details'}
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 flex h-full w-full max-w-2xl flex-col overflow-y-auto border-l border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]">
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-6 py-4 backdrop-blur-sm dark:border-slate-800 dark:bg-[#111821]/95">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Vocabulary Word Detail
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close word details"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {isLoading || !detail ? (
          <div className="space-y-4 p-6">
            <div className="h-8 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60" />
            <div className="h-40 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60" />
          </div>
        ) : (
          <div className="space-y-7 p-6">
            {/* Header Summary */}
            <header className="space-y-3 border-b border-slate-100 pb-6 dark:border-slate-800">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                    {detail.word.headword}
                  </h2>
                  <p
                    lang="bn"
                    className="mt-1.5 text-lg font-semibold text-emerald-700 dark:text-emerald-400"
                  >
                    {detail.word.primaryBanglaMeaning}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div
                    role="group"
                    aria-label="Word detail pronunciation accent"
                    className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-900"
                  >
                    <button
                      type="button"
                      onClick={() => void setAccent('us')}
                      aria-pressed={preferredAccent === 'us'}
                      title="American English (en-US)"
                      className={`h-7 rounded-md px-2 text-xs font-medium transition-colors ${
                        preferredAccent === 'us'
                          ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100'
                      }`}
                    >
                      US
                    </button>
                    <button
                      type="button"
                      onClick={() => void setAccent('uk')}
                      aria-pressed={preferredAccent === 'uk'}
                      title="British English (en-GB)"
                      className={`h-7 rounded-md px-2 text-xs font-medium transition-colors ${
                        preferredAccent === 'uk'
                          ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100'
                      }`}
                    >
                      UK
                    </button>
                  </div>
                  <PronunciationButton word={detail.word.headword} />
                </div>
              </div>

              {!isSpeechSupported ? (
                <p className="text-xs text-amber-700 dark:text-amber-300">
                  {UNSUPPORTED_SPEECH_MESSAGE.en}{' '}
                  <span lang="bn">{UNSUPPORTED_SPEECH_MESSAGE.bn}</span>
                </p>
              ) : speechErrorMessage ? (
                <p className="text-xs text-rose-600 dark:text-rose-400">{speechErrorMessage}</p>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    {voiceResolution.selectedVoiceMissing && preferredVoiceName
                      ? `Saved voice "${preferredVoiceName}" unavailable; using ${
                          voiceResolution.selectedVoiceName ?? `${voiceResolution.requestedLang} default`
                        }`
                      : voiceResolution.availability === 'fallback_english' &&
                          voiceResolution.selectedVoiceName
                        ? `${voiceResolution.requestedLang} unavailable; fallback ${voiceResolution.selectedVoiceName} (${voiceResolution.selectedVoiceLang})`
                        : voiceResolution.selectedVoiceName
                          ? `Voice: ${voiceResolution.selectedVoiceName} (${voiceResolution.selectedVoiceLang})`
                          : `Default ${voiceResolution.requestedLang} speech`}{' '}
                    · <span className="font-mono tabular-nums">{speechRate.toFixed(2)}x</span>
                  </span>
                  <Link
                    to="/settings"
                    onClick={onClose}
                    className="font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                  >
                    Voice Studio
                  </Link>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                {detail.word.phoneticUs ? (
                  <span className="font-mono">US {detail.word.phoneticUs}</span>
                ) : null}
                {detail.word.phoneticUk ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">UK {detail.word.phoneticUk}</span>
                  </>
                ) : null}
                {detail.word.pronunciation ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>/{detail.word.pronunciation}/</span>
                  </>
                ) : null}
                {detail.word.cefrLevels && detail.word.cefrLevels.length > 0 ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">CEFR {detail.word.cefrLevels.join(' · ')}</span>
                  </>
                ) : detail.word.cefrLevel ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">CEFR {detail.word.cefrLevel}</span>
                  </>
                ) : null}
                <span aria-hidden="true">·</span>
                <span className="capitalize">
                  {detail.word.difficulty.replace('_', ' ')}
                </span>
              </div>

              {detail.categories.length > 0 ? (
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Categories: {detail.categories.map((c) => c.name).join(' · ')}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  Status:{' '}
                  <strong className="font-medium text-slate-700 dark:text-slate-200">
                    {detail.word.verificationStatus.replace('_', ' ')}
                  </strong>
                </span>
                {detail.word.sourceName ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Source: {detail.word.sourceName}</span>
                  </>
                ) : null}
                {detail.word.sourceLicense ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>License: {detail.word.sourceLicense}</span>
                  </>
                ) : null}
              </div>
            </header>

            {/* Personal Study Controls */}
            <section aria-label="Study status controls" className="space-y-3">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                Personal Learning Progress
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void onToggleFavorite(detail.word.id)}
                  aria-pressed={detail.isFavorite}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                    detail.isFavorite
                      ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  <Star
                    className={`h-3.5 w-3.5 ${detail.isFavorite ? 'fill-current' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{detail.isFavorite ? 'Favorited' : 'Add to Favorites'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void onToggleDifficult(detail.word.id)}
                  aria-pressed={Boolean(detail.progress?.isDifficult)}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                    detail.progress?.isDifficult
                      ? 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {detail.progress?.isDifficult ? 'Marked Difficult' : 'Mark Difficult'}
                  </span>
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="detail-mastery-select"
                    className="mb-1 block text-xs text-slate-500 dark:text-slate-400"
                  >
                    Learning Status
                  </label>
                  <select
                    id="detail-mastery-select"
                    value={detail.progress?.masteryLevel ?? 'new'}
                    onChange={(e) =>
                      void onSetMastery(detail.word.id, e.target.value as MasteryLevel)
                    }
                    className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    {MASTERY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="detail-review-select"
                    className="mb-1 block text-xs text-slate-500 dark:text-slate-400"
                  >
                    Review Status
                  </label>
                  <select
                    id="detail-review-select"
                    value={detail.revision?.status ?? 'due'}
                    onChange={(e) =>
                      void onSetReviewStatus(detail.word.id, e.target.value as RevisionStatus)
                    }
                    className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    {REVIEW_STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {/* Meanings & Contexts */}
            <section aria-label="Word meanings" className="space-y-4 border-t border-slate-100 pt-6 dark:border-slate-800">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                Meanings & Contexts ({detail.meanings.length})
              </h3>

              <div className="space-y-4">
                {detail.meanings.map((meaning, index) => {
                  const meaningExamples = detail.examples.filter(
                    (ex) => ex.meaningId === meaning.id
                  );
                  const isEditing = editingMeaningId === meaning.id;

                  return (
                    <div
                      key={meaning.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                            0{index + 1}.
                          </span>
                          <span className="capitalize font-medium text-slate-800 dark:text-slate-200">
                            {meaning.partOfSpeech.replace('_', ' ')}
                          </span>
                          {meaning.cefrLevel ? (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono text-slate-700 dark:text-slate-300">
                                {meaning.cefrLevel}
                              </span>
                            </>
                          ) : null}
                          {meaning.register ? (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="capitalize">{meaning.register}</span>
                            </>
                          ) : null}
                          {meaning.contextNote ? (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{meaning.contextNote}</span>
                            </>
                          ) : null}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            isEditing
                              ? setEditingMeaningId(null)
                              : startEditingMeaning(meaning)
                          }
                          className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                        >
                          <Pencil className="h-3 w-3" aria-hidden="true" />
                          <span>{isEditing ? 'Cancel' : 'Edit / Verify Bangla'}</span>
                        </button>
                      </div>

                      {isEditing ? (
                        <div className="mt-3 space-y-3 border-t border-slate-200 pt-3 dark:border-slate-700">
                          <div>
                            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                              Bangla Meanings (comma-separated)
                            </label>
                            <input
                              type="text"
                              value={banglaInput}
                              onChange={(e) => setBanglaInput(e.target.value)}
                              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                            />
                          </div>

                          <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                                Context Note (optional)
                              </label>
                              <input
                                type="text"
                                value={contextInput}
                                onChange={(e) => setContextInput(e.target.value)}
                                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                                Translation Status
                              </label>
                              <select
                                value={statusInput}
                                onChange={(e) =>
                                  setStatusInput(e.target.value as TranslationVerificationStatus)
                                }
                                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                              >
                                <option value="verified">Verified</option>
                                <option value="needs_review">Needs Review</option>
                                <option value="draft">Draft</option>
                              </select>
                            </div>
                          </div>

                          {translationError ? (
                            <p className="text-xs text-rose-600 dark:text-rose-400">
                              {translationError}
                            </p>
                          ) : null}

                          <button
                            type="button"
                            onClick={() => void handleSaveMeaningEdit(detail.word.id, meaning.id)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Save Translation</span>
                          </button>
                        </div>
                      ) : (
                        <>
                          <p
                            lang="bn"
                            className="mt-2 text-base font-semibold text-emerald-800 dark:text-emerald-300"
                          >
                            {meaning.banglaMeanings.join(', ')}
                            <span className="ml-2 text-xs font-normal text-slate-500 dark:text-slate-400">
                              ({meaning.verificationStatus.replace('_', ' ')})
                            </span>
                          </p>
                          <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                            {meaning.definition}
                          </p>
                        </>
                      )}

                      {meaning.synonyms.length > 0 || meaning.antonyms.length > 0 ? (
                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                          {meaning.synonyms.length > 0 ? (
                            <span>
                              <strong className="font-medium text-slate-700 dark:text-slate-300">
                                Synonyms:
                              </strong>{' '}
                              {meaning.synonyms.join(', ')}
                            </span>
                          ) : null}
                          {meaning.antonyms.length > 0 ? (
                            <span>
                              <strong className="font-medium text-slate-700 dark:text-slate-300">
                                Antonyms:
                              </strong>{' '}
                              {meaning.antonyms.join(', ')}
                            </span>
                          ) : null}
                        </div>
                      ) : null}

                      {meaningExamples.length > 0 ? (
                        <div className="mt-3 space-y-2 border-t border-slate-200/80 pt-3 dark:border-slate-800">
                          {meaningExamples.map((ex) => (
                            <div key={ex.id} className="text-xs">
                              <p className="italic text-slate-800 dark:text-slate-200">
                                &ldquo;{ex.sentence}&rdquo;
                              </p>
                              {ex.banglaTranslation ? (
                                <p lang="bn" className="mt-0.5 text-slate-500 dark:text-slate-400">
                                  {ex.banglaTranslation}
                                </p>
                              ) : null}
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Word & Verb Forms */}
            {detail.forms.length > 0 ? (
              <section
                aria-label="Word and verb forms"
                className="space-y-3 border-t border-slate-100 pt-6 dark:border-slate-800"
              >
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Word & Verb Forms
                </h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  {detail.forms.map((form) => (
                    <div
                      key={form.id}
                      className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-800"
                    >
                      <span className="capitalize text-slate-500 dark:text-slate-400">
                        {form.formType.replace(/_/g, ' ')}
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {form.form}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Personal Notes */}
            <section
              aria-label="Personal word notes"
              className="space-y-3 border-t border-slate-100 pt-6 dark:border-slate-800"
            >
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                Personal Notes
              </h3>

              <div className="space-y-2">
                <textarea
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  rows={3}
                  placeholder={`Write a personal reminder or usage note for "${detail.word.headword}"...`}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
                {noteError ? (
                  <p className="text-xs text-rose-600 dark:text-rose-400">{noteError}</p>
                ) : null}
                <button
                  type="button"
                  onClick={() => void handleSubmitNote()}
                  disabled={isSavingNote}
                  className="inline-flex h-9 items-center rounded-lg bg-emerald-700 px-4 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  {isSavingNote ? 'Saving...' : 'Save Note'}
                </button>
              </div>

              {detail.notes.length > 0 ? (
                <ul className="space-y-2 pt-2">
                  {detail.notes.map((note) => (
                    <li
                      key={note.id}
                      className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-900/60"
                    >
                      <div className="space-y-1">
                        <p className="text-sm text-slate-800 dark:text-slate-200">{note.content}</p>
                        <p className="text-slate-400">
                          {new Date(note.updatedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void onDeleteNote(note.id)}
                        aria-label="Delete note"
                        className="rounded p-1.5 text-slate-400 hover:bg-slate-200 hover:text-rose-600 dark:hover:bg-slate-800 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No personal notes saved for this word yet.
                </p>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
