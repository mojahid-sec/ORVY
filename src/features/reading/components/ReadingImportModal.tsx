import { useState, type ChangeEvent } from 'react';
import { AlertCircle, CheckCircle2, Download, FileUp, X } from 'lucide-react';
import type { ReadingDatasetPackage, ReadingImportSummary } from '@/src/types/index.ts';
import {
  exportReadingDatasetAsPackage,
  importReadingDataset,
} from '../services/readingDataset.service.ts';

export interface ReadingImportModalProps {
  onClose: () => void;
}

function downloadJsonFile(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

const SAMPLE_READING_TEMPLATE: ReadingDatasetPackage = {
  schemaVersion: 1,
  datasetId: 'custom-reading-pack',
  name: 'Custom Reading Passages Pack',
  version: '1.0.0',
  exportedAt: new Date().toISOString(),
  passages: [
    {
      id: 'read-custom-example-01',
      title: 'Preparing a Calm Study Space',
      banglaTitle: 'পড়াশোনার জন্য একটি শান্ত পরিবেশ তৈরি করা',
      categorySlug: 'education',
      difficulty: 'beginner',
      cefrLevel: 'A2',
      estimatedMinutes: 3,
      summaryEnglish: 'Short guide on keeping your desk simple and distraction-free.',
      summaryBangla: 'পড়ার টেবিল পরিষ্কার ও মনোযোগ ধরে রাখার উপযোগী রাখার সহজ পরামর্শ।',
      paragraphs: [
        {
          id: 'p1',
          order: 1,
          english:
            'A clean desk helps your mind settle quickly. Keeping only one notebook, a pen, and good lighting reduces unnecessary distractions during evening study.',
          bangla:
            'একটি পরিষ্কার টেবিল আপনার মনকে দ্রুত স্থির করতে সাহায্য করে। সন্ধ্যায় পড়ার সময় শুধু একটি খাতা, কলম ও ভালো আলোর ব্যবস্থা রাখলে অপ্রয়োজনীয় মনোযোগ বিচ্যুতি কমে।',
        },
      ],
      importantVocabulary: [
        {
          word: 'distractions',
          partOfSpeech: 'noun',
          banglaMeaning: "মনোযোগ নষ্টকারী বিষয়",
          banglaPronunciation: 'ডিস্ট্র্যাকশনস',
          contextNote: 'পড়ার সময় যা মনোযোগ সরিয়ে দেয়।',
        },
      ],
      comprehensionQuestions: [
        {
          id: 'q1',
          type: 'true_false',
          prompt: 'True or False: Keeping fewer items on your desk can reduce distractions.',
          options: ['True', 'False'],
          correctAnswer: 'True',
          explanationBangla:
            'অনুচ্ছেদ অনুযায়ী টেবিলে শুধু দরকারি জিনিস রাখলে মনোযোগ নষ্ট হওয়া কমে।',
        },
      ],
      writingPrompt: 'Write two sentences describing your study desk.',
      writingPromptBangla: 'আপনার পড়ার টেবিল কেমন তা দুই বাক্যে ইংরেজিতে লিখুন।',
      tags: ['study', 'custom'],
    },
  ],
};

export function ReadingImportModal({ onClose }: ReadingImportModalProps) {
  const [jsonText, setJsonText] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [summary, setSummary] = useState<ReadingImportSummary | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const runImportFromString = async (rawText: string) => {
    setErrorMessage(null);
    setSummary(null);

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      setErrorMessage('Invalid JSON syntax. Please check the selected file or pasted text.');
      return;
    }

    setIsImporting(true);
    try {
      const result = await importReadingDataset(parsed);
      setSummary(result);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to import reading dataset package.'
      );
    } finally {
      setIsImporting(false);
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    try {
      const text = await file.text();
      setJsonText(text);
      await runImportFromString(text);
    } catch {
      setErrorMessage('Could not read the selected JSON file.');
    }
  };

  const handleExportPassages = async () => {
    setErrorMessage(null);
    setIsExporting(true);
    try {
      const pkg = await exportReadingDatasetAsPackage();
      downloadJsonFile(`orvy-reading-passages-${new Date().toISOString().slice(0, 10)}.json`, pkg);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Failed to export reading passages.'
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Import or export reading passage datasets"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Reading Content JSON Import & Export
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Validates passage schema, English/Bangla translations, and comprehension questions,
              prevents duplicate passage IDs, and preserves all your existing progress.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reading import dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void handleExportPassages()}
              disabled={isExporting}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isExporting ? 'Exporting...' : 'Export Current Reading Library'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                downloadJsonFile('orvy-reading-template.json', SAMPLE_READING_TEMPLATE)
              }
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download JSON Template</span>
            </button>
          </div>

          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/50">
            <label
              htmlFor="reading-json-file"
              className="flex cursor-pointer flex-col items-center justify-center gap-2 py-2 text-center"
            >
              <FileUp className="h-6 w-6 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Choose a reading passages JSON package to import
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Duplicate passage IDs are skipped automatically; existing progress is preserved
              </span>
              <input
                id="reading-json-file"
                type="file"
                accept=".json,application/json"
                onChange={(e) => void handleFileChange(e)}
                disabled={isImporting}
                className="sr-only"
              />
            </label>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="reading-json-textarea"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Or paste ReadingDatasetPackage JSON directly
            </label>
            <textarea
              id="reading-json-textarea"
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              rows={5}
              placeholder='{"schemaVersion": 1, "datasetId": "custom-pack", "name": "Extra Reading", "version": "1.0.0", "exportedAt": "...", "passages": [...]}'
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={() => void runImportFromString(jsonText)}
              disabled={isImporting || !jsonText.trim()}
              className="inline-flex min-h-10 items-center rounded-lg bg-emerald-700 px-4 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              {isImporting ? 'Validating & Importing...' : 'Validate & Import Reading JSON'}
            </button>
          </div>

          {errorMessage ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          ) : null}

          {summary ? (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-800 dark:bg-slate-900/60">
              <div className="flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Reading Import Completed</span>
              </div>
              <div className="grid grid-cols-2 gap-2 tabular-nums sm:grid-cols-4">
                <div>Processed: {summary.processedPassages}</div>
                <div>Inserted: {summary.insertedPassages}</div>
                <div>Duplicates Skipped: {summary.skippedDuplicates}</div>
                <div>Rejected: {summary.errors.length}</div>
              </div>

              {summary.errors.length > 0 ? (
                <ul className="max-h-32 space-y-1 overflow-y-auto border-t border-slate-200 pt-2 text-rose-700 dark:border-slate-800 dark:text-rose-300">
                  {summary.errors.slice(0, 20).map((err, idx) => (
                    <li key={`${err.index}-${idx}`}>
                      Passage #{err.index + 1}
                      {err.passageId ? ` (${err.passageId})` : ''}: {err.reason}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
