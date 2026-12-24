import { useRef, type ChangeEvent } from 'react';
import { Download, Upload, X } from 'lucide-react';
import type { NotebookUiLanguage } from '@/src/types/index.ts';

interface NotebookBackupBarProps {
  uiLanguage: NotebookUiLanguage;
  totalCount: number;
  notice: {
    kind: 'success' | 'error';
    textEn: string;
    textBn: string;
  } | null;
  onDismissNotice: () => void;
  onExport: () => Promise<void>;
  onImportFile: (file: File) => Promise<void>;
}

export function NotebookBackupBar({
  uiLanguage,
  totalCount,
  notice,
  onDismissNotice,
  onExport,
  onImportFile,
}: NotebookBackupBarProps) {
  const isBn = uiLanguage === 'bn';
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void onImportFile(file);
    }
    e.target.value = '';
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#111821]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            {isBn ? 'স্থানীয় ব্যাকআপ ও পুনরুদ্ধার (Notebook Backup)' : 'Local Notebook Backup'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {isBn
              ? 'আপনার সংরক্ষিত নোট, শব্দ ও অভিব্যক্তিগুলো JSON ফাইলে সংরক্ষণ বা পুনরায় ইমপোর্ট করুন (অন্য কোনো ডেটা মুছবে না)।'
              : 'Export your notebook entries as JSON or import a validated backup without overwriting unrelated data.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={totalCount === 0}
            onClick={() => void onExport()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isBn ? 'ব্যাকআপ ডাউনলোড' : 'Export JSON'}</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isBn ? 'ব্যাকআপ ইমপোর্ট' : 'Import Backup'}</span>
          </button>
        </div>
      </div>

      {notice ? (
        <div
          className={`mt-3 flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
            notice.kind === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
              : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
          }`}
        >
          <span>{isBn ? notice.textBn : notice.textEn}</span>
          <button
            type="button"
            onClick={onDismissNotice}
            aria-label="Dismiss backup notice"
            className="shrink-0 opacity-75 hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </section>
  );
}
