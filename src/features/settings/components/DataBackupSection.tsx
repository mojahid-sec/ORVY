import { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Download,
  HardDrive,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import type {
  BackupInspectionSummary,
  SettingsStorageOverview,
} from '../services/settingsCenter.service.ts';

interface DataBackupSectionProps {
  storageOverview?: SettingsStorageOverview;
  onExportBackup: () => Promise<void>;
  onInspectBackupFile: (rawText: string) => BackupInspectionSummary;
  onApplyBackupImport: (
    summary: BackupInspectionSummary,
    mode: 'merge' | 'replace'
  ) => Promise<{ importedRecords: number; skippedExisting: number }>;
  isBn: boolean;
}

function formatBytes(bytes: number | null): string | null {
  if (bytes === null || bytes < 0) return null;
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}

export function DataBackupSection({
  storageOverview,
  onExportBackup,
  onInspectBackupFile,
  onApplyBackupImport,
  isBn,
}: DataBackupSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importPreview, setImportPreview] = useState<BackupInspectionSummary | null>(null);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleExportClick = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setFeedback(null);
    try {
      await onExportBackup();
      setFeedback({
        ok: true,
        text: isBn
          ? 'সম্পূর্ণ ব্যক্তিগত শেখার ব্যাকআপ (.json) ডাউনলোড হয়েছে।'
          : 'Complete personal backup (.json) downloaded.',
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text:
          err instanceof Error
            ? err.message
            : isBn
              ? 'ব্যাকআপ ডাউনলোড ব্যর্থ হয়েছে।'
              : 'Failed to export backup.',
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    setFeedback(null);
    setImportPreview(null);
    try {
      const text = await file.text();
      const summary = onInspectBackupFile(text);
      setImportPreview(summary);
      setImportMode('merge');
    } catch (err) {
      setFeedback({
        ok: false,
        text:
          err instanceof Error
            ? err.message
            : isBn
              ? 'অবৈধ ব্যাকআপ ফাইল।'
              : 'Invalid ORVY backup file.',
      });
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleConfirmImport = async () => {
    if (!importPreview || isImporting) return;
    setIsImporting(true);
    setFeedback(null);
    try {
      const res = await onApplyBackupImport(importPreview, importMode);
      setImportPreview(null);
      setFeedback({
        ok: true,
        text: isBn
          ? `${res.importedRecords}টি রেকর্ড ইমপোর্ট হয়েছে (${res.skippedExisting}টি বিদ্যমান রেকর্ড সুরক্ষিত)।`
          : `Restored ${res.importedRecords} record(s) (${res.skippedExisting} existing record(s) preserved).`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text:
          err instanceof Error
            ? err.message
            : isBn
              ? 'ব্যাকআপ ইমপোর্ট ব্যর্থ হয়েছে।'
              : 'Failed to import backup file.',
      });
    } finally {
      setIsImporting(false);
    }
  };

  const usageFormatted = formatBytes(storageOverview?.storageUsageBytes ?? null);
  const quotaFormatted = formatBytes(storageOverview?.storageQuotaBytes ?? null);

  return (
    <section
      aria-labelledby="settings-data-backup-heading"
      className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111821]"
    >
      {/* Header + Action Buttons */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-start dark:border-slate-800">
        <div className="flex items-start gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            <Database className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="settings-data-backup-heading"
              className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              {isBn ? 'ডেটা ও ব্যাকআপ' : 'Data & Backup'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {isBn
                ? 'আপনার সমস্ত শেখার তথ্য ও নোট সম্পূর্ণ স্থানীয়ভাবে এই ব্রাউজারে সংরক্ষিত থাকে। কোন ক্লাউড অ্যাকাউন্ট প্রয়োজন নেই।'
                : 'Your learning history, notes, and settings are stored locally inside this browser via IndexedDB & LocalStorage.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={isExporting || isImporting}
            onClick={() => void handleExportClick()}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {isExporting
                ? isBn
                  ? 'এক্সপোর্ট হচ্ছে...'
                  : 'Exporting...'
                : isBn
                  ? 'সম্পূর্ণ ব্যাকআপ নিন'
                  : 'Export Personal Backup'}
            </span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            aria-label={isBn ? 'ব্যাকআপ ফাইল নির্বাচন করুন' : 'Import ORVY backup JSON file'}
            className="hidden"
            onChange={(e) => void handleFileSelected(e.target.files?.[0])}
          />

          <button
            type="button"
            disabled={isExporting || isImporting}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isBn ? 'ব্যাকআপ ইমপোর্ট করুন' : 'Import Backup'}</span>
          </button>
        </div>
      </div>

      {/* Measured Local Storage Breakdown */}
      {storageOverview && (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#0D131A]">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isBn ? 'ব্যক্তিগত শেখার রেকর্ড' : 'Personal Learning Records'}
            </p>
            <p className="mt-1 font-display text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {storageOverview.personalCounts.totalPersonalRecords.toLocaleString()}
            </p>
            <p className="mt-0.5 text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
              {isBn
                ? `কোর্স: ${storageOverview.personalCounts.dailyCourseDays} · নোট: ${storageOverview.personalCounts.notebook} · সেশন: ${storageOverview.personalCounts.practiceHistory}`
                : `Course: ${storageOverview.personalCounts.dailyCourseDays} · Notes: ${storageOverview.personalCounts.notebook} · Sessions: ${storageOverview.personalCounts.practiceHistory}`}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#0D131A]">
            <div className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isBn ? 'বিল্ট-ইন সুরক্ষিত পাঠ্য' : 'Built-in Learning Content'}</span>
            </div>
            <p className="mt-1 font-display text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {storageOverview.protectedCounts.words.toLocaleString()}{' '}
              <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                {isBn ? 'শব্দ' : 'words'}
              </span>
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {isBn
                ? 'অক্সফোর্ড ৩০০০, টেকনিক্যাল ও ৯০-দিনের পাঠ্যক্রম'
                : 'Oxford 3000, Technical English & 90-Day Course'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#0D131A]">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <HardDrive className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isBn ? 'ব্রাউজার স্টোরেজ' : 'Browser Storage Usage'}</span>
            </div>
            <p className="mt-1 font-display text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {usageFormatted ?? `${storageOverview.localStorageKeyCount} ${isBn ? 'কী' : 'keys'}`}
            </p>
            <p className="mt-0.5 text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
              {quotaFormatted
                ? isBn
                  ? `মোট উপলব্ধ কোটা: ${quotaFormatted}`
                  : `Available quota: ${quotaFormatted}`
                : isBn
                  ? `পছন্দের কী সংরক্ষিত: ${storageOverview.localStorageKeyCount}টি`
                  : `${storageOverview.localStorageKeyCount} ORVY preference keys stored`}
            </p>
          </div>
        </div>
      )}

      {/* Feedback Banner */}
      {feedback && (
        <div
          role={feedback.ok ? 'status' : 'alert'}
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
            feedback.ok
              ? 'border-emerald-200 bg-emerald-50/80 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200'
              : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200'
          }`}
        >
          <span className="flex items-center gap-2">
            {feedback.ok ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{feedback.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="shrink-0 font-semibold underline hover:no-underline"
          >
            {isBn ? 'বন্ধ' : 'Dismiss'}
          </button>
        </div>
      )}

      {/* Validated Import Preview & Protection Mode Panel */}
      {importPreview && (
        <div className="space-y-4 rounded-xl border border-emerald-300 bg-emerald-50/40 p-4 dark:border-emerald-800/70 dark:bg-emerald-950/20">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {isBn ? 'যাচাইকৃত ব্যাকআপ প্রিভিউ' : 'Validated Backup Ready to Restore'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {isBn
                  ? `মোট ${importPreview.totalRecords}টি রেকর্ড পাওয়া গেছে · রপ্তানি: ${new Date(importPreview.package.exportedAt).toLocaleDateString()}`
                  : `Found ${importPreview.totalRecords} personal record(s) · Exported ${new Date(importPreview.package.exportedAt).toLocaleDateString()}`}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs text-slate-700 sm:grid-cols-4 dark:text-slate-300">
            <span>
              {isBn ? 'কোর্স দিন: ' : 'Course days: '}
              <strong>{importPreview.counts.dailyCourseDays}</strong>
            </span>
            <span>
              {isBn ? 'অগ্রগতি: ' : 'Progress: '}
              <strong>{importPreview.counts.userProgress}</strong>
            </span>
            <span>
              {isBn ? 'নোটবুক: ' : 'Notebook: '}
              <strong>{importPreview.counts.notebook}</strong>
            </span>
            <span>
              {isBn ? 'সেশন: ' : 'Sessions: '}
              <strong>{importPreview.counts.practiceHistory}</strong>
            </span>
          </div>

          {/* Protection Mode Selector */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              {isBn ? 'ইমপোর্ট পদ্ধতি বেছে নিন:' : 'Choose import behavior:'}
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setImportMode('merge')}
                className={`rounded-lg border p-2.5 text-left text-xs transition-colors ${
                  importMode === 'merge'
                    ? 'border-emerald-600 bg-white dark:border-emerald-500 dark:bg-[#111821]'
                    : 'border-slate-200 bg-white/60 dark:border-slate-800 dark:bg-[#0D131A]'
                }`}
              >
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  {isBn
                    ? 'নিরাপদ মার্জ (প্রস্তাবিত)'
                    : 'Safe Merge (Keep Existing)'}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {isBn
                    ? 'বিদ্যমান রেকর্ড অক্ষত রেখে কেবল অনুপস্থিত আইটেম যোগ করে'
                    : 'Protects current records and imports only missing entries'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setImportMode('replace')}
                className={`rounded-lg border p-2.5 text-left text-xs transition-colors ${
                  importMode === 'replace'
                    ? 'border-amber-500 bg-white dark:border-amber-500 dark:bg-[#111821]'
                    : 'border-slate-200 bg-white/60 dark:border-slate-800 dark:bg-[#0D131A]'
                }`}
              >
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  {isBn ? 'ব্যাকআপ দিয়ে প্রতিস্থাপন' : 'Restore & Replace Personal Data'}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {isBn
                    ? 'বর্তমান ব্যক্তিগত তথ্য মুছে ব্যাকআপের অবস্থা ফিরিয়ে আনে'
                    : 'Replaces current personal records with this backup'}
                </p>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              disabled={isImporting}
              onClick={() => setImportPreview(null)}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111821] dark:text-slate-200"
            >
              {isBn ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="button"
              disabled={isImporting}
              onClick={() => void handleConfirmImport()}
              className="rounded-lg bg-emerald-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              {isImporting
                ? isBn
                  ? 'ইমপোর্ট হচ্ছে...'
                  : 'Importing...'
                : isBn
                  ? 'ব্যাকআপ প্রয়োগ করুন'
                  : 'Apply Backup'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
