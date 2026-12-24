import { useState } from 'react';
import {
  Check,
  Copy,
  Database,
  Download,
  History,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import { useLiveQuery } from '@/src/hooks/index.ts';
import type {
  SpellingDataOperationResult,
  SpellingDataSummary,
  SpellingResetActionType,
  SpellingUiLanguage,
} from '@/src/types/index.ts';
import {
  clearAllWrongAnswers,
  clearSpellingPracticeHistory,
  exportSpellingDataAsJson,
  getSpellingDataSummary,
  performCompleteSpellingReset,
  resetSpellingProgress,
} from '../services/spelling.service.ts';
import { SpellingConfirmDialog } from './SpellingConfirmDialog.tsx';

export interface SpellingDataManagementSectionProps {
  uiLanguage?: SpellingUiLanguage;
  summary?: SpellingDataSummary;
  isBusy?: boolean;
  onClearWrongAnswers?: () => Promise<SpellingDataOperationResult>;
  onResetProgress?: () => Promise<SpellingDataOperationResult>;
  onClearHistory?: () => Promise<SpellingDataOperationResult>;
  onCompleteReset?: () => Promise<SpellingDataOperationResult>;
  onExportBackup?: () => Promise<void>;
}

export function SpellingDataManagementSection({
  uiLanguage = 'en',
  summary: externalSummary,
  isBusy: externalBusy = false,
  onClearWrongAnswers,
  onResetProgress,
  onClearHistory,
  onCompleteReset,
  onExportBackup,
}: SpellingDataManagementSectionProps) {
  const isBn = uiLanguage === 'bn';

  // Fallback live query so this component also works standalone inside main /settings
  const internalSummaryQuery = useLiveQuery(
    () =>
      externalSummary !== undefined
        ? Promise.resolve(externalSummary)
        : getSpellingDataSummary(DEFAULT_LOCAL_USER_ID),
    [externalSummary]
  );

  const summary = externalSummary ?? internalSummaryQuery.data;

  const [pendingAction, setPendingAction] = useState<SpellingResetActionType | null>(null);
  const [internalBusy, setInternalBusy] = useState(false);
  const [resultFeedback, setResultFeedback] = useState<SpellingDataOperationResult | null>(null);
  const [copiedBackup, setCopiedBackup] = useState(false);

  const isProcessing = externalBusy || internalBusy;

  const triggerDownloadBackup = async () => {
    if (onExportBackup) {
      await onExportBackup();
      return;
    }
    const payload = await exportSpellingDataAsJson(DEFAULT_LOCAL_USER_ID);
    const jsonText = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `orvy-spelling-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopyBackup = async () => {
    try {
      const payload = await exportSpellingDataAsJson(DEFAULT_LOCAL_USER_ID);
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      setCopiedBackup(true);
      window.setTimeout(() => setCopiedBackup(false), 2000);
    } catch {
      setResultFeedback({
        ok: false,
        action: 'copy_backup',
        affectedCount: 0,
        messageEn: 'Clipboard copy was blocked by the browser. Use Download JSON instead.',
        messageBn: 'ব্রাউজারে কপি অনুমোদিত নয়। অনুগ্রহ করে Download JSON ব্যবহার করুন।',
      });
    }
  };

  const handleConfirmResetAction = async () => {
    if (!pendingAction || isProcessing) {
      return;
    }

    setInternalBusy(true);
    try {
      let result: SpellingDataOperationResult;
      if (pendingAction === 'clear_wrong_answers') {
        result = onClearWrongAnswers
          ? await onClearWrongAnswers()
          : await clearAllWrongAnswers(DEFAULT_LOCAL_USER_ID);
      } else if (pendingAction === 'reset_progress') {
        result = onResetProgress
          ? await onResetProgress()
          : await resetSpellingProgress(DEFAULT_LOCAL_USER_ID);
      } else if (pendingAction === 'clear_history') {
        result = onClearHistory
          ? await onClearHistory()
          : await clearSpellingPracticeHistory(DEFAULT_LOCAL_USER_ID);
      } else {
        result = onCompleteReset
          ? await onCompleteReset()
          : await performCompleteSpellingReset(DEFAULT_LOCAL_USER_ID);
      }

      setResultFeedback(result);
      if (result.ok) {
        setPendingAction(null);
      }
    } finally {
      setInternalBusy(false);
    }
  };

  const getDialogProps = (action: SpellingResetActionType) => {
    const vocabCountText = summary
      ? summary.totalVocabularyCount.toLocaleString()
      : 'all';

    if (action === 'clear_wrong_answers') {
      return {
        titleEn: 'A. Clear Spelling Wrong Answers?',
        titleBn: 'A. ভুল বানানের রেকর্ড মুছবেন?',
        descriptionEn:
          'Deletes only saved spelling wrong-answer records. Your spelling accuracy stats, practice history, saved words, and vocabulary remain preserved.',
        descriptionBn:
          'শুধুমাত্র বানান ভুল উত্তরের রেকর্ড মুছে যাবে। আপনার অগ্রগতি, সেশন ইতিহাস, সংরক্ষিত শব্দ এবং মূল শব্দভান্ডার সুরক্ষিত থাকবে।',
        itemsToDelete: [
          {
            labelEn: 'Spelling wrong-answer records',
            labelBn: 'বানান ভুল উত্তরের রেকর্ড',
            count: summary?.wrongAnswersCount ?? 0,
          },
        ],
        protectedItems: [
          {
            labelEn: 'Spelling progress stats, accuracy & session history',
            labelBn: 'বানান অগ্রগতি, নির্ভুলতা ও সেশন ইতিহাস',
          },
          {
            labelEn: `Oxford 3000 & vocabulary (${vocabCountText} words) + other modules`,
            labelBn: `Oxford 3000 ও মূল শব্দভান্ডার (${vocabCountText} শব্দ) এবং অন্যান্য মডিউল`,
          },
        ],
        confirmLabelEn: 'Clear Wrong Answers',
        confirmLabelBn: 'ভুল উত্তর মুছুন',
        requireSecondConfirm: false,
        variant: 'warning' as const,
      };
    }

    if (action === 'reset_progress') {
      return {
        titleEn: 'B. Reset Spelling Progress?',
        titleBn: 'B. বানান অগ্রগতি রিসেট করবেন?',
        descriptionEn:
          'Resets spelling accuracy, correct/incorrect counters, spaced-revision schedules, and daily spelling checklist status. Saved words and vocabulary remain untouched.',
        descriptionBn:
          'বানানের নির্ভুলতা, সঠিক/ভুল গণনা, রিভিশন শিডিউল এবং দৈনিক বানান অগ্রগতি রিসেট হবে। আপনার সংরক্ষিত শব্দ ও শব্দভান্ডার অক্ষত থাকবে।',
        itemsToDelete: [
          {
            labelEn: 'Spelling progress counters & mastery scores',
            labelBn: 'বানান অগ্রগতি ও দক্ষতার স্কোর',
            count: summary?.progressRecordsCount ?? 0,
          },
          {
            labelEn: 'Spelling revision queue items',
            labelBn: 'বানান রিভিশন শিডিউল',
            count: summary?.revisionRecordsCount ?? 0,
          },
          {
            labelEn: 'Daily Spelling checklist completions',
            labelBn: 'দৈনিক বানান পরিকল্পনা সম্পন্ন রেকর্ড',
            count: summary?.dailyChecklistCompletedCount ?? 0,
          },
        ],
        protectedItems: [
          {
            labelEn: `Personal saved spelling words (${summary?.savedWordsCount ?? 0} preserved)`,
            labelBn: `ব্যক্তিগত সংরক্ষিত শব্দ (${summary?.savedWordsCount ?? 0}টি অক্ষত থাকবে)`,
          },
          {
            labelEn: `Oxford 3000 & vocabulary (${vocabCountText} words) + Reading/Listening`,
            labelBn: `Oxford 3000 শব্দভান্ডার (${vocabCountText} শব্দ) ও অন্যান্য মডিউল`,
          },
        ],
        confirmLabelEn: 'Reset Spelling Progress',
        confirmLabelBn: 'অগ্রগতি রিসেট করুন',
        requireSecondConfirm: false,
        variant: 'warning' as const,
      };
    }

    if (action === 'clear_history') {
      return {
        titleEn: 'C. Clear Spelling Practice History?',
        titleBn: 'C. বানান অনুশীলনের ইতিহাস মুছবেন?',
        descriptionEn:
          'Deletes your spelling session history and daily session trends while keeping your vocabulary database and other modules unchanged.',
        descriptionBn:
          'বানান অনুশীলনের সেশন ইতিহাস ও দৈনিক চার্ট মুছে যাবে, তবে শব্দভান্ডার ও অন্যান্য মডিউল অপরিবর্তিত থাকবে।',
        itemsToDelete: [
          {
            labelEn: 'Completed spelling practice sessions',
            labelBn: 'সম্পন্ন বানান সেশন ইতিহাস',
            count: summary?.practiceHistoryCount ?? 0,
          },
        ],
        protectedItems: [
          {
            labelEn: `Oxford 3000 & vocabulary (${vocabCountText} words)`,
            labelBn: `Oxford 3000 ও মূল শব্দভান্ডার (${vocabCountText} শব্দ)`,
          },
          {
            labelEn: 'Reading, Listening, Vocabulary & Voice Studio settings',
            labelBn: 'Reading, Listening, Vocabulary এবং Voice Studio সেটিংস',
          },
        ],
        confirmLabelEn: 'Clear Practice History',
        confirmLabelBn: 'সেশন ইতিহাস মুছুন',
        requireSecondConfirm: false,
        variant: 'warning' as const,
      };
    }

    return {
      titleEn: 'D. Complete Spelling Reset (Two-Step Confirmation)',
      titleBn: 'D. সম্পূর্ণ বানান রিসেট (দুই ধাপে নিশ্চিতকরণ)',
      descriptionEn:
        'Restores Spelling Practice to a fresh installation by removing all spelling user records, statistics, wrong answers, saved spelling words, session history, and spelling UI preferences.',
      descriptionBn:
        'বানান অনুশীলনের সমস্ত অগ্রগতি, ভুল উত্তর, সংরক্ষিত বানান শব্দ, সেশন ইতিহাস এবং বানান সেটিংস মুছে মডিউলটিকে নতুন অবস্থায় ফিরিয়ে আনবে।',
      itemsToDelete: [
        {
          labelEn: 'Spelling wrong-answer records',
          labelBn: 'ভুল উত্তরের রেকর্ড',
          count: summary?.wrongAnswersCount ?? 0,
        },
        {
          labelEn: 'Spelling progress & saved word entries',
          labelBn: 'বানান অগ্রগতি ও সংরক্ষিত শব্দ',
          count: summary?.progressRecordsCount ?? 0,
        },
        {
          labelEn: 'Spelling revision queue & daily checklist items',
          labelBn: 'রিভিশন শিডিউল ও দৈনিক চেকলিস্ট',
          count:
            (summary?.revisionRecordsCount ?? 0) +
            (summary?.dailyChecklistCompletedCount ?? 0),
        },
        {
          labelEn: 'Spelling session history records',
          labelBn: 'বানান সেশন ইতিহাস',
          count: summary?.practiceHistoryCount ?? 0,
        },
      ],
      protectedItems: [
        {
          labelEn: `Oxford 3000, Bangla meanings & pronunciation (${vocabCountText} words)`,
          labelBn: `Oxford 3000 শব্দ, বাংলা অর্থ ও উচ্চারণ (${vocabCountText} শব্দ)`,
        },
        {
          labelEn: 'Reading, Listening, Vocabulary Explorer & Voice Studio settings',
          labelBn: 'Reading, Listening, Vocabulary ও Voice Studio সেটিংস',
        },
      ],
      confirmLabelEn: 'Erase All Spelling Data',
      confirmLabelBn: 'সব বানান ডেটা মুছুন',
      requireSecondConfirm: true,
      variant: 'danger' as const,
    };
  };

  const activeDialog = pendingAction ? getDialogProps(pendingAction) : null;

  return (
    <section
      aria-label="Manage Spelling Data"
      className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111821]"
    >
      {/* Header + Export Backup */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Database
              className="h-4 w-4 text-emerald-700 dark:text-emerald-400"
              aria-hidden="true"
            />
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              {isBn
                ? 'বানান ডেটা পরিচালনা (Manage Spelling Data)'
                : 'Manage Spelling Data'}
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {isBn
              ? 'শুধুমাত্র বানান অনুশীলনের ডেটা নিরাপদে ব্যাকআপ নিন বা রিসেট করুন। Oxford 3000 এবং অন্যান্য মডিউলের কোনো তথ্য কখনোই মুছবে না।'
              : 'Safely export or reset Spelling Practice records. Oxford 3000 vocabulary, Bangla meanings, pronunciation, and other learning modules are always protected.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => void triggerDownloadBackup()}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isBn ? 'JSON ব্যাকআপ ডাউনলোড' : 'Export JSON Backup'}</span>
          </button>

          <button
            type="button"
            disabled={isProcessing}
            onClick={() => void handleCopyBackup()}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-45 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {copiedBackup ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                <span>{isBn ? 'কপি হয়েছে' : 'Copied'}</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isBn ? 'JSON কপি' : 'Copy JSON'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Live Stored Counts Summary */}
      {summary ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/40">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isBn ? 'ভুল উত্তরের রেকর্ড' : 'Wrong Answers'}
            </p>
            <p className="mt-1 font-display text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {summary.wrongAnswersCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/40">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isBn ? 'অগ্রগতি রেকর্ড' : 'Progress Records'}
            </p>
            <p className="mt-1 font-display text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {summary.progressRecordsCount}
              <span className="ml-1.5 text-xs font-normal text-slate-500 dark:text-slate-400">
                ({summary.savedWordsCount} {isBn ? 'সংরক্ষিত' : 'saved'})
              </span>
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/40">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isBn ? 'অনুশীলন সেশন' : 'Practice Sessions'}
            </p>
            <p className="mt-1 font-display text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {summary.practiceHistoryCount}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3.5 dark:border-emerald-900/50 dark:bg-emerald-950/25">
            <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-800 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isBn ? 'সুরক্ষিত শব্দভান্ডার' : 'Protected Vocabulary'}</span>
            </div>
            <p className="mt-1 font-display text-xl font-bold tabular-nums text-emerald-900 dark:text-emerald-200">
              {summary.totalVocabularyCount.toLocaleString()}
            </p>
          </div>
        </div>
      ) : null}

      {/* Feedback Banner */}
      {resultFeedback ? (
        <div
          role={resultFeedback.ok ? 'status' : 'alert'}
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
            resultFeedback.ok
              ? 'border-emerald-200 bg-emerald-50/80 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200'
              : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200'
          }`}
        >
          <span>{isBn ? resultFeedback.messageBn : resultFeedback.messageEn}</span>
          <button
            type="button"
            onClick={() => setResultFeedback(null)}
            className="shrink-0 underline opacity-80 hover:opacity-100"
          >
            {isBn ? 'বন্ধ' : 'Dismiss'}
          </button>
        </div>
      ) : null}

      {/* Four Explicit Reset Cards (A, B, C, D) */}
      <div className="grid gap-3 sm:grid-cols-2">
        {/* A. Clear Wrong Answers */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/40">
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              {isBn ? 'A. ভুল উত্তর মুছুন' : 'A. Clear Wrong Answers'}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {isBn
                ? 'শুধুমাত্র সংরক্ষিত ভুল উত্তরের রেকর্ড মুছবে। আপনার অগ্রগতি, সঠিক/ভুল হিসাব এবং সেশন ইতিহাস অক্ষত থাকবে।'
                : 'Deletes only saved spelling wrong-answer records while preserving your progress counters and practice history.'}
            </p>
          </div>
          <div className="mt-4">
            <button
              type="button"
              disabled={isProcessing || (summary?.wrongAnswersCount ?? 0) === 0}
              onClick={() => setPendingAction('clear_wrong_answers')}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-amber-800/70 dark:bg-slate-900 dark:text-amber-300 dark:hover:bg-amber-950/30"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isBn ? 'ভুল উত্তর মুছুন' : 'Clear Wrong Answers'}</span>
            </button>
          </div>
        </div>

        {/* B. Reset Spelling Progress */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/40">
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              {isBn ? 'B. বানান অগ্রগতি রিসেট' : 'B. Reset Spelling Progress'}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {isBn
                ? 'বানানের নির্ভুলতা, সঠিক/ভুল গণনা এবং দৈনিক বানান অগ্রগতি শূন্য করবে। সংরক্ষিত শব্দ ও মূল শব্দভান্ডার থাকবে।'
                : 'Resets spelling accuracy, correct/incorrect counters, revision queue, and daily spelling progress while preserving saved words.'}
            </p>
          </div>
          <div className="mt-4">
            <button
              type="button"
              disabled={
                isProcessing ||
                ((summary?.progressRecordsCount ?? 0) === 0 &&
                  (summary?.revisionRecordsCount ?? 0) === 0 &&
                  (summary?.dailyChecklistCompletedCount ?? 0) === 0)
              }
              onClick={() => setPendingAction('reset_progress')}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-amber-800/70 dark:bg-slate-900 dark:text-amber-300 dark:hover:bg-amber-950/30"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isBn ? 'অগ্রগতি রিসেট করুন' : 'Reset Spelling Progress'}</span>
            </button>
          </div>
        </div>

        {/* C. Clear Spelling Practice History */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/40">
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              {isBn
                ? 'C. অনুশীলনের ইতিহাস মুছুন'
                : 'C. Clear Spelling Practice History'}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {isBn
                ? 'সম্পন্ন বানান সেশনের ইতিহাস এবং দৈনিক গ্রাফ মুছে ফেলবে। শব্দভান্ডার ও অন্যান্য মডিউল অপরিবর্তিত থাকবে।'
                : 'Deletes completed spelling practice sessions and daily history charts while leaving the vocabulary database untouched.'}
            </p>
          </div>
          <div className="mt-4">
            <button
              type="button"
              disabled={isProcessing || (summary?.practiceHistoryCount ?? 0) === 0}
              onClick={() => setPendingAction('clear_history')}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-amber-800/70 dark:bg-slate-900 dark:text-amber-300 dark:hover:bg-amber-950/30"
            >
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isBn ? 'সেশন ইতিহাস মুছুন' : 'Clear Practice History'}</span>
            </button>
          </div>
        </div>

        {/* D. Complete Spelling Reset */}
        <div className="flex flex-col justify-between rounded-xl border border-rose-200 bg-rose-50/40 p-4 dark:border-rose-900/60 dark:bg-rose-950/20">
          <div>
            <h3 className="font-display text-sm font-semibold text-rose-900 dark:text-rose-200">
              {isBn ? 'D. সম্পূর্ণ বানান রিসেট' : 'D. Complete Spelling Reset'}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-rose-800/85 dark:text-rose-300/90">
              {isBn
                ? 'সব বানান অগ্রগতি, ভুল শব্দ, সংরক্ষিত শব্দ, সেশন ইতিহাস এবং বানান সেটিংস মুছে নতুন ইনস্টলের মতো করবে।'
                : 'Removes all Spelling records (wrong answers, progress, saved words, history) and restores default Spelling preferences. Requires double confirmation.'}
            </p>
          </div>
          <div className="mt-4">
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => setPendingAction('complete_reset')}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-45 dark:border-rose-700 dark:bg-rose-600 dark:hover:bg-rose-500"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isBn ? 'সম্পূর্ণ বানান রিসেট' : 'Complete Spelling Reset'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Safe Confirmation Dialog */}
      {activeDialog ? (
        <SpellingConfirmDialog
          isOpen={pendingAction !== null}
          uiLanguage={uiLanguage}
          titleEn={activeDialog.titleEn}
          titleBn={activeDialog.titleBn}
          descriptionEn={activeDialog.descriptionEn}
          descriptionBn={activeDialog.descriptionBn}
          itemsToDelete={activeDialog.itemsToDelete}
          protectedItems={activeDialog.protectedItems}
          confirmLabelEn={activeDialog.confirmLabelEn}
          confirmLabelBn={activeDialog.confirmLabelBn}
          requireSecondConfirm={activeDialog.requireSecondConfirm}
          variant={activeDialog.variant}
          isProcessing={isProcessing}
          onOfferBackup={triggerDownloadBackup}
          onConfirm={handleConfirmResetAction}
          onCancel={() => setPendingAction(null)}
        />
      ) : null}
    </section>
  );
}
