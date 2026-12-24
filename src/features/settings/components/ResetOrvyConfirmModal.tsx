import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Download,
  Loader2,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  RESET_ORVY_PHRASE,
  type SettingsStorageOverview,
} from '../services/settingsCenter.service.ts';

interface ResetOrvyConfirmModalProps {
  isOpen: boolean;
  storageOverview?: SettingsStorageOverview;
  isResetting: boolean;
  errorMessage: string | null;
  onExportBackupFirst: () => Promise<void>;
  onConfirmReset: (typedPhrase: string) => Promise<void>;
  onCancel: () => void;
  isBn: boolean;
}

export function ResetOrvyConfirmModal({
  isOpen,
  storageOverview,
  isResetting,
  errorMessage,
  onExportBackupFirst,
  onConfirmReset,
  onCancel,
  isBn,
}: ResetOrvyConfirmModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [typedPhrase, setTypedPhrase] = useState('');
  const [backupDownloaded, setBackupDownloaded] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setTypedPhrase('');
      setBackupDownloaded(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isPhraseExact = typedPhrase.trim() === RESET_ORVY_PHRASE;

  const personalCategories = [
    {
      labelEn: 'Daily Course progress, unlocked days & quiz scores',
      labelBn: 'দৈনিক কোর্স অগ্রগতি ও সম্পন্ন পাঠসমূহ',
      count: storageOverview?.personalCounts.dailyCourseDays ?? 0,
    },
    {
      labelEn: 'Vocabulary, Grammar, Spelling, Sentence, Technical & Games progress',
      labelBn: 'সমস্ত অনুশীলন মডিউলের অগ্রগতি ও প্রিয় তালিকা',
      count:
        (storageOverview?.personalCounts.userProgress ?? 0) +
        (storageOverview?.personalCounts.favorites ?? 0),
    },
    {
      labelEn: 'Practice session history & daily activity logs',
      labelBn: 'অনুশীলন সেশন ইতিহাস ও দৈনিক কার্যক্রম',
      count:
        (storageOverview?.personalCounts.practiceHistory ?? 0) +
        (storageOverview?.personalCounts.dailyActivities ?? 0),
    },
    {
      labelEn: 'Saved wrong answers, mistakes & spaced revision queue',
      labelBn: 'ভুলের রেকর্ড এবং রিভিশন তালিকা',
      count:
        (storageOverview?.personalCounts.mistakes ?? 0) +
        (storageOverview?.personalCounts.revision ?? 0),
    },
    {
      labelEn: 'Personal Notebook notes, custom words & saved expressions',
      labelBn: 'ব্যক্তিগত নোটবুক, শব্দ নোট ও অভিব্যক্তি',
      count: storageOverview?.personalCounts.notebook ?? 0,
    },
    {
      labelEn: 'Voice Studio selection, theme & personal ORVY preferences',
      labelBn: 'ভয়েস স্টুডিও পছন্দ, থিম ও ব্যক্তিগত সেটিংস',
      count: storageOverview?.localStorageKeyCount ?? 0,
    },
  ];

  const handleBackupClick = async () => {
    await onExportBackupFirst();
    setBackupDownloaded(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-orvy-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-[#111821]">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 border-b border-rose-200/80 bg-rose-50/80 px-5 py-4 dark:border-rose-900/50 dark:bg-rose-950/30">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-300">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h3
                id="reset-orvy-modal-title"
                className="font-display text-base font-bold text-rose-950 dark:text-rose-100"
              >
                {step === 1
                  ? isBn
                    ? 'অরভি (ORVY) রিসেট করবেন?'
                    : 'Reset ORVY — Start Fresh?'
                  : isBn
                    ? 'চূড়ান্ত নিশ্চিতকরণ প্রয়োজন'
                    : 'Final Reset Confirmation'}
              </h3>
              <p className="mt-0.5 text-xs text-rose-800 dark:text-rose-300">
                {isBn
                  ? 'ধাপ ২-এ না গিয়ে কোনো ডেটা মুছবে না। এই পরিবর্তন স্থায়ী।'
                  : `Step ${step} of 2 · This permanently deletes personal data stored in this browser.`}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isResetting}
            onClick={onCancel}
            aria-label={isBn ? 'বন্ধ করুন' : 'Close dialog'}
            className="rounded-lg p-1.5 text-rose-700 hover:bg-rose-100 disabled:opacity-40 dark:text-rose-300 dark:hover:bg-rose-900/40"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="space-y-4 p-5">
          {step === 1 ? (
            <>
              <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#0D131A]">
                <div className="text-xs">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    {isBn
                      ? 'রিসেট করার আগে ব্যাকআপ নিয়ে রাখতে পারেন'
                      : 'Recommend exporting a backup first'}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">
                    {backupDownloaded
                      ? isBn
                        ? 'ব্যাকআপ ডাউনলোড সম্পন্ন হয়েছে।'
                        : 'Backup file downloaded safely.'
                      : isBn
                        ? 'পরে যেকোনো সময় ডেটা ও নোট ফিরিয়ে আনা যাবে।'
                        : 'Allows restoring your notes and history later.'}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isResetting}
                  onClick={() => void handleBackupClick()}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#111821] dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isBn ? 'আগে ব্যাকআপ নিন' : 'Export Backup First'}</span>
                </button>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {isBn
                    ? 'যে ব্যক্তিগত তথ্যগুলো স্থায়ীভাবে মুছে ফেলা হবে:'
                    : 'Personal data categories to be removed:'}
                </p>
                <ul className="space-y-1.5 rounded-xl border border-rose-200/80 bg-rose-50/40 p-3 text-xs text-slate-700 dark:border-rose-900/40 dark:bg-rose-950/15 dark:text-slate-300">
                  {personalCategories.map((item) => (
                    <li
                      key={item.labelEn}
                      className="flex items-center justify-between gap-2"
                    >
                      <span>{isBn ? item.labelBn : item.labelEn}</span>
                      <span className="shrink-0 font-semibold tabular-nums text-rose-700 dark:text-rose-300">
                        {item.count}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1.5 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 text-xs text-emerald-950 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-200">
                <div className="flex items-center gap-1.5 font-semibold">
                  <ShieldCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                  <span>
                    {isBn
                      ? 'সুরক্ষিত বিল্ট-ইন পাঠ্যক্রম (মুছবে না):'
                      : 'Protected Built-in Content (Will NOT be deleted):'}
                  </span>
                </div>
                <p className="text-[11px] opacity-90">
                  {isBn
                    ? `Oxford 3000 ও টেকনিক্যাল শব্দকোষ (${storageOverview?.protectedCounts.words.toLocaleString() ?? 'সব'} শব্দ), ৯০ দিনের দৈনিক কোর্স পাঠ, ব্যাকরণ, বাক্য গঠন অনুশীলন এবং অ্যাপের মূল ফাইল।`
                    : `Oxford 3000 & Technical English dictionaries (${storageOverview?.protectedCounts.words.toLocaleString() ?? 'all'} words), 90-Day Daily Course lessons, Grammar, Sentence Building datasets, and unrelated browser storage.`}
                </p>
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {isBn ? (
                  <>
                    এটি নিশ্চিত করতে নিচের বক্সে ঠিক এই লেখাটি টাইপ করুন:{' '}
                    <strong className="font-mono text-rose-700 dark:text-rose-300">
                      {RESET_ORVY_PHRASE}
                    </strong>
                  </>
                ) : (
                  <>
                    To confirm permanent deletion of all your personal learning history and preferences, type{' '}
                    <strong className="font-mono text-rose-700 dark:text-rose-300">
                      {RESET_ORVY_PHRASE}
                    </strong>{' '}
                    below:
                  </>
                )}
              </p>

              <input
                type="text"
                autoFocus
                disabled={isResetting}
                value={typedPhrase}
                onChange={(e) => setTypedPhrase(e.target.value)}
                placeholder={RESET_ORVY_PHRASE}
                aria-label={isBn ? 'RESET ORVY টাইপ করুন' : 'Type RESET ORVY to confirm'}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-600 focus:outline-none dark:border-slate-700 dark:bg-[#0D131A] dark:text-slate-100"
              />
            </div>
          )}

          {errorMessage ? (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200"
            >
              {errorMessage}
            </div>
          ) : null}
        </div>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 dark:border-slate-800 dark:bg-[#0D131A]">
          <button
            type="button"
            disabled={isResetting}
            onClick={onCancel}
            className="inline-flex h-9 items-center rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-45 dark:border-slate-700 dark:bg-[#111821] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {isBn ? 'বাতিল' : 'Cancel'}
          </button>

          {step === 1 ? (
            <button
              type="button"
              disabled={isResetting}
              onClick={() => setStep(2)}
              className="inline-flex h-9 items-center rounded-lg bg-rose-700 px-4 text-xs font-semibold text-white hover:bg-rose-800 dark:bg-rose-600 dark:hover:bg-rose-500"
            >
              {isBn ? 'পরবর্তী ধাপে যান' : 'Continue to Confirmation'}
            </button>
          ) : (
            <button
              type="button"
              disabled={!isPhraseExact || isResetting}
              onClick={() => void onConfirmReset(typedPhrase)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rose-700 px-4 text-xs font-semibold text-white transition-colors hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-rose-600 dark:hover:bg-rose-500"
            >
              {isResetting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>{isBn ? 'রিসেট হচ্ছে...' : 'Resetting ORVY...'}</span>
                </>
              ) : (
                <>
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isBn ? 'সব ব্যক্তিগত ডেটা মুছুন' : 'Reset ORVY — Start Fresh'}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
