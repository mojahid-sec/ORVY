import { Accessibility } from 'lucide-react';

interface AccessibilitySectionProps {
  reducedMotion: boolean;
  onReducedMotionChange: (enabled: boolean) => void;
  readableScale: boolean;
  onReadableScaleChange: (enabled: boolean) => void;
  isBn: boolean;
}

export function AccessibilitySection({
  reducedMotion,
  onReducedMotionChange,
  readableScale,
  onReadableScaleChange,
  isBn,
}: AccessibilitySectionProps) {
  return (
    <section
      aria-labelledby="settings-accessibility-heading"
      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111821]"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5 dark:border-slate-800">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            <Accessibility className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="settings-accessibility-heading"
              className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              {isBn ? 'অ্যাক্সেসিবিলিটি ও পঠনযোগ্যতা' : 'Accessibility'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isBn
                ? 'আরামদায়ক পড়া ও অ্যানিমেশন নিয়ন্ত্রণ'
                : 'Motion sensitivity and reading comfort controls'}
            </p>
          </div>
        </div>

        {/* Reduced Motion */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              {isBn ? 'অ্যানিমেশন কমান (Reduced Motion)' : 'Reduce Motion'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isBn
                ? 'পেজ ও চার্টের ট্রানজিশন এবং নড়াচড়া কমিয়ে দেয়'
                : 'Minimize UI transitions and animations across ORVY'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={reducedMotion}
            aria-label={isBn ? 'অ্যানিমেশন কমান' : 'Toggle reduce motion'}
            onClick={() => onReducedMotionChange(!reducedMotion)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 ${
              reducedMotion
                ? 'border-emerald-700 bg-emerald-700 dark:border-emerald-500 dark:bg-emerald-600'
                : 'border-slate-300 bg-slate-200 dark:border-slate-700 dark:bg-slate-800'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                reducedMotion ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Enhanced Reading Scale */}
        <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3.5 dark:border-slate-800/80">
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              {isBn ? 'বড় পঠনযোগ্য ফন্ট স্কেল' : 'Comfortable Reading Text Scale'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isBn
                ? 'ইংরেজি ও বাংলা পাঠ পড়তে লেখাগুলো সামান্য বড় করে দেখায়'
                : 'Slightly increase base text size for comfortable long-form reading'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={readableScale}
            aria-label={isBn ? 'বড় ফন্ট স্কেল চালু করুন' : 'Toggle comfortable reading text scale'}
            onClick={() => onReadableScaleChange(!readableScale)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 ${
              readableScale
                ? 'border-emerald-700 bg-emerald-700 dark:border-emerald-500 dark:bg-emerald-600'
                : 'border-slate-300 bg-slate-200 dark:border-slate-700 dark:bg-slate-800'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                readableScale ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>
    </section>
  );
}
