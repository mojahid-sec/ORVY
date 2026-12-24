import { useState, type ChangeEvent } from 'react';
import { AlertCircle, CheckCircle2, Download, FileUp, RefreshCw, X } from 'lucide-react';
import {
  exportVocabularyAsPackage,
  importVocabularyDataset,
} from '@/src/services/index.ts';
import type { ImportSummary, VocabularyDatasetPackage } from '@/src/types/index.ts';
import type { OxfordSyncProgress } from '../services/vocabularyExplorer.service.ts';

export interface DatasetImportExportModalProps {
  onClose: () => void;
  oxfordSyncState?: OxfordSyncProgress;
  onRetryOxfordSync?: (forceResync?: boolean) => Promise<void>;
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

const SAMPLE_TEMPLATE: VocabularyDatasetPackage = {
  schemaVersion: 1,
  datasetId: 'custom-vocabulary-pack',
  name: 'Custom Vocabulary Pack',
  version: '1.0.0',
  sourceName: 'Personal Word List',
  sourceLicense: 'Personal Use',
  exportedAt: new Date().toISOString(),
  words: [
    {
      headword: 'ExampleWord',
      pronunciation: 'ig-zam-puhl',
      phoneticUs: '/ɪɡˈzæm.pəl/',
      difficulty: 'intermediate',
      cefrLevel: 'B1',
      categorySlugs: ['common-english-words'],
      verificationStatus: 'draft',
      meanings: [
        {
          partOfSpeech: 'noun',
          definition: 'A representative sample demonstrating the required JSON structure.',
          banglaMeanings: ['উদাহরণ', 'নমুনা'],
          synonyms: ['sample', 'illustration'],
          antonyms: [],
          verificationStatus: 'draft',
          examples: [
            {
              sentence: 'Follow this format when importing your vocabulary list.',
              banglaTranslation: 'আপনার শব্দ তালিকা ইম্পোর্ট করার সময় এই ফরম্যাট অনুসরণ করুন।',
            },
          ],
        },
      ],
    },
  ],
};

export function DatasetImportExportModal({
  onClose,
  oxfordSyncState,
  onRetryOxfordSync,
}: DatasetImportExportModalProps) {
  const [jsonText, setJsonText] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState<{ processed: number; total: number } | null>(null);
  const [summary, setSummary] = useState<ImportSummary | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const runImportFromString = async (rawText: string) => {
    setErrorMessage(null);
    setSummary(null);
    setProgress(null);

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      setErrorMessage('Invalid JSON syntax. Please check the file or pasted JSON.');
      return;
    }

    setIsImporting(true);
    try {
      const result = await importVocabularyDataset(parsed, {
        onProgress: (processed, total) => setProgress({ processed, total }),
      });
      setSummary(result);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to import vocabulary dataset.');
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

  const handleExportCurrent = async () => {
    setErrorMessage(null);
    setIsExporting(true);
    try {
      const pkg = await exportVocabularyAsPackage();
      const dateStr = new Date().toISOString().slice(0, 10);
      downloadJsonFile(`orvy-vocabulary-${dateStr}.json`, pkg);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to export vocabulary.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Import and export vocabulary JSON datasets"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Bulk Vocabulary JSON Import & Export
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Validates every record, rejects entries missing English words or Bangla meanings, and
              deduplicates automatically in chunks.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close import and export modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Export & Template Row */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void handleExportCurrent()}
              disabled={isExporting}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isExporting ? 'Exporting...' : 'Export Current Vocabulary JSON'}</span>
            </button>

            <button
              type="button"
              onClick={() => downloadJsonFile('orvy-vocabulary-template.json', SAMPLE_TEMPLATE)}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download JSON Template</span>
            </button>
          </div>

          {oxfordSyncState ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-900/50">
              <div className="space-y-0.5">
                <p className="font-semibold text-slate-800 dark:text-slate-200">
                  The Oxford 3000™ Core Library (A1–B2)
                </p>
                <p className="tabular-nums text-slate-500 dark:text-slate-400">
                  {oxfordSyncState.isSyncing
                    ? `Syncing ${oxfordSyncState.currentChunkLabel ?? 'chunks'} (${oxfordSyncState.completedChunks}/${oxfordSyncState.totalChunks} parts)`
                    : oxfordSyncState.isComplete
                      ? `All ${oxfordSyncState.totalChunks} parts synced cleanly (${oxfordSyncState.insertedWords} new, ${oxfordSyncState.mergedWords} merged)`
                      : `Synced ${oxfordSyncState.completedChunks} of ${oxfordSyncState.totalChunks} parts`}
                </p>
              </div>
              {onRetryOxfordSync ? (
                <button
                  type="button"
                  disabled={oxfordSyncState.isSyncing}
                  onClick={() => void onRetryOxfordSync(!oxfordSyncState.isComplete ? false : true)}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${oxfordSyncState.isSyncing ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>
                    {oxfordSyncState.isSyncing
                      ? 'Syncing...'
                      : oxfordSyncState.isComplete
                        ? 'Re-verify Library'
                        : 'Resume Sync'}
                  </span>
                </button>
              ) : null}
            </div>
          ) : null}

          {/* File Upload */}
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/50">
            <label
              htmlFor="vocab-json-file"
              className="flex cursor-pointer flex-col items-center justify-center gap-2 py-2 text-center"
            >
              <FileUp className="h-6 w-6 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Choose a vocabulary JSON file to import
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Supports large datasets (chunked transactions of 250 words)
              </span>
              <input
                id="vocab-json-file"
                type="file"
                accept=".json,application/json"
                onChange={(e) => void handleFileChange(e)}
                disabled={isImporting}
                className="sr-only"
              />
            </label>
          </div>

          {/* Or Paste JSON */}
          <div className="space-y-2">
            <label
              htmlFor="vocab-json-textarea"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Or paste VocabularyDatasetPackage JSON directly
            </label>
            <textarea
              id="vocab-json-textarea"
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              rows={6}
              placeholder='{"schemaVersion": 1, "datasetId": "my-list", "name": "My Words", "version": "1.0.0", "exportedAt": "...", "words": [...]}'
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={() => void runImportFromString(jsonText)}
              disabled={isImporting || !jsonText.trim()}
              className="inline-flex min-h-10 items-center rounded-lg bg-emerald-700 px-4 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              {isImporting ? 'Importing...' : 'Validate & Import JSON'}
            </button>
          </div>

          {progress ? (
            <div className="text-xs font-medium tabular-nums text-slate-600 dark:text-slate-300">
              Processed {progress.processed} of {progress.total} records...
            </div>
          ) : null}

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
                <span>Import Completed</span>
              </div>
              <div className="grid grid-cols-2 gap-2 tabular-nums sm:grid-cols-3">
                <div>Processed: {summary.processedWords}</div>
                <div>Inserted Words: {summary.insertedWords}</div>
                <div>Merged Words: {summary.mergedWords ?? 0}</div>
                <div>Skipped Duplicates: {summary.skippedDuplicates}</div>
                <div>Meanings Added: {summary.insertedMeanings}</div>
                <div>Examples Added: {summary.insertedExamples}</div>
                <div>Rejected Records: {summary.errors.length}</div>
              </div>

              {summary.errors.length > 0 ? (
                <div className="max-h-36 overflow-y-auto border-t border-slate-200 pt-2 dark:border-slate-800">
                  <p className="font-semibold text-rose-700 dark:text-rose-400">
                    Validation Rejections:
                  </p>
                  <ul className="mt-1 space-y-1 text-slate-600 dark:text-slate-300">
                    {summary.errors.slice(0, 25).map((err, idx) => (
                      <li key={`${err.index}-${idx}`}>
                        Row {err.index + 1}
                        {err.headword ? ` (${err.headword})` : ''}: {err.reason}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
