import { useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckSquare,
  PlayCircle,
  Search,
  Square,
  Trash2,
} from 'lucide-react';
import { GRAMMAR_CATEGORIES, GRAMMAR_PRACTICE_MODES } from '@/src/data/grammar/index.ts';
import type {
  GrammarCategoryId,
  GrammarDataOperationResult,
  GrammarMistakeItem,
  GrammarPracticeMode,
  GrammarUiLanguage,
} from '@/src/types/index.ts';
import type { GrammarMistakesFilterState } from '../hooks/useGrammarWorkspace.ts';

export interface GrammarMistakesSectionProps {
  uiLanguage: GrammarUiLanguage;
  mistakes: GrammarMistakeItem[];
  filters: GrammarMistakesFilterState;
  isDataActionPending: boolean;
  lastResult: GrammarDataOperationResult | null;
  onUpdateFilter: <K extends keyof GrammarMistakesFilterState>(
    key: K,
    value: GrammarMistakesFilterState[K]
  ) => void;
  onPracticeQuestions: (questionIds: readonly string[], label: string) => void;
  onOpenLesson: (lessonId: string) => void;
  onToggleSavedTopic: (lessonId: string) => void;
  onDeleteSelectedMistakes: (questionIds: readonly string[]) => Promise<GrammarDataOperationResult>;
  onClearAllMistakes: () => Promise<GrammarDataOperationResult>;
  onResetProgress: () => Promise<GrammarDataOperationResult>;
  onCompleteReset: () => Promise<GrammarDataOperationResult>;
}

type ConfirmModalAction = 'clear_mistakes' | 'reset_progress' | 'complete_reset' | null;

export function GrammarMistakesSection({
  uiLanguage,
  mistakes,
  filters,
  isDataActionPending,
  lastResult,
  onUpdateFilter,
  onPracticeQuestions,
  onOpenLesson,
  onToggleSavedTopic,
  onDeleteSelectedMistakes,
  onClearAllMistakes,
  onResetProgress,
  onCompleteReset,
}: GrammarMistakesSectionProps) {
  const isBn = uiLanguage === 'bn';
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>([]);
  const [confirmAction, setConfirmAction] = useState<ConfirmModalAction>(null);

  const toggleSelect = (questionId: string) => {
    setSelectedQuestionIds((prev) =>
      prev.includes(questionId) ? prev.filter((id) => id !== questionId) : [...prev, questionId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedQuestionIds.length === mistakes.length) {
      setSelectedQuestionIds([]);
    } else {
      setSelectedQuestionIds(mistakes.map((m) => m.questionId));
    }
  };

  const handleConfirmModalAction = async () => {
    const action = confirmAction;
    setConfirmAction(null);
    if (action === 'clear_mistakes') {
      setSelectedQuestionIds([]);
      await onClearAllMistakes();
    } else if (action === 'reset_progress') {
      await onResetProgress();
    } else if (action === 'complete_reset') {
      setSelectedQuestionIds([]);
      await onCompleteReset();
    }
  };

  return (
    <div className="space-y-6">
      {lastResult ? (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-xs font-medium ${
            lastResult.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200'
              : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200'
          }`}
        >
          {isBn ? lastResult.messageBn : lastResult.messageEn}
        </div>
      ) : null}

      {/* Mistakes Search & Actions Toolbar */}
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              {isBn ? 'আমার ভুলসমূহ ও সংশোধন তালিকা' : 'My Grammar Mistakes & Review'}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isBn
                ? 'আগে ভুল হওয়া প্রশ্ন, আপনার উত্তর, সঠিক নিয়ম এবং নিরাপদ মুছে ফেলার সুবিধা।'
                : 'Inspect every missed grammar question, compare answers with Bangla explanations, and practice again.'}
            </p>
          </div>

          {mistakes.length > 0 ? (
            <button
              type="button"
              onClick={() =>
                onPracticeQuestions(
                  mistakes.map((m) => m.questionId),
                  isBn ? 'ভুল প্রশ্নের অনুশীলন' : 'Practice Missed Grammar'
                )
              }
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-4 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
            >
              <PlayCircle className="h-4 w-4" aria-hidden="true" />
              <span>
                {isBn
                  ? `সবগুলো অনুশীলন করুন (${mistakes.length})`
                  : `Practice Listed (${mistakes.length})`}
              </span>
            </button>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={filters.searchQuery}
              onChange={(e) => onUpdateFilter('searchQuery', e.target.value)}
              placeholder={isBn ? 'প্রশ্ন বা উত্তর খুঁজুন...' : 'Search mistakes...'}
              className="min-h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <select
            value={filters.categoryId}
            onChange={(e) =>
              onUpdateFilter('categoryId', e.target.value as GrammarCategoryId | 'all')
            }
            aria-label={isBn ? 'বিভাগ ফিল্টার' : 'Filter mistakes by category'}
            className="min-h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="all">{isBn ? 'সব বিভাগ' : 'All Categories'}</option>
            {GRAMMAR_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {isBn ? cat.titleBn : cat.titleEn}
              </option>
            ))}
          </select>

          <select
            value={filters.mode}
            onChange={(e) =>
              onUpdateFilter('mode', e.target.value as GrammarPracticeMode | 'all')
            }
            aria-label={isBn ? 'মোড ফিল্টার' : 'Filter mistakes by mode'}
            className="min-h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="all">{isBn ? 'সব অনুশীলন মোড' : 'All Modes'}</option>
            {GRAMMAR_PRACTICE_MODES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.code}. {isBn ? m.labelBn : m.labelEn}
              </option>
            ))}
          </select>

          <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
            <input
              type="checkbox"
              checked={filters.includeResolved}
              onChange={(e) => onUpdateFilter('includeResolved', e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
            />
            <span>{isBn ? 'সমাধান হওয়া ভুলও দেখুন' : 'Include resolved'}</span>
          </label>
        </div>

        {/* Batch Delete Toolbar */}
        {mistakes.length > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleSelectAll}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {selectedQuestionIds.length === mistakes.length ? (
                  <CheckSquare className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Square className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>
                  {selectedQuestionIds.length === mistakes.length
                    ? isBn
                      ? 'সব অনির্বাচন করুন'
                      : 'Deselect All'
                    : isBn
                      ? 'সব নির্বাচন করুন'
                      : 'Select All'}
                </span>
              </button>

              {selectedQuestionIds.length > 0 ? (
                <button
                  type="button"
                  disabled={isDataActionPending}
                  onClick={() => {
                    const targets = [...selectedQuestionIds];
                    setSelectedQuestionIds([]);
                    void onDeleteSelectedMistakes(targets);
                  }}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="tabular-nums">
                    {isBn
                      ? `নির্বাচিত মুছুন (${selectedQuestionIds.length})`
                      : `Delete Selected (${selectedQuestionIds.length})`}
                  </span>
                </button>
              ) : null}
            </div>

            <button
              type="button"
              disabled={isDataActionPending}
              onClick={() => setConfirmAction('clear_mistakes')}
              className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400 dark:hover:bg-rose-950/30"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isBn ? 'সব ভুল মুছে ফেলুন' : 'Clear All Mistakes'}</span>
            </button>
          </div>
        ) : null}
      </section>

      {/* Mistake List */}
      {mistakes.length === 0 ? (
        <section className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#111821]">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
            {isBn ? 'কোনো ভুল উত্তর নেই' : 'No Grammar Mistakes Recorded'}
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {isBn
              ? 'অনুশীলনের সময় কোনো ভুল উত্তর দিলে সেগুলো এখানে স্বয়ংক্রিয়ভাবে সংরক্ষিত হবে।'
              : 'Questions you answer incorrectly during practice appear here for focused review.'}
          </p>
        </section>
      ) : (
        <div className="space-y-3">
          {mistakes.map((item) => {
            const isSelected = selectedQuestionIds.includes(item.questionId);
            return (
              <article
                key={item.questionId}
                className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111821]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelect(item.questionId)}
                      aria-label={`Select mistake ${item.lessonTitleEn}`}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          {isBn ? item.lessonTitleBn : item.lessonTitleEn}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {item.errorCount} {isBn ? 'বার ভুল' : 'errors'}
                        </span>
                        {item.resolved ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                              {isBn ? 'সংশোধিত' : 'Resolved'}
                            </span>
                          </>
                        ) : null}
                      </div>

                      <h3 className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-100">
                        {item.promptEn}
                      </h3>
                      <p className="font-reading-bn text-xs text-slate-600 dark:text-slate-300">
                        {item.promptBn}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleSavedTopic(item.lessonId)}
                      aria-pressed={item.isTopicSaved}
                      title={isBn ? 'অধ্যায় সংরক্ষণ করুন' : 'Bookmark topic'}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${
                        item.isTopicSaved
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-700 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenLesson(item.lessonId)}
                      className="min-h-8 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {isBn ? 'নিয়ম' : 'Lesson'}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onPracticeQuestions([item.questionId], item.lessonTitleEn)
                      }
                      className="inline-flex min-h-8 items-center gap-1 rounded-lg bg-emerald-700 px-3 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
                    >
                      <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isBn ? 'পুনরায় চেষ্টা' : 'Retry'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isDataActionPending}
                      onClick={() => void onDeleteSelectedMistakes([item.questionId])}
                      aria-label={isBn ? 'এই ভুলটি মুছুন' : 'Delete this mistake'}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-rose-300 hover:text-rose-700 dark:border-slate-700 dark:text-slate-400 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="rounded-lg bg-rose-50/70 px-3 py-2 text-xs dark:bg-rose-950/25">
                    <span className="font-semibold text-rose-800 dark:text-rose-300">
                      {isBn ? 'আপনার উত্তর:' : 'Your Answer:'}
                    </span>{' '}
                    <span className="text-slate-800 dark:text-slate-200">
                      {item.userAnswer}
                    </span>
                  </div>
                  <div className="rounded-lg bg-emerald-50/70 px-3 py-2 text-xs dark:bg-emerald-950/25">
                    <span className="font-semibold text-emerald-800 dark:text-emerald-300">
                      {isBn ? 'সঠিক উত্তর:' : 'Expected:'}
                    </span>{' '}
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {item.expectedAnswer}
                    </span>
                  </div>
                </div>

                <p className="font-reading-bn mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {isBn ? item.explanationBn : item.explanationEn}
                </p>
              </article>
            );
          })}
        </div>
      )}

      {/* Safe Grammar-Only Data Reset Controls */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
          {isBn
            ? 'ব্যাকরণ ডেটা ও নিরাপদ রিসেট পরিচালনা'
            : 'Safe Grammar Data & Reset Management'}
        </h3>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          {isBn
            ? 'এই অপশনগুলো শুধুমাত্র ব্যাকরণ (Grammar) মডিউলের ডেটা পরিবর্তন করে। আপনার Vocabulary, Spelling, Reading, Listening ও Voice Studio ডেটা সম্পূর্ণ অক্ষত থাকবে।'
            : 'These actions affect Grammar Practice data only. Vocabulary (Oxford 3000), Spelling Practice, Reading, Listening, and Voice Studio remain untouched.'}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {isBn ? 'ব্যাকরণ অগ্রগতি রিসেট' : 'Reset Grammar Progress'}
              </h4>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {isBn
                  ? 'অধ্যায়ের অগ্রগতি, নির্ভুলতা ও সেশন ইতিহাস রিসেট করে, তবে সংরক্ষিত অধ্যায় (Saved Lessons) রেখে দেয়।'
                  : 'Resets topic mastery, accuracy, and session history while keeping your Saved Lessons.'}
              </p>
            </div>
            <button
              type="button"
              disabled={isDataActionPending}
              onClick={() => setConfirmAction('reset_progress')}
              className="mt-3 self-start rounded-lg border border-amber-300 bg-white px-3.5 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-50 dark:border-amber-800 dark:bg-slate-800 dark:text-amber-300"
            >
              {isBn ? 'অগ্রগতি রিসেট করুন' : 'Reset Grammar Progress'}
            </button>
          </div>

          <div className="flex flex-col justify-between rounded-lg border border-rose-200 bg-rose-50/30 p-4 dark:border-rose-900/60 dark:bg-rose-950/15">
            <div>
              <h4 className="text-sm font-bold text-rose-900 dark:text-rose-200">
                {isBn ? 'সম্পূর্ণ ব্যাকরণ রিসেট' : 'Complete Grammar Reset'}
              </h4>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {isBn
                  ? 'ব্যাকরণের সব অগ্রগতি, ভুল উত্তর, সংরক্ষিত অধ্যায় ও রিভিশন তালিকা মুছে একদম নতুন অবস্থায় ফিরিয়ে আনে।'
                  : 'Clears all Grammar progress, mistakes, saved lessons, and revision state while keeping all other ORVY modules safe.'}
              </p>
            </div>
            <button
              type="button"
              disabled={isDataActionPending}
              onClick={() => setConfirmAction('complete_reset')}
              className="mt-3 self-start rounded-lg border border-rose-300 bg-white px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:bg-slate-800 dark:text-rose-300"
            >
              {isBn ? 'সম্পূর্ণ ব্যাকরণ রিসেট' : 'Complete Grammar Reset'}
            </button>
          </div>
        </div>
      </section>

      {/* Confirmation Modal */}
      {confirmAction ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#111821]">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
              <div>
                <h4 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                  {confirmAction === 'clear_mistakes'
                    ? isBn
                      ? 'সব ব্যাকরণ ভুল উত্তর মুছে ফেলবেন?'
                      : 'Clear all grammar mistakes?'
                    : confirmAction === 'reset_progress'
                      ? isBn
                        ? 'ব্যাকরণের অগ্রগতি রিসেট করবেন?'
                        : 'Reset grammar progress?'
                      : isBn
                        ? 'সম্পূর্ণ ব্যাকরণ ডেটা রিসেট করবেন?'
                        : 'Perform complete grammar reset?'}
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {isBn
                    ? 'এই কাজটি শুধুমাত্র ব্যাকরণ মডিউলের ডেটার ওপর প্রযোজ্য হবে। শব্দভান্ডার, বানান বা অন্য মডিউল পরিবর্তিত হবে না।'
                    : 'Only Grammar data will be affected. Vocabulary, Spelling, Reading, Listening, and Voice Studio remain completely intact.'}
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="min-h-9 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {isBn ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={isDataActionPending}
                onClick={() => void handleConfirmModalAction()}
                className="min-h-9 rounded-lg bg-rose-700 px-4 text-xs font-semibold text-white hover:bg-rose-800 dark:bg-rose-600"
              >
                {isBn ? 'নিশ্চিত করুন' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
