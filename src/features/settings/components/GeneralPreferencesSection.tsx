import { Check, Globe, HardDrive } from 'lucide-react';

interface GeneralPreferencesSectionProps {
  globalLanguage: 'en' | 'bn';
  onGlobalLanguageChange: (lang: 'en' | 'bn') => void;
  offlineModeEnabled: boolean;
  onOfflineModeChange: (enabled: boolean) => void;
  savedFeedback: string | null;
  isBn: boolean;
}

export function GeneralPreferencesSection({
  globalLanguage,
  onGlobalLanguageChange,
  offlineModeEnabled,
  onOfflineModeChange,
  savedFeedback,
  isBn,
}: GeneralPreferencesSectionProps) {
  return (
    <section
      aria-labelledby="settings-general-heading"
      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111821]"
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              <Globe className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="settings-general-heading"
                className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                {isBn ? 'সাধারণ পছন্দসমূহ' : 'General Preferences'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isBn
                  ? 'অ্যাপ্লিকেশনের ভাষা ও অফলাইন আচরণ'
                  : 'Default interface language and local operation'}
              </p>
            </div>
          </div>

          {savedFeedback ? (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{savedFeedback}</span>
            </span>
          ) : null}
        </div>

        {/* Application Language Default */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              {isBn ? 'অ্যাপের ডিফল্ট ভাষা' : 'Default Module Language'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isBn
                ? 'সমর্থিত মডিউলগুলোতে বাংলা বা ইংরেজি ইন্টারফেস প্রয়োগ করে'
                : 'Applies English or বাংলা across bilingual ORVY modules'}
            </p>
          </div>

          <div
            role="group"
            aria-label={isBn ? 'ডিফল্ট ভাষা' : 'Default module language'}
            className="inline-flex shrink-0 rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-[#0D131A]"
          >
            <button
              type="button"
              onClick={() => onGlobalLanguageChange('en')}
              aria-pressed={globalLanguage === 'en'}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                globalLanguage === 'en'
                  ? 'bg-white text-emerald-700 shadow-xs dark:bg-[#18222E] dark:text-emerald-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onGlobalLanguageChange('bn')}
              aria-pressed={globalLanguage === 'bn'}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                globalLanguage === 'bn'
                  ? 'bg-white text-emerald-700 shadow-xs dark:bg-[#18222E] dark:text-emerald-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              বাংলা
            </button>
          </div>
        </div>

        {/* Local-first Offline Storage Behavior */}
        <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3.5 dark:border-slate-800/80">
          <div className="flex items-start gap-2.5">
            <HardDrive
              className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {isBn ? 'লোকাল-ফার্স্ট অফলাইন সংরক্ষণ' : 'Offline Local Storage Mode'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isBn
                  ? 'অগ্রগতি এবং শব্দকোষ সরাসরি ব্রাউজারে সংরক্ষিত থাকে'
                  : 'Keep dictionaries and learning records ready offline in IndexedDB'}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={offlineModeEnabled}
            aria-label={isBn ? 'অফলাইন লোকাল সংরক্ষণ চালু বা বন্ধ করুন' : 'Toggle offline local storage mode'}
            onClick={() => onOfflineModeChange(!offlineModeEnabled)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 ${
              offlineModeEnabled
                ? 'border-emerald-700 bg-emerald-700 dark:border-emerald-500 dark:bg-emerald-600'
                : 'border-slate-300 bg-slate-200 dark:border-slate-700 dark:bg-slate-800'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                offlineModeEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>
    </section>
  );
}
