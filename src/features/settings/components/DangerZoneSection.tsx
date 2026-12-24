import { AlertTriangle, CheckCircle2, Trash2 } from 'lucide-react';
import type { FullResetResult } from '../services/settingsCenter.service.ts';

interface DangerZoneSectionProps {
  onRequestReset: () => void;
  resetSuccess: FullResetResult | null;
  onDismissSuccess: () => void;
  isResetting: boolean;
  isBn: boolean;
}

export function DangerZoneSection({
  onRequestReset,
  resetSuccess,
  onDismissSuccess,
  isResetting,
  isBn,
}: DangerZoneSectionProps) {
  return (
    <section
      aria-labelledby="settings-danger-zone-heading"
      className="space-y-4 rounded-xl border border-rose-200 bg-rose-50/40 p-5 sm:p-6 dark:border-rose-900/60 dark:bg-rose-950/15"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-rose-700 dark:text-rose-400">
              {isBn ? 'সতর্কতা অঞ্চল (Danger Zone)' : 'Danger Zone'}
            </p>
            <h2
              id="settings-danger-zone-heading"
              className="mt-0.5 font-display text-base font-bold text-slate-900 dark:text-slate-100"
            >
              {isBn ? 'Reset ORVY — নতুন করে শুরু করুন' : 'Reset ORVY — Start Fresh'}
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {isBn
                ? 'এই ব্রাউজার থেকে আপনার ব্যক্তিগত শেখার ইতিহাস ও সংরক্ষিত ডেটা স্থায়ীভাবে মুছে ফেলুন এবং প্রথম দিন থেকে নতুনভাবে শেখা শুরু করুন।'
                : 'Permanently remove your personal learning history and saved data from this browser and start learning from the beginning.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={isResetting}
          onClick={onRequestReset}
          className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-lg border border-rose-300 bg-rose-700 px-4 text-xs font-semibold text-white transition-colors hover:bg-rose-800 disabled:opacity-50 sm:self-center dark:border-rose-700 dark:bg-rose-600 dark:hover:bg-rose-500"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isBn ? 'Reset ORVY — নতুন করে শুরু' : 'Reset ORVY — Start Fresh'}</span>
        </button>
      </div>

      {resetSuccess && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-xs text-emerald-900 dark:border-emerald-800/60 dark:bg-[#111821] dark:text-emerald-200"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            <span>
              {isBn
                ? `সফলভাবে ${resetSuccess.deletedPersonalRecords}টি ব্যক্তিগত রেকর্ড ও ${resetSuccess.removedLocalStorageKeys.length}টি সেটিংস কী মুছে নতুন পরিবেশ তৈরি হয়েছে। দিন ১ থেকে কোর্স প্রস্তুত (${resetSuccess.protectedWordsRemaining.toLocaleString()}টি মূল শব্দ সুরক্ষিত)।`
                : `Personal learning data cleared (${resetSuccess.deletedPersonalRecords} database record(s) removed). Fresh Day 1 Daily Course initialized and ${resetSuccess.protectedWordsRemaining.toLocaleString()} built-in dictionary words preserved.`}
            </span>
          </div>
          <button
            type="button"
            onClick={onDismissSuccess}
            className="font-semibold underline hover:no-underline"
          >
            {isBn ? 'বন্ধ' : 'Dismiss'}
          </button>
        </div>
      )}
    </section>
  );
}
