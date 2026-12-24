import { BookOpen, Check } from 'lucide-react';
import type { AppSettings, SpellingFilterState } from '@/src/types/index.ts';
import type { SpellingDefaultPrefsView } from '../services/settingsCenter.service.ts';

interface LearningPreferencesSectionProps {
  settings: AppSettings;
  spellingDefaults: SpellingDefaultPrefsView;
  onUpdateAppSettings: (
    patch: Partial<
      Pick<
        AppSettings,
        | 'dailyGoalMinutes'
        | 'dailyNewWordsGoal'
        | 'dailyReviewGoal'
        | 'autoPlayAudio'
        | 'showPhonetics'
      >
    >
  ) => void;
  onUpdateSpellingDefaults: (patch: Partial<SpellingDefaultPrefsView>) => void;
  savedFeedback: string | null;
  isBn: boolean;
}

const DIFFICULTY_OPTIONS: Array<{
  id: SpellingFilterState['difficulty'];
  labelEn: string;
  labelBn: string;
}> = [
  { id: 'all', labelEn: 'All Levels', labelBn: 'সব স্তর' },
  { id: 'beginner', labelEn: 'Beginner (A1)', labelBn: 'শুরু (A1)' },
  { id: 'elementary', labelEn: 'Elementary (A2)', labelBn: 'প্রাথমিক (A2)' },
  { id: 'intermediate', labelEn: 'Intermediate (B1)', labelBn: 'মধ্যম (B1)' },
  { id: 'upper_intermediate', labelEn: 'Upper-Int (B2)', labelBn: 'উচ্চ-মধ্যম (B2)' },
  { id: 'advanced', labelEn: 'Advanced (C1–C2)', labelBn: 'উন্নত (C1–C2)' },
];

export function LearningPreferencesSection({
  settings,
  spellingDefaults,
  onUpdateAppSettings,
  onUpdateSpellingDefaults,
  savedFeedback,
  isBn,
}: LearningPreferencesSectionProps) {
  return (
    <section
      aria-labelledby="settings-learning-heading"
      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111821]"
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="settings-learning-heading"
                className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                {isBn ? 'শেখার পছন্দসমূহ' : 'Learning Preferences'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isBn
                  ? 'দৈনিক লক্ষ্য, অনুশীলনের স্তর ও উচ্চারণ সহায়ক'
                  : 'Daily targets, spelling defaults, and study helpers'}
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

        {/* Daily Goals Row */}
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {isBn ? 'দৈনিক সময় লক্ষ্য' : 'Daily Study Goal'}
            </span>
            <select
              value={settings.dailyGoalMinutes}
              onChange={(e) =>
                onUpdateAppSettings({ dailyGoalMinutes: Number(e.target.value) })
              }
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0D131A] dark:text-slate-100"
            >
              {[10, 15, 20, 30, 45, 60].map((m) => (
                <option key={m} value={m}>
                  {m} {isBn ? 'মিনিট' : 'min / day'}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {isBn ? 'নতুন শব্দ লক্ষ্য' : 'Daily New Words'}
            </span>
            <select
              value={settings.dailyNewWordsGoal}
              onChange={(e) =>
                onUpdateAppSettings({ dailyNewWordsGoal: Number(e.target.value) })
              }
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0D131A] dark:text-slate-100"
            >
              {[5, 10, 15, 20, 30].map((w) => (
                <option key={w} value={w}>
                  {w} {isBn ? 'টি শব্দ' : 'words'}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {isBn ? 'দৈনিক রিভিশন লক্ষ্য' : 'Daily Revision Goal'}
            </span>
            <select
              value={settings.dailyReviewGoal}
              onChange={(e) =>
                onUpdateAppSettings({ dailyReviewGoal: Number(e.target.value) })
              }
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0D131A] dark:text-slate-100"
            >
              {[10, 15, 25, 40, 50].map((r) => (
                <option key={r} value={r}>
                  {r} {isBn ? 'আইটেম' : 'items'}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Spelling Practice Defaults */}
        <div className="grid gap-3 border-t border-slate-100 pt-3.5 sm:grid-cols-2 dark:border-slate-800/80">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {isBn ? 'বানান অনুশীলনের ডিফল্ট স্তর' : 'Spelling Default Difficulty'}
            </span>
            <select
              value={spellingDefaults.difficulty}
              onChange={(e) =>
                onUpdateSpellingDefaults({
                  difficulty: e.target.value as SpellingFilterState['difficulty'],
                })
              }
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0D131A] dark:text-slate-100"
            >
              {DIFFICULTY_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {isBn ? opt.labelBn : opt.labelEn}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {isBn ? 'বানান সেশনের প্রশ্ন সংখ্যা' : 'Spelling Session Length'}
            </span>
            <select
              value={spellingDefaults.sessionSize}
              onChange={(e) =>
                onUpdateSpellingDefaults({
                  sessionSize: Number(e.target.value) as SpellingFilterState['sessionSize'],
                })
              }
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0D131A] dark:text-slate-100"
            >
              {[10, 20, 30, 50].map((s) => (
                <option key={s} value={s}>
                  {s} {isBn ? 'প্রশ্ন' : 'questions'}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Toggle Helpers */}
        <div className="space-y-3 border-t border-slate-100 pt-3.5 dark:border-slate-800/80">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {isBn ? 'উচ্চারণ সংকেত (Phonetics) দেখান' : 'Show Phonetics'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isBn
                  ? 'শব্দ কার্ডে IPA ও বাংলা উচ্চারণ সংকেত সংরক্ষণ করে'
                  : 'Preserve IPA and pronunciation hints where available'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.showPhonetics}
              aria-label={isBn ? 'উচ্চারণ সংকেত দেখান' : 'Toggle show phonetics'}
              onClick={() =>
                onUpdateAppSettings({ showPhonetics: !settings.showPhonetics })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 ${
                settings.showPhonetics
                  ? 'border-emerald-700 bg-emerald-700 dark:border-emerald-500 dark:bg-emerald-600'
                  : 'border-slate-300 bg-slate-200 dark:border-slate-700 dark:bg-slate-800'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                  settings.showPhonetics ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {isBn ? 'স্বয়ংক্রিয় উচ্চারণ প্লেব্যাক' : 'Auto-Play Word Audio'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isBn
                  ? 'নতুন প্রশ্ন বা ফ্ল্যাশকার্ড খুললে স্বয়ংক্রিয়ভাবে উচ্চারণ শোনাবে'
                  : 'Automatically speak pronunciation when opening study prompts'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.autoPlayAudio}
              aria-label={isBn ? 'স্বয়ংক্রিয় উচ্চারণ' : 'Toggle auto-play audio'}
              onClick={() =>
                onUpdateAppSettings({ autoPlayAudio: !settings.autoPlayAudio })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 ${
                settings.autoPlayAudio
                  ? 'border-emerald-700 bg-emerald-700 dark:border-emerald-500 dark:bg-emerald-600'
                  : 'border-slate-300 bg-slate-200 dark:border-slate-700 dark:bg-slate-800'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                  settings.autoPlayAudio ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
