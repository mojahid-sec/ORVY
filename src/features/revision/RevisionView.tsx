import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  HelpCircle,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { PronunciationButton } from '@/src/components/index.ts';
import type {
  RevisionLearningState,
  RevisionQueueItem,
  RevisionSourceModule,
} from '@/src/types/index.ts';
import { useRevisionWorkspace } from './hooks/useRevisionWorkspace.ts';

const SOURCE_LABELS: Record<RevisionSourceModule, { en: string; bn: string }> = {
  'daily-course': { en: 'Daily Course', bn: 'দৈনিক কোর্স' },
  vocabulary: { en: 'Vocabulary', bn: 'শব্দভাণ্ডার' },
  grammar: { en: 'Grammar', bn: 'ব্যাকরণ' },
  spelling: { en: 'Spelling', bn: 'বানান' },
  'sentence-building': { en: 'Sentence Building', bn: 'বাক্য গঠন' },
  'technical-english': { en: 'Technical English', bn: 'টেকনিক্যাল ইংরেজি' },
};

const STATE_BADGE: Record<
  RevisionLearningState,
  { en: string; bn: string; className: string }
> = {
  needs_review: {
    en: 'Needs Review',
    bn: 'পুনরায় দেখা জরুরি',
    className:
      'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-200',
  },
  viewed: {
    en: 'Viewed',
    bn: 'দেখা হয়েছে',
    className:
      'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
  },
  practiced: {
    en: 'Practiced',
    bn: 'অনুশীলিত',
    className:
      'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-200',
  },
  completed: {
    en: 'Learned',
    bn: 'শেখা হয়েছে',
    className:
      'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-800/70 dark:bg-sky-950/50 dark:text-sky-200',
  },
  mastered: {
    en: 'Mastered',
    bn: 'আয়ত্তকৃত',
    className:
      'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-200',
  },
};

function formatDueText(item: RevisionQueueItem, isBn: boolean): string {
  if (item.isDueNow) {
    return isBn ? 'এখন রিভিশনের সময়' : 'Due now';
  }
  const diffDays = Math.max(1, Math.ceil((item.dueAt - Date.now()) / 86_400_000));
  return isBn ? `${diffDays} দিন পর রিভিশন` : `Due in ${diffDays}d`;
}

function shouldHidePromptAudioWord(item: RevisionQueueItem): boolean {
  // Never reveal spelling answers or Bangla-to-English word answers via audio label; button only speaks audio without spelling out text.
  return item.itemType === 'spelling' || item.itemType === 'word' || item.itemType === 'course_day';
}

export function RevisionView() {
  const {
    uiLanguage,
    setUiLanguage,
    filter,
    updateSourceFilter,
    updateDueScope,
    updateSearchQuery,
    page,
    setPage,
    isLoadingOverview,
    queryError,
    metrics,
    items,
    totalFiltered,
    totalPages,
    phase,
    cards,
    currentIndex,
    currentCard,
    currentAttempt,
    attemptsByCardId,
    showHint,
    setShowHint,
    isStartingSession,
    isSubmitting,
    sessionError,
    startSession,
    submitAnswer,
    confirmSelfReview,
    markCurrentAsHard,
    nextCard,
    skipCurrentCard,
    exitToOverview,
  } = useRevisionWorkspace();

  const isBn = uiLanguage === 'bn';
  const [answerInput, setAnswerInput] = useState('');

  useEffect(() => {
    setAnswerInput('');
  }, [currentCard?.cardId]);

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!answerInput.trim() || currentAttempt) return;
    await submitAnswer(answerInput);
  };

  // Summary calculations
  const evaluatedAttempts = Object.values(attemptsByCardId).filter(
    (a) => !a.isSkipped && a.status !== 'needs_self_review'
  );
  const correctCount = evaluatedAttempts.filter((a) => a.isCorrect).length;
  const skippedCount = Object.values(attemptsByCardId).filter((a) => a.isSkipped).length;
  const accuracyPercent =
    evaluatedAttempts.length > 0
      ? Math.round((correctCount / evaluatedAttempts.length) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Header + EN/BN Interface Switcher */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821] sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{isBn ? 'স্পেসড রিপিটিশন ও ভুল সংশোধন' : 'Spaced Repetition & Recall'}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {metrics.dueNowCount} {isBn ? 'টি রিভিশন বাকি' : 'due now'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {metrics.totalCollectedCount} {isBn ? 'টি শেখা উপকরণ' : 'learned items'}
            </span>
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {isBn ? 'স্মার্ট রিভিশন (Smart Revision)' : 'Smart Revision'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {isBn
              ? 'আপনার সম্পন্ন করা দৈনিক কোর্স, শব্দভাণ্ডার, ব্যাকরণ, বানান, বাক্য গঠন ও টেকনিক্যাল ইংরেজির শেখা বিষয়গুলো এবং আগের ভুলগুলো নিয়মিত ঝালাই করুন।'
              : 'Review what you have actually learned, practiced, or missed across Daily Course, Vocabulary, Grammar, Spelling, Sentence Building, and Technical English.'}
          </p>
        </div>

        <div
          className="inline-flex shrink-0 self-start rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-900 sm:self-center"
          role="group"
          aria-label="Revision interface language"
        >
          <button
            type="button"
            onClick={() => setUiLanguage('en')}
            aria-pressed={uiLanguage === 'en'}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              uiLanguage === 'en'
                ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setUiLanguage('bn')}
            aria-pressed={uiLanguage === 'bn'}
            className={`rounded-md px-3 py-1.5 font-reading-bn text-xs font-semibold transition-colors ${
              uiLanguage === 'bn'
                ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100'
            }`}
          >
            বাংলা
          </button>
        </div>
      </section>

      {queryError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{queryError}</span>
        </div>
      ) : null}

      {/* Metrics Strip */}
      <section aria-label="Revision statistics" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {isBn ? 'এখন রিভিশন বাকি' : 'Due Now'}
          </p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
            {metrics.dueNowCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {isBn ? 'মোট সংগৃহীত উপকরণ' : 'Total Learned Material'}
          </p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.totalCollectedCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {isBn ? 'আয়ত্তকৃত বিষয়' : 'Mastered'}
          </p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.masteredCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {isBn ? 'ভুল ও দুর্বল বিষয়' : 'Needs Extra Focus'}
          </p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-rose-700 dark:text-rose-400">
            {metrics.needsReviewCount}
          </p>
        </div>
      </section>

      {/* PHASE 1: OVERVIEW & QUEUE */}
      {phase === 'overview' ? (
        <div className="space-y-6">
          {/* Controls & Start Session Card */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111821]">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
                {/* Scope Toggle */}
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">
                    {isBn ? 'রিভিশন মোড' : 'Queue Scope'}
                  </label>
                  <div className="grid grid-cols-2 rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-900">
                    <button
                      type="button"
                      onClick={() => updateDueScope('due_now')}
                      className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        filter.dueScope === 'due_now'
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                    >
                      {isBn ? `বাকি (${metrics.dueNowCount})` : `Due Now (${metrics.dueNowCount})`}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateDueScope('all_learned')}
                      className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        filter.dueScope === 'all_learned'
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                    >
                      {isBn
                        ? `সব শেখা (${metrics.totalCollectedCount})`
                        : `All Learned (${metrics.totalCollectedCount})`}
                    </button>
                  </div>
                </div>

                {/* Module Filter */}
                <div>
                  <label
                    htmlFor="revision-source-filter"
                    className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300"
                  >
                    {isBn ? 'মডিউল অনুযায়ী' : 'Source Module'}
                  </label>
                  <select
                    id="revision-source-filter"
                    value={filter.sourceModule}
                    onChange={(e) =>
                      updateSourceFilter(e.target.value as RevisionSourceModule | 'all')
                    }
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="all">
                      {isBn
                        ? `সব মডিউল (${metrics.totalCollectedCount})`
                        : `All Modules (${metrics.totalCollectedCount})`}
                    </option>
                    {(Object.keys(SOURCE_LABELS) as RevisionSourceModule[]).map((modKey) => (
                      <option key={modKey} value={modKey}>
                        {isBn ? SOURCE_LABELS[modKey].bn : SOURCE_LABELS[modKey].en} (
                        {metrics.bySource[modKey]})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Search */}
                <div>
                  <label
                    htmlFor="revision-search"
                    className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300"
                  >
                    {isBn ? 'খুঁজুন' : 'Search Material'}
                  </label>
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id="revision-search"
                      type="text"
                      value={filter.searchQuery}
                      onChange={(e) => updateSearchQuery(e.target.value)}
                      placeholder={
                        isBn ? 'শব্দ, ব্যাকরণ বা অধ্যায় খুঁজুন...' : 'Search words, rules, lessons...'
                      }
                      className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={isStartingSession || metrics.totalCollectedCount === 0}
                onClick={() => void startSession()}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isStartingSession
                    ? isBn
                      ? 'প্রস্তুত হচ্ছে...'
                      : 'Preparing...'
                    : filter.dueScope === 'due_now'
                      ? isBn
                        ? 'রিভিশন শুরু করুন'
                        : 'Start Due Revision'
                      : isBn
                        ? 'সব শেখা অনুশীলন করুন'
                        : 'Practice Learned Items'}
                </span>
              </button>
            </div>

            {sessionError ? (
              <p className="mt-3 text-sm text-amber-700 dark:text-amber-300">{sessionError}</p>
            ) : null}
          </section>

          {/* Queue List */}
          <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                {filter.dueScope === 'due_now'
                  ? isBn
                    ? 'রিভিশনের জন্য নির্ধারিত তালিকা'
                    : 'Scheduled Due Items'
                  : isBn
                    ? 'সংগৃহীত সব শেখা উপকরণ'
                    : 'All Learned Material'}
                <span className="ml-2 text-xs font-normal tabular-nums text-slate-500 dark:text-slate-400">
                  ({totalFiltered})
                </span>
              </h2>
            </div>

            {isLoadingOverview ? (
              <div className="space-y-3 p-5">
                {[0, 1, 2, 3].map((row) => (
                  <div
                    key={row}
                    className="h-16 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800/60"
                  />
                ))}
              </div>
            ) : metrics.totalCollectedCount === 0 ? (
              <div className="p-8 text-center">
                <BookOpen
                  className="mx-auto h-9 w-9 text-slate-400 dark:text-slate-500"
                  aria-hidden="true"
                />
                <h3 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                  {isBn
                    ? 'এখনও কোনো শেখা বা অনুশীলনের উপকরণ জমা হয়নি'
                    : 'No learned or practiced material collected yet'}
                </h3>
                <p className="mx-auto mt-1 max-w-md text-sm text-slate-600 dark:text-slate-400">
                  {isBn
                    ? 'দৈনিক কোর্সের কোনো অধ্যায় সম্পন্ন করলে অথবা শব্দভাণ্ডার, ব্যাকরণ, বানান বা বাক্য গঠনে অনুশীলন করলে আপনার শেখা বিষয়গুলো স্বয়ংক্রিয়ভাবে এখানে যুক্ত হবে।'
                    : 'Complete a Daily Course lesson or practice in Vocabulary, Grammar, Spelling, Sentence Building, or Technical English—everything you learn will appear here automatically for spaced revision.'}
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <Link
                    to="/daily-course"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                  >
                    <span>{isBn ? 'দৈনিক কোর্সে যান' : 'Go to Daily Course'}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/vocabulary"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <span>{isBn ? 'শব্দভাণ্ডার দেখুন' : 'Explore Vocabulary'}</span>
                  </Link>
                </div>
              </div>
            ) : items.length === 0 ? (
              <div className="p-8 text-center">
                <CheckCircle2
                  className="mx-auto h-9 w-9 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <h3 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                  {filter.dueScope === 'due_now' && !filter.searchQuery
                    ? isBn
                      ? 'এই মুহূর্তের সব নির্ধারিত রিভিশন শেষ হয়েছে!'
                      : "You're caught up on all scheduled reviews!"
                    : isBn
                      ? 'এই ফিল্টারে কোনো উপকরণ পাওয়া যায়নি'
                      : 'No items match your current filter'}
                </h3>
                <p className="mx-auto mt-1 max-w-md text-sm text-slate-600 dark:text-slate-400">
                  {filter.dueScope === 'due_now'
                    ? isBn
                      ? 'চাইলে অপেক্ষা না করেই আপনার আগে শেখা সব উপকরণ থেকে অনুশীলন চালিয়ে যেতে পারেন।'
                      : 'You do not have to wait—switch to All Learned Material anytime to manually reinforce what you have studied.'
                    : isBn
                      ? 'সার্চ বা মডিউল ফিল্টার পরিবর্তন করে আবার দেখুন।'
                      : 'Try clearing the search box or choosing All Modules.'}
                </p>
                {filter.dueScope === 'due_now' ? (
                  <button
                    type="button"
                    onClick={() => updateDueScope('all_learned')}
                    className="mt-4 inline-flex items-center gap-2 rounded-lg border border-emerald-600 px-4 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
                  >
                    <span>
                      {isBn
                        ? `সব শেখা উপকরণ দেখুন (${metrics.totalCollectedCount})`
                        : `View All Learned Material (${metrics.totalCollectedCount})`}
                    </span>
                  </button>
                ) : null}
              </div>
            ) : (
              <>
                <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                  {items.map((item) => {
                    const stateStyle = STATE_BADGE[item.learningState];
                    const canSpeak =
                      (item.itemType === 'word' ||
                        item.itemType === 'spelling' ||
                        (item.itemType === 'course_day' && item.itemId.startsWith('cw_'))) &&
                      item.title.length > 0;
                    return (
                      <li
                        key={item.revisionId}
                        className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                              {item.title}
                            </span>
                            {item.partOfSpeech ? (
                              <span className="text-xs text-slate-500 dark:text-slate-400">
                                ({item.partOfSpeech})
                              </span>
                            ) : null}
                            <span
                              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${stateStyle.className}`}
                            >
                              {isBn ? stateStyle.bn : stateStyle.en}
                            </span>
                            {item.unresolvedMistakesCount > 0 ? (
                              <span className="text-xs font-medium text-rose-700 dark:text-rose-300">
                                {isBn
                                  ? `${item.unresolvedMistakesCount}টি ভুল`
                                  : `${item.unresolvedMistakesCount} mistake`}
                              </span>
                            ) : null}
                          </div>

                          {item.subtitleBn ? (
                            <p className="mt-0.5 font-reading-bn text-sm text-slate-600 dark:text-slate-300">
                              {item.subtitleBn}
                            </p>
                          ) : null}

                          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                            <span>{item.sourceContexts.join(' · ')}</span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1">
                              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{formatDueText(item, isBn)}</span>
                            </span>
                            {item.repetitions > 0 ? (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">
                                  {isBn
                                    ? `সফল পুনরাবৃত্তি: ${item.repetitions}`
                                    : `Streak: ${item.repetitions}x`}
                                </span>
                              </>
                            ) : null}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                          {canSpeak ? (
                            <PronunciationButton word={item.title} compact />
                          ) : null}
                          <button
                            type="button"
                            onClick={() =>
                              void startSession({
                                focusRevisionId: item.revisionId,
                                dueScope: 'all_learned',
                              })
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                          >
                            <span>{isBn ? 'অনুশীলন' : 'Review'}</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                {totalPages > 1 ? (
                  <div className="flex items-center justify-between border-t border-slate-200 px-5 py-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
                    <span className="tabular-nums">
                      {isBn ? `পৃষ্ঠা ${page} / ${totalPages}` : `Page ${page} of ${totalPages}`}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={page <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="rounded-md border border-slate-200 px-3 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        {isBn ? 'আগে' : 'Previous'}
                      </button>
                      <button
                        type="button"
                        disabled={page >= totalPages}
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        className="rounded-md border border-slate-200 px-3 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        {isBn ? 'পরে' : 'Next'}
                      </button>
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </section>
        </div>
      ) : null}

      {/* PHASE 2: FOCUSED REVISION SESSION */}
      {phase === 'session' && currentCard ? (
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
          {/* Session Progress Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                  {isBn ? currentCard.methodLabelBn : currentCard.methodLabelEn}
                </span>
                {currentCard.contextNoteEn ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{currentCard.contextNoteEn}</span>
                  </>
                ) : null}
              </div>
              <p className="mt-1 text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
                {isBn
                  ? `আইটেম ${currentIndex + 1} / ${cards.length}`
                  : `Item ${currentIndex + 1} of ${cards.length}`}
              </p>
            </div>

            <button
              type="button"
              onClick={() => void exitToOverview()}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {isBn ? 'সেশন বন্ধ করুন' : 'Back to Queue'}
            </button>
          </div>

          {/* Prompt Body */}
          <div className="mt-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {isBn ? currentCard.instructionBn : currentCard.instructionEn}
                </h2>
                {isBn && currentCard.instructionEn ? (
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {currentCard.instructionEn}
                  </p>
                ) : null}
              </div>

              {currentCard.audioText &&
              (currentAttempt || !shouldHidePromptAudioWord(currentCard.queueItem) || currentCard.method === 'spelling_review' || currentCard.method === 'word_to_bn') ? (
                <PronunciationButton
                  word={currentCard.audioText}
                  label={isBn ? 'শুনুন' : 'Listen'}
                  stopLabel={isBn ? 'থামুন' : 'Stop'}
                />
              ) : null}
            </div>

            {(currentCard.promptEn || currentCard.promptBn) ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/70">
                {currentCard.promptBn ? (
                  <p className="whitespace-pre-line font-reading-bn text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {currentCard.promptBn}
                  </p>
                ) : null}
                {currentCard.promptEn ? (
                  <p
                    className={`whitespace-pre-line text-base font-medium text-slate-800 dark:text-slate-200 ${
                      currentCard.promptBn ? 'mt-2' : ''
                    }`}
                  >
                    {currentCard.promptEn}
                  </p>
                ) : null}
              </div>
            ) : null}

            {/* Input Area: Multiple Choice vs Text/Sentence */}
            {currentCard.choices && currentCard.choices.length > 0 ? (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {currentCard.choices.map((choice) => {
                  const isSelected = currentAttempt?.userAnswer === choice;
                  const isExpected =
                    choice.trim().toLowerCase() ===
                    currentCard.expectedAnswer.trim().toLowerCase();

                  let btnClass =
                    'border-slate-200 bg-white text-slate-900 hover:border-emerald-500 hover:bg-emerald-50/40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-emerald-500';
                  if (currentAttempt) {
                    if (isExpected) {
                      btnClass =
                        'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-100';
                    } else if (isSelected && !currentAttempt.isCorrect) {
                      btnClass =
                        'border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-500 dark:bg-rose-950/60 dark:text-rose-100';
                    } else {
                      btnClass =
                        'border-slate-200 bg-slate-50 text-slate-500 opacity-75 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={choice}
                      type="button"
                      disabled={Boolean(currentAttempt) || isSubmitting}
                      onClick={() => void submitAnswer(choice)}
                      className={`rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors ${btnClass}`}
                    >
                      {choice}
                    </button>
                  );
                })}
              </div>
            ) : (
              <form onSubmit={(e) => void handleFormSubmit(e)} className="space-y-3">
                {currentCard.method === 'word_sentence_use' ||
                currentCard.method === 'formula_recall' ||
                currentCard.method === 'fix_previous_mistake' ? (
                  <textarea
                    rows={3}
                    value={currentAttempt ? currentAttempt.userAnswer : answerInput}
                    disabled={Boolean(currentAttempt) || isSubmitting}
                    onChange={(e) => setAnswerInput(e.target.value)}
                    placeholder={
                      isBn ? 'এখানে আপনার উত্তর বা বাক্যটি লিখুন...' : 'Type your answer or sentence here...'
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:disabled:bg-slate-900/60"
                  />
                ) : (
                  <input
                    type="text"
                    value={currentAttempt ? currentAttempt.userAnswer : answerInput}
                    disabled={Boolean(currentAttempt) || isSubmitting}
                    onChange={(e) => setAnswerInput(e.target.value)}
                    placeholder={isBn ? 'এখানে ইংরেজি উত্তর লিখুন...' : 'Type your English answer...'}
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:disabled:bg-slate-900/60"
                  />
                )}

                {!currentAttempt ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={!answerInput.trim() || isSubmitting}
                      className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                    >
                      <span>{isBn ? 'উত্তর যাচাই করুন' : 'Check Answer'}</span>
                    </button>

                    {(currentCard.hintBn || currentCard.hintEn) && !showHint ? (
                      <button
                        type="button"
                        onClick={() => setShowHint(true)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isBn ? 'ইঙ্গিত দেখুন' : 'Show Hint'}</span>
                      </button>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => void skipCurrentCard()}
                      className="ml-auto text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                    >
                      {isBn ? 'এখন এড়িয়ে যান' : 'Skip for now'}
                    </button>
                  </div>
                ) : null}
              </form>
            )}

            {/* Hint display before submission */}
            {showHint && !currentAttempt && (currentCard.hintBn || currentCard.hintEn) ? (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-100">
                <span className="font-semibold">{isBn ? 'ইঙ্গিত: ' : 'Hint: '}</span>
                <span>{isBn ? currentCard.hintBn ?? currentCard.hintEn : currentCard.hintEn ?? currentCard.hintBn}</span>
              </div>
            ) : null}

            {/* Skip option on MCQ cards before submitting */}
            {currentCard.choices && currentCard.choices.length > 0 && !currentAttempt ? (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => void skipCurrentCard()}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                >
                  {isBn ? 'এখন এড়িয়ে যান' : 'Skip for now'}
                </button>
              </div>
            ) : null}

            {/* Post-Submission Feedback & Spaced Schedule Explanation */}
            {currentAttempt ? (
              <div
                className={`space-y-3 rounded-xl border p-4 ${
                  currentAttempt.status === 'correct'
                    ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-800/70 dark:bg-emerald-950/30'
                    : currentAttempt.status === 'needs_self_review'
                      ? 'border-amber-200 bg-amber-50/70 dark:border-amber-800/70 dark:bg-amber-950/30'
                      : 'border-rose-200 bg-rose-50/70 dark:border-rose-800/70 dark:bg-rose-950/30'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {currentAttempt.status === 'correct' ? (
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                  ) : currentAttempt.status === 'needs_self_review' ? (
                    <Sparkles
                      className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400"
                      aria-hidden="true"
                    />
                  ) : (
                    <XCircle
                      className="mt-0.5 h-5 w-5 shrink-0 text-rose-700 dark:text-rose-400"
                      aria-hidden="true"
                    />
                  )}
                  <div className="flex-1">
                    <p className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {isBn ? currentAttempt.feedbackTitleBn : currentAttempt.feedbackTitleEn}
                    </p>
                    {(!currentAttempt.isCorrect || currentAttempt.status === 'needs_self_review') ? (
                      <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">
                        <span className="font-semibold">
                          {currentAttempt.status === 'needs_self_review'
                            ? isBn
                              ? 'আদর্শ বাক্য: '
                              : 'Reference example: '
                            : isBn
                              ? 'সঠিক উত্তর: '
                              : 'Expected answer: '}
                        </span>
                        <span className="font-medium">{currentAttempt.expectedAnswer}</span>
                      </p>
                    ) : null}
                  </div>
                </div>

                {(currentAttempt.explanationBn || currentAttempt.explanationEn) ? (
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    <span className="font-semibold">{isBn ? 'ব্যাখ্যা: ' : 'Explanation: '}</span>
                    {isBn
                      ? currentAttempt.explanationBn ?? currentAttempt.explanationEn
                      : currentAttempt.explanationEn ?? currentAttempt.explanationBn}
                  </p>
                ) : null}

                {currentAttempt.exampleSentence ? (
                  <div className="rounded-lg border border-slate-200/80 bg-white/80 p-3 text-sm dark:border-slate-700/80 dark:bg-slate-900/60">
                    <p className="font-medium text-slate-900 dark:text-slate-100">
                      {currentAttempt.exampleSentence}
                    </p>
                    {currentAttempt.exampleBangla ? (
                      <p className="mt-0.5 font-reading-bn text-xs text-slate-600 dark:text-slate-400">
                        {currentAttempt.exampleBangla}
                      </p>
                    ) : null}
                  </div>
                ) : null}

                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {isBn ? currentAttempt.reviewGuidanceBn : currentAttempt.reviewGuidanceEn}
                </p>

                {currentAttempt.status === 'needs_self_review' ? (
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => void confirmSelfReview(true)}
                      className="rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                    >
                      {isBn ? 'হ্যাঁ, আমার বাক্যটি সঠিক' : 'Yes, my sentence is natural'}
                    </button>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => void confirmSelfReview(false)}
                      className="rounded-lg border border-rose-300 bg-white px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-700 dark:bg-slate-900 dark:text-rose-300 dark:hover:bg-rose-950/40"
                    >
                      {isBn ? 'আবার অনুশীলন দরকার' : 'Mark for extra review'}
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    {currentAttempt.isCorrect && currentAttempt.ratingUsed !== 'hard' ? (
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => void markCurrentAsHard()}
                        className="text-xs font-medium text-slate-600 underline-offset-2 hover:underline dark:text-slate-400"
                      >
                        {isBn ? 'কঠিন মনে হয়েছে (আগামীকাল আবার রাখুন)' : 'Felt tricky — review again tomorrow'}
                      </button>
                    ) : (
                      <span />
                    )}

                    <button
                      type="button"
                      onClick={() => void nextCard()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                    >
                      <span>
                        {currentIndex + 1 < cards.length
                          ? isBn
                            ? 'পরবর্তী আইটেম'
                            : 'Next Item'
                          : isBn
                            ? 'সেশন সম্পন্ন করুন'
                            : 'Complete Session'}
                      </span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            ) : null}

            {sessionError ? (
              <p className="text-sm text-rose-700 dark:text-rose-300">{sessionError}</p>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* PHASE 3: SESSION SUMMARY */}
      {phase === 'summary' ? (
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                {isBn ? 'রিভিশন সেশন সম্পন্ন হয়েছে' : 'Revision Session Complete'}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {isBn
                  ? 'আপনার উত্তর ও ভুলের ওপর ভিত্তি করে পরবর্তী রিভিশনের সময়সূচি স্বয়ংক্রিয়ভাবে হালনাগাদ করা হয়েছে।'
                  : 'Your next review dates have been updated based on recall accuracy across your learned material.'}
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isBn ? 'যাচাইকৃত আইটেম' : 'Reviewed'}
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                {evaluatedAttempts.length}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isBn ? 'সঠিক উত্তর' : 'Correct'}
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                {correctCount}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isBn ? 'সঠিকতার হার' : 'Accuracy'}
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                {accuracyPercent}%
              </p>
            </div>
          </div>

          {skippedCount > 0 ? (
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              {isBn
                ? `${skippedCount}টি আইটেম এড়িয়ে যাওয়ায় সেগুলোর সময়সূচি অপরিবর্তিত রয়েছে।`
                : `${skippedCount} item(s) were skipped and kept at their prior schedule.`}
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void exitToOverview()}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {isBn ? 'রিভিশন তালিকায় ফিরুন' : 'Back to Revision Queue'}
            </button>
            <button
              type="button"
              onClick={() => void startSession()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{isBn ? 'আরেকটি সেশন শুরু করুন' : 'Start Another Session'}</span>
            </button>
          </div>
        </section>
      ) : null}
    </div>
  );
}
