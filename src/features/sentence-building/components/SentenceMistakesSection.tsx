import { useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  Play,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { PronunciationButton } from '@/src/components/index.ts';
import {
  SENTENCE_CATEGORIES,
  SENTENCE_CATEGORY_MAP,
} from '@/src/data/sentence-building/index.ts';
import type {
  SentenceCategoryId,
  SentenceDataOperationResult,
  SentenceMistakeItem,
  SentenceUiLanguage,
} from '@/src/types/index.ts';
import type { SentenceMistakesFilterState } from '../hooks/useSentenceWorkspace.ts';

interface SentenceMistakesSectionProps {
  uiLanguage: SentenceUiLanguage;
  mistakes: readonly SentenceMistakeItem[];
  filters: SentenceMistakesFilterState;
  isDataActionPending: boolean;
  lastResult: SentenceDataOperationResult | null;
  onUpdateFilter: <K extends keyof SentenceMistakesFilterState>(
    key: K,
    value: SentenceMistakesFilterState[K]
  ) => void;
  onPracticeSentences: (sentenceIds: readonly string[], label: string) => void;
  onToggleSaved: (sentenceId: string) => Promise<boolean>;
  onToggleLearned: (sentenceId: string) => Promise<boolean>;
  onDeleteMistakes: (sentenceIds: readonly string[]) => Promise<SentenceDataOperationResult>;
  onClearAllMistakes: () => Promise<SentenceDataOperationResult>;
  onResetProgress: () => Promise<SentenceDataOperationResult>;
  onCompleteReset: () => Promise<SentenceDataOperationResult>;
}

type ConfirmActionType = 'clear_mistakes' | 'reset_progress' | 'complete_reset' | null;

export function SentenceMistakesSection({
  uiLanguage,
  mistakes,
  filters,
  isDataActionPending,
  lastResult,
  onUpdateFilter,
  onPracticeSentences,
  onToggleSaved,
  onToggleLearned,
  onDeleteMistakes,
  onClearAllMistakes,
  onResetProgress,
  onCompleteReset,
}: SentenceMistakesSectionProps) {
  const isBn = uiLanguage === 'bn';
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmAction, setConfirmAction] = useState<ConfirmActionType>(null);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const executeConfirmedAction = async () => {
    const action = confirmAction;
    setConfirmAction(null);
    if (action === 'clear_mistakes') {
      await onClearAllMistakes();
      setSelectedIds([]);
    } else if (action === 'reset_progress') {
      await onResetProgress();
    } else if (action === 'complete_reset') {
      await onCompleteReset();
      setSelectedIds([]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Filter Controls */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              {isBn ? 'আমার বাক্যের ভুলসমূহ ও সংশোধন' : 'My Sentence Mistakes & Review'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {isBn
                ? 'আপনার ভুল বাক্য ও সেরা সঠিক উত্তরের তুলনা দেখুন এবং পুনরায় অনুশীলন করুন।'
                : 'Compare your incorrect sentences side-by-side with the best natural English answers.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {mistakes.length > 0 ? (
              <button
                type="button"
                onClick={() =>
                  onPracticeSentences(
                    mistakes.map((m) => m.sentenceId),
                    isBn ? 'ভুল বাক্য পুনরায় অনুশীলন' : 'Retry Saved Sentence Mistakes'
                  )
                }
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isBn
                    ? `সব ভুল অনুশীলন (${mistakes.length})`
                    : `Practice All (${mistakes.length})`}
                </span>
              </button>
            ) : null}

            {selectedIds.length > 0 ? (
              <button
                type="button"
                disabled={isDataActionPending}
                onClick={async () => {
                  await onDeleteMistakes(selectedIds);
                  setSelectedIds([]);
                }}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isBn
                    ? `নির্বাচিত মুছুন (${selectedIds.length})`
                    : `Delete Selected (${selectedIds.length})`}
                </span>
              </button>
            ) : null}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={filters.searchQuery}
              onChange={(e) => onUpdateFilter('searchQuery', e.target.value)}
              placeholder={isBn ? 'ভুল বাক্য খুঁজুন...' : 'Search mistakes...'}
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <select
            value={filters.categoryId}
            onChange={(e) =>
              onUpdateFilter('categoryId', e.target.value as SentenceCategoryId | 'all')
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="all">{isBn ? 'সব বিভাগ' : 'All Categories'}</option>
            {SENTENCE_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {isBn ? cat.titleBn : cat.titleEn}
              </option>
            ))}
          </select>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={filters.includeResolved}
              onChange={(e) => onUpdateFilter('includeResolved', e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-emerald-700"
            />
            <span>{isBn ? 'সমাধানকৃত ভুলও দেখান' : 'Include Resolved Mistakes'}</span>
          </label>
        </div>

        {lastResult ? (
          <p
            role="status"
            className={`mt-3 rounded-lg border px-3.5 py-2 text-xs font-medium ${
              lastResult.ok
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200'
                : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-200'
            }`}
          >
            {isBn ? lastResult.messageBn : lastResult.messageEn}
          </p>
        ) : null}
      </section>

      {/* Mistakes List */}
      {mistakes.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#111821] dark:text-slate-400">
          {isBn
            ? 'এই মুহূর্তে কোনো অমীমাংসিত ভুল বাক্য নেই।'
            : 'No unresolved sentence mistakes found.'}
        </div>
      ) : (
        <div className="space-y-3">
          {mistakes.map((item) => {
            const checked = selectedIds.includes(item.sentenceId);
            const cat = SENTENCE_CATEGORY_MAP[item.categoryId];
            return (
              <article
                key={item.mistakeId}
                className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSelect(item.sentenceId)}
                      aria-label={`Select mistake ${item.sentenceId}`}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-700"
                    />
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-emerald-700 dark:text-emerald-400">
                          {isBn ? cat.titleBn : cat.titleEn}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.grammarTopic}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {item.errorCount}x {isBn ? 'ভুল' : 'missed'}
                        </span>
                        {item.resolved ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                              {isBn ? 'সমাধানকৃত' : 'Resolved'}
                            </span>
                          </>
                        ) : null}
                      </div>

                      <p className="font-reading-bn text-base font-bold text-slate-900 dark:text-slate-100">
                        {item.bangla}
                      </p>

                      <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
                        <div className="rounded-lg border border-rose-200 bg-rose-50/50 px-3 py-2 dark:border-rose-900/40 dark:bg-rose-950/20">
                          <span className="block text-[11px] font-semibold text-rose-800 dark:text-rose-300">
                            {isBn ? 'আমার ভুল উত্তর' : 'Your Answer'}
                          </span>
                          <span className="font-reading-en text-xs text-slate-900 dark:text-slate-100">
                            {item.userAnswer}
                          </span>
                        </div>

                        <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 px-3 py-2 dark:border-emerald-900/40 dark:bg-emerald-950/20">
                          <span className="block text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                            {isBn ? 'সঠিক ইংরেজি উত্তর' : 'Best English Answer'}
                          </span>
                          <span className="font-reading-en text-xs font-semibold text-slate-900 dark:text-slate-100">
                            {item.english}
                          </span>
                        </div>
                      </div>

                      <p className="font-reading-bn text-xs text-slate-600 dark:text-slate-300">
                        {item.explanationBn}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    <PronunciationButton word={item.english} compact />
                    <button
                      type="button"
                      onClick={() => void onToggleSaved(item.sentenceId)}
                      aria-pressed={item.isSaved}
                      title={isBn ? 'সংরক্ষণ' : 'Save'}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${
                        item.isSaved
                          ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-300'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void onToggleLearned(item.sentenceId)}
                      aria-pressed={item.isLearned}
                      title={isBn ? 'শেখা হয়েছে' : 'Mark Learned'}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${
                        item.isLearned
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onPracticeSentences(
                          [item.sentenceId],
                          isBn ? 'একক ভুল সংশোধন' : 'Retry Mistake'
                        )
                      }
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-slate-900 px-2.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>{isBn ? 'চর্চা' : 'Retry'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={isDataActionPending}
                      onClick={() => void onDeleteMistakes([item.sentenceId])}
                      title={isBn ? 'মুছে ফেলুন' : 'Delete mistake'}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400 dark:hover:bg-rose-950/30"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Safe Module-Scoped Data Management & Reset */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
              {isBn
                ? 'নিরাপদ ডেটা ব্যবস্থাপনা (শুধুমাত্র বাক্য গঠন মডিউল)'
                : 'Safe Data Management (Sentence Building Only)'}
            </h3>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              {isBn
                ? 'নিচের রিসেট অপশনগুলো শুধুমাত্র Sentence Building মডিউলের তথ্য পরিবর্তন করবে। আপনার শব্দভান্ডার, ব্যাকরণ, বানান, রিডিং, লিসেনিং ও ভয়েস সেটিংস সম্পূর্ণ নিরাপদ থাকবে।'
                : 'These actions affect Sentence Building records only. Your Vocabulary, Grammar, Spelling, Reading, Listening, and Voice Studio data will never be altered.'}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={isDataActionPending}
            onClick={() => setConfirmAction('clear_mistakes')}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {isBn ? 'সব ভুল তালিকা মুছুন' : 'Clear All Sentence Mistakes'}
          </button>

          <button
            type="button"
            disabled={isDataActionPending}
            onClick={() => setConfirmAction('reset_progress')}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50/70 px-3.5 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200"
          >
            {isBn ? 'শুধু অনুশীলন অগ্রগতি রিসেট' : 'Reset Sentence Progress'}
          </button>

          <button
            type="button"
            disabled={isDataActionPending}
            onClick={() => setConfirmAction('complete_reset')}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50/70 px-3.5 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-200"
          >
            {isBn ? 'সম্পূর্ণ বাক্য গঠন ডেটা রিসেট' : 'Complete Sentence Building Reset'}
          </button>
        </div>

        {confirmAction ? (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 dark:border-rose-900/60 dark:bg-rose-950/30">
            <p className="text-xs font-bold text-rose-950 dark:text-rose-100">
              {confirmAction === 'clear_mistakes'
                ? isBn
                  ? 'আপনি কি বাক্য গঠনের সব সংরক্ষিত ভুল মুছে ফেলতে নিশ্চিত?'
                  : 'Confirm clearing all Sentence Building mistake records?'
                : confirmAction === 'reset_progress'
                  ? isBn
                    ? 'আপনি কি বাক্য গঠনের অনুশীলন অগ্রগতি ও রিভিশন রিসেট করতে নিশ্চিত? সংরক্ষিত বাক্য ও নোটবুক অক্ষত থাকবে।'
                    : 'Confirm resetting Sentence Building progress & revision? Saved sentences and Notebook stay intact.'
                  : isBn
                    ? 'আপনি কি Sentence Building মডিউলের সব অগ্রগতি, ইতিহাস ও ভুল মুছে ফেলতে নিশ্চিত? অন্য সব মডিউল অক্ষত থাকবে।'
                    : 'Confirm complete Sentence Building reset? Other modules remain completely untouched.'}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={isDataActionPending}
                onClick={() => void executeConfirmedAction()}
                className="rounded-lg bg-rose-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-800"
              >
                {isBn ? 'হ্যাঁ, নিশ্চিত করুন' : 'Yes, Confirm'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {isBn ? 'বাতিল' : 'Cancel'}
              </button>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
