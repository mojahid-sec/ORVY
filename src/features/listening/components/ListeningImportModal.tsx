import { useEffect, useState, type ChangeEvent } from 'react';
import { AlertCircle, CheckCircle2, Download, FileUp, X } from 'lucide-react';
import type { ListeningDatasetPackage, ListeningImportSummary } from '@/src/types/index.ts';
import {
  exportListeningDatasetAsPackage,
  importListeningDataset,
} from '../services/listeningDataset.service.ts';

export interface ListeningImportModalProps {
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

const SAMPLE_LISTENING_TEMPLATE: ListeningDatasetPackage = {
  schemaVersion: 1,
  datasetId: 'custom-listening-pack',
  name: 'Custom Listening Exercises Pack',
  version: '1.0.0',
  exportedAt: new Date().toISOString(),
  exercises: [
    {
      id: 'listen-custom-example-01',
      title: 'Checking Bus Timing at the Station',
      banglaTitle: 'স্টেশনে বাসের সময় জানা',
      categorySlug: 'travel-and-shopping',
      difficulty: 'beginner',
      cefrLevel: 'A1',
      primaryMode: 'listen_and_understand',
      recommendedRate: 0.85,
      estimatedMinutes: 3,
      summaryEnglish: 'Short conversation asking when the next bus leaves.',
      summaryBangla: 'পরবর্তী বাস কখন ছাড়বে তা জানার সংক্ষিপ্ত কথোপকথন।',
      scriptLines: [
        {
          id: 'l1',
          speaker: 'Traveler',
          english: 'Excuse me, when does the next bus to Rajshahi leave?',
          bangla: 'মাফ করবেন, রাজশাহী যাওয়ার পরবর্তী বাস কখন ছাড়বে?',
        },
        {
          id: 'l2',
          speaker: 'Clerk',
          english: 'It leaves at nine thirty from counter four.',
          bangla: 'এটি চার নম্বর কাউন্টার থেকে সাড়ে নয়টায় ছাড়বে।',
        },
      ],
      importantVocabulary: [
        {
          word: 'counter',
          partOfSpeech: 'noun',
          banglaMeaning: 'টিকিট বা তথ্য কাউন্টার',
          banglaPronunciation: 'কাউন্টার',
          contextNote: 'স্টেশনে যেখানে টিকিট কাটা বা তথ্য নেওয়া হয়।',
        },
      ],
      questions: [
        {
          id: 'q1',
          type: 'multiple_choice',
          practiceMode: 'listen_and_understand',
          prompt: 'Which counter does the bus leave from?',
          options: ['Counter two', 'Counter four', 'Counter six', 'Counter eight'],
          correctAnswer: 'Counter four',
          explanationBangla:
            'ক্লার্ক বলেছেন বাসটি চার নম্বর কাউন্টার থেকে সাড়ে নয়টায় ছাড়বে।',
        },
      ],
      tags: ['travel', 'custom'],
    },
  ],
};

export function ListeningImportModal({ onClose }: ListeningImportModalProps) {
  const [jsonText, setJsonText] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [summary, setSummary] = useState<ListeningImportSummary | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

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
      const result = await importListeningDataset(parsed);
      setSummary(result);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to import listening dataset package.'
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

  const handleExportExercises = async () => {
    setErrorMessage(null);
    setIsExporting(true);
    try {
      const pkg = await exportListeningDatasetAsPackage();
      downloadJsonFile(
        `orvy-listening-exercises-${new Date().toISOString().slice(0, 10)}.json`,
        pkg
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Failed to export listening exercises.'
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
      aria-label="Import or export listening exercise datasets"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Listening Content JSON Import & Export
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Validates exercise schema, script translations, vocabulary, and questions; prevents
              duplicate IDs; and preserves your existing progress.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close listening import dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void handleExportExercises()}
              disabled={isExporting}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isExporting ? 'Exporting...' : 'Export Current Listening Library'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                downloadJsonFile('orvy-listening-template.json', SAMPLE_LISTENING_TEMPLATE)
              }
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download JSON Template</span>
            </button>
          </div>

          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/50">
            <label
              htmlFor="listening-json-file"
              className="flex cursor-pointer flex-col items-center justify-center gap-2 py-2 text-center"
            >
              <FileUp className="h-6 w-6 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Choose a listening exercises JSON package to import
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Duplicate exercise IDs are skipped automatically; existing progress is preserved
              </span>
              <input
                id="listening-json-file"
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
              htmlFor="listening-json-textarea"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Or paste ListeningDatasetPackage JSON directly
            </label>
            <textarea
              id="listening-json-textarea"
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              rows={5}
              placeholder='{"schemaVersion": 1, "datasetId": "custom-pack", "name": "Extra Listening", "version": "1.0.0", "exportedAt": "...", "exercises": [...]}'
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={() => void runImportFromString(jsonText)}
              disabled={isImporting || !jsonText.trim()}
              className="inline-flex min-h-10 items-center rounded-lg bg-emerald-700 px-4 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              {isImporting ? 'Validating & Importing...' : 'Validate & Import Listening JSON'}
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
                <span>Listening Import Completed</span>
              </div>
              <div className="grid grid-cols-2 gap-2 tabular-nums sm:grid-cols-4">
                <div>Processed: {summary.processedExercises}</div>
                <div>Inserted: {summary.insertedExercises}</div>
                <div>Duplicates Skipped: {summary.skippedDuplicates}</div>
                <div>Rejected: {summary.errors.length}</div>
              </div>

              {summary.errors.length > 0 ? (
                <ul className="max-h-32 space-y-1 overflow-y-auto border-t border-slate-200 pt-2 text-rose-700 dark:border-slate-800 dark:text-rose-300">
                  {summary.errors.slice(0, 20).map((err, idx) => (
                    <li key={`${err.index}-${idx}`}>
                      Exercise #{err.index + 1}
                      {err.exerciseId ? ` (${err.exerciseId})` : ''}: {err.reason}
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
