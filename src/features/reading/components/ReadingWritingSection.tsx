import { useEffect, useState } from 'react';
import { CheckCircle2, PenLine, Save } from 'lucide-react';
import type { ReadingPassage, ReadingWritingEntry } from '@/src/types/index.ts';
import { countEnglishWords } from '../services/reading.service.ts';

export interface ReadingWritingSectionProps {
  passage: ReadingPassage;
  writingEntry: ReadingWritingEntry | null;
  onSaveWriting: (responseText: string) => Promise<ReadingWritingEntry | null>;
}

export function ReadingWritingSection({
  passage,
  writingEntry,
  onSaveWriting,
}: ReadingWritingSectionProps) {
  const [draftText, setDraftText] = useState(writingEntry?.responseText ?? '');
  const [isSaving, setIsSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setDraftText(writingEntry?.responseText ?? '');
    setSavedNotice(false);
  }, [passage.id, writingEntry?.responseText]);

  const wordCount = countEnglishWords(draftText);
  const hasUnsavedChanges =
    draftText.trim() !== (writingEntry?.responseText ?? '').trim();

  const handleSave = async () => {
    setIsSaving(true);
    setSavedNotice(false);
    try {
      await onSaveWriting(draftText);
      setSavedNotice(true);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section
      aria-label="Passage writing practice"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7 dark:border-slate-800 dark:bg-[#111821]"
    >
      <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <PenLine className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          <span>Writing Practice · Saved Locally in Your Browser</span>
        </div>
        <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-slate-100">
          Write Your Own English Response
        </h2>
        <p className="mt-2 font-reading-en text-sm font-medium text-slate-800 dark:text-slate-200">
          {passage.writingPrompt}
        </p>
        {passage.writingPromptBangla ? (
          <p
            className="mt-1 font-reading-bn text-sm text-slate-600 dark:text-slate-300"
            lang="bn"
          >
            {passage.writingPromptBangla}
          </p>
        ) : null}
        {passage.writingGuidanceBangla ? (
          <p
            className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-reading-bn text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300"
            lang="bn"
          >
            সহায়তা: {passage.writingGuidanceBangla}
          </p>
        ) : null}
      </div>

      <div className="mt-4 space-y-3">
        <label htmlFor={`writing-area-${passage.id}`} className="sr-only">
          English written response for {passage.title}
        </label>
        <textarea
          id={`writing-area-${passage.id}`}
          rows={5}
          value={draftText}
          onChange={(e) => {
            setDraftText(e.target.value);
            setSavedNotice(false);
          }}
          placeholder="Write your English sentences here..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 font-reading-en text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="tabular-nums">{wordCount} words</span>
            {writingEntry && writingEntry.responseText.trim().length > 0 ? (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Last saved{' '}
                  {new Date(writingEntry.updatedAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </>
            ) : null}
            {savedNotice ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Saved locally</span>
                </span>
              </>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={isSaving || (!hasUnsavedChanges && draftText.trim().length === 0)}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500 whitespace-nowrap"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {isSaving
                ? 'Saving...'
                : writingEntry?.responseText
                  ? 'Update Saved Response'
                  : 'Save Response'}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
