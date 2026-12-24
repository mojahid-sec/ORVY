import { useEffect, useState } from 'react';
import { AlertTriangle, Download, ShieldCheck, X } from 'lucide-react';
import type { SpellingUiLanguage } from '@/src/types/index.ts';

export interface SpellingConfirmDialogProps {
  isOpen: boolean;
  uiLanguage: SpellingUiLanguage;
  titleEn: string;
  titleBn: string;
  descriptionEn: string;
  descriptionBn: string;
  itemsToDelete: ReadonlyArray<{ labelEn: string; labelBn: string; count?: number | string }>;
  protectedItems: ReadonlyArray<{ labelEn: string; labelBn: string }>;
  confirmLabelEn: string;
  confirmLabelBn: string;
  requireSecondConfirm?: boolean;
  secondConfirmCheckEn?: string;
  secondConfirmCheckBn?: string;
  variant?: 'warning' | 'danger';
  isProcessing: boolean;
  onOfferBackup?: () => Promise<void>;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}

export function SpellingConfirmDialog({
  isOpen,
  uiLanguage,
  titleEn,
  titleBn,
  descriptionEn,
  descriptionBn,
  itemsToDelete,
  protectedItems,
  confirmLabelEn,
  confirmLabelBn,
  requireSecondConfirm = false,
  secondConfirmCheckEn,
  secondConfirmCheckBn,
  variant = 'warning',
  isProcessing,
  onOfferBackup,
  onConfirm,
  onCancel,
}: SpellingConfirmDialogProps) {
  const isBn = uiLanguage === 'bn';
  const [step, setStep] = useState<1 | 2>(1);
  const [acknowledged, setAcknowledged] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setAcknowledged(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isProcessing) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isProcessing, onCancel]);

  if (!isOpen) {
    return null;
  }

  const handleBackupClick = async () => {
    if (!onOfferBackup || isExporting || isProcessing) {
      return;
    }
    setIsExporting(true);
    try {
      await onOfferBackup();
    } finally {
      setIsExporting(false);
    }
  };

  const canExecuteConfirm =
    !isProcessing && (!requireSecondConfirm || (step === 2 && acknowledged));

  const isDanger = variant === 'danger';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="spelling-confirm-dialog-title"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6 dark:border-slate-800 dark:bg-[#111821]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-start gap-3">
            <div
              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                isDanger
                  ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400'
                  : 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400'
              }`}
            >
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3
                id="spelling-confirm-dialog-title"
                className="font-display text-base font-bold text-slate-900 dark:text-slate-100"
              >
                {isBn ? titleBn : titleEn}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {isBn ? descriptionBn : descriptionEn}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isProcessing}
            onClick={onCancel}
            aria-label={isBn ? 'বন্ধ করুন' : 'Close dialog'}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Exact Impact Summary */}
        <div className="mt-4 space-y-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              {isBn ? 'যে তথ্যগুলো মুছে ফেলা বা রিসেট করা হবে:' : 'What will be deleted or reset:'}
            </p>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              {itemsToDelete.map((item, idx) => (
                <li key={idx} className="flex items-center justify-between gap-2">
                  <span>• {isBn ? item.labelBn : item.labelEn}</span>
                  {item.count !== undefined ? (
                    <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {item.count}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3.5 dark:border-emerald-900/50 dark:bg-emerald-950/25">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {isBn ? 'সুরক্ষিত থাকবে (মুছবে না):' : 'Safely preserved (never deleted):'}
              </span>
            </div>
            <ul className="mt-1.5 space-y-1 text-xs text-emerald-900/85 dark:text-emerald-200/90">
              {protectedItems.map((item, idx) => (
                <li key={idx}>• {isBn ? item.labelBn : item.labelEn}</li>
              ))}
            </ul>
          </div>

          {onOfferBackup ? (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/40">
              <span className="text-xs text-slate-600 dark:text-slate-300">
                {isBn
                  ? 'মুছে ফেলার আগে JSON ব্যাকআপ সংরক্ষণ করতে পারেন:'
                  : 'Optional: save a JSON backup before deleting:'}
              </span>
              <button
                type="button"
                disabled={isExporting || isProcessing}
                onClick={() => void handleBackupClick()}
                className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isExporting ? '...' : isBn ? 'ব্যাকআপ' : 'Export JSON'}</span>
              </button>
            </div>
          ) : null}

          {requireSecondConfirm && step === 2 ? (
            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 text-xs text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200">
              <input
                type="checkbox"
                checked={acknowledged}
                disabled={isProcessing}
                onChange={(e) => setAcknowledged(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-rose-300 accent-rose-700"
              />
              <span className="font-medium leading-relaxed">
                {isBn
                  ? secondConfirmCheckBn ??
                    'আমি নিশ্চিত যে সব বানান অগ্রগতি, ভুল উত্তর, সংরক্ষিত তালিকা এবং সেশন ইতিহাস স্থায়ীভাবে মুছে যাবে।'
                  : secondConfirmCheckEn ??
                    'I understand this will permanently erase all Spelling progress, wrong-answer records, saved spelling words, and spelling history.'}
              </span>
            </label>
          ) : null}
        </div>

        {/* Footer Actions */}
        <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
          <button
            type="button"
            disabled={isProcessing}
            onClick={onCancel}
            className="inline-flex min-h-9 items-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {isBn ? 'বাতিল করুন' : 'Cancel'}
          </button>

          {requireSecondConfirm && step === 1 ? (
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => setStep(2)}
              className="inline-flex min-h-9 items-center rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-50 dark:bg-rose-600 dark:hover:bg-rose-500"
            >
              {isBn ? 'দ্বিতীয় নিশ্চিতকরণে যান' : 'Continue to Final Confirmation'}
            </button>
          ) : (
            <button
              type="button"
              disabled={!canExecuteConfirm}
              onClick={() => void onConfirm()}
              className={`inline-flex min-h-9 items-center rounded-lg px-4 py-2 text-xs font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                isDanger
                  ? 'bg-rose-700 hover:bg-rose-800 dark:bg-rose-600 dark:hover:bg-rose-500'
                  : 'bg-amber-700 hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-500'
              }`}
            >
              {isProcessing
                ? isBn
                  ? 'সম্পন্ন হচ্ছে...'
                  : 'Processing...'
                : isBn
                  ? confirmLabelBn
                  : confirmLabelEn}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
