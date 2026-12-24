import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Eye,
  Flag,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  SkipForward,
  XCircle,
} from 'lucide-react';
import { PronunciationButton } from '@/src/components/index.ts';
import { GRAMMAR_LESSON_MAP } from '@/src/data/grammar/index.ts';
import { SENTENCE_CATEGORY_MAP } from '@/src/data/sentence-building/index.ts';
import type {
  SentenceEvaluationResult,
  SentenceExercise,
  SentencePracticeMode,
  SentenceUiLanguage,
  UserProgress,
} from '@/src/types/index.ts';
import type { SentenceSessionAttempt } from '../hooks/useSentenceWorkspace.ts';
import type { EnrichedSentenceVocabItem } from '../services/sentenceBuilding.service.ts';
import {
  buildWordArrangementTiles,
  getSentenceHint,
} from '../services/sentenceEvaluator.ts';

interface SentenceSessionRunnerProps {
  uiLanguage: SentenceUiLanguage;
  mode: SentencePracticeMode;
  exercises: readonly SentenceExercise[];
  currentIndex: number;
  currentExercise: SentenceExercise;
  attemptsBySentenceId: Record<string, SentenceSessionAttempt>;
  pendingSelfReview: {
    exercise: SentenceExercise;
    userAnswer: string;
    evaluation: SentenceEvaluationResult;
  } | null;
  hintLevel: number;
  sessionLabel: string;
  timerSecondsLeft: number | null;
  progressMap: Map<string, UserProgress> | undefined;
  enrichedVocab: readonly EnrichedSentenceVocabItem[];
  onSubmitAnswer: (rawAnswer: string) => Promise<void>;
  onResolveSelfReview: (acceptAsCorrect: boolean) => Promise<void>;
  onSkipSentence: () => Promise<void>;
  onRevealAnswer: () => Promise<void>;
  onAdvanceHint: (sentenceId: string) => void;
  onRetrySentence: () => void;
  onGoToSentence: (index: number) => void;
  onFinishSession: () => Promise<void>;
  onExitSession: () => void;
  onToggleSaved: (sentenceId: string) => Promise<boolean>;
  onToggleLearned: (sentenceId: string) => Promise<boolean>;
}

function formatCountdown(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function SentenceSessionRunner({
  uiLanguage,
  mode,
  exercises,
  currentIndex,
  currentExercise,
  attemptsBySentenceId,
  pendingSelfReview,
  hintLevel,
  sessionLabel,
  timerSecondsLeft,
  progressMap,
  enrichedVocab,
  onSubmitAnswer,
  onResolveSelfReview,
  onSkipSentence,
  onRevealAnswer,
  onAdvanceHint,
  onRetrySentence,
  onGoToSentence,
  onFinishSession,
  onExitSession,
  onToggleSaved,
  onToggleLearned,
}: SentenceSessionRunnerProps) {
  const isBn = uiLanguage === 'bn';
  const attempt = attemptsBySentenceId[currentExercise.id];
  const [draft, setDraft] = useState('');
  const [selectedTileIds, setSelectedTileIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const scrambledTiles = useMemo(
    () => buildWordArrangementTiles(currentExercise.english, currentExercise.id),
    [currentExercise.english, currentExercise.id]
  );

  // Sync draft when switching questions
  useEffect(() => {
    setDraft(attempt?.userAnswer ?? '');
    setSelectedTileIds([]);
  }, [currentExercise.id, attempt?.userAnswer]);

  const progressRow = progressMap?.get(currentExercise.id);
  const isSaved = Boolean(progressRow?.savedLesson);
  const isLearned = Boolean(progressRow?.lessonCompleted);
  const category = SENTENCE_CATEGORY_MAP[currentExercise.categoryId];
  const linkedLesson = currentExercise.grammarLessonId
    ? GRAMMAR_LESSON_MAP.get(currentExercise.grammarLessonId)
    : undefined;

  const isLocked = Boolean(attempt) || Boolean(pendingSelfReview);
  const answeredCount = Object.keys(attemptsBySentenceId).length;

  const handleTileClick = (tileId: string, text: string) => {
    if (isLocked) return;
    if (selectedTileIds.includes(tileId)) {
      const nextIds = selectedTileIds.filter((id) => id !== tileId);
      setSelectedTileIds(nextIds);
      const nextText = nextIds
        .map((id) => scrambledTiles.find((t) => t.id === id)?.text ?? '')
        .filter(Boolean)
        .join(' ');
      setDraft(nextText);
    } else {
      const nextIds = [...selectedTileIds, tileId];
      setSelectedTileIds(nextIds);
      const nextText = nextIds
        .map((id) => scrambledTiles.find((t) => t.id === id)?.text ?? '')
        .filter(Boolean)
        .join(' ');
      setDraft(nextText);
      void text;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onSubmitAnswer(draft);
    } finally {
      setIsSubmitting(false);
    }
  };

  const visibleHints = ([1, 2, 3] as const)
    .filter((lvl) => lvl <= hintLevel)
    .map((lvl) => getSentenceHint(currentExercise, lvl));

  const evaluation = pendingSelfReview?.evaluation ?? attempt?.evaluation ?? null;

  return (
    <div className="space-y-5">
      {/* Top Runner Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExitSession}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isBn ? 'সেটআপে ফিরুন' : 'Back to Setup'}</span>
          </button>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {sessionLabel}
            </span>
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            <span className="tabular-nums">
              {currentIndex + 1} / {exercises.length}
            </span>
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            <span className="tabular-nums">
              {answeredCount} {isBn ? 'সম্পন্ন' : 'answered'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {timerSecondsLeft !== null ? (
            <span
              className={`rounded-lg border px-3 py-1 text-xs font-bold tabular-nums ${
                timerSecondsLeft <= 30
                  ? 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
                  : 'border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              {formatCountdown(timerSecondsLeft)}
            </span>
          ) : null}

          <button
            type="button"
            onClick={() => void onFinishSession()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
          >
            <Flag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isBn ? 'সেশন শেষ করুন' : 'Finish Session'}</span>
          </button>
        </div>
      </div>

      {/* Main Prompt + Writing Workspace */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        {/* Metadata Row (zero pills — clean inline separators) */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-emerald-700 dark:text-emerald-400">
              {isBn ? category.titleBn : category.titleEn}
            </span>
            <span aria-hidden="true">·</span>
            <span>{currentExercise.subtopic}</span>
            <span aria-hidden="true">·</span>
            <span className="capitalize">{currentExercise.difficulty.replace('_', ' ')}</span>
            <span aria-hidden="true">·</span>
            <span>{currentExercise.grammarTopic}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void onToggleSaved(currentExercise.id)}
              aria-pressed={isSaved}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                isSaved
                  ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-300'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isSaved ? (isBn ? 'সংরক্ষিত' : 'Saved') : isBn ? 'সংরক্ষণ' : 'Save'}</span>
            </button>
            <button
              type="button"
              onClick={() => void onToggleLearned(currentExercise.id)}
              aria-pressed={isLearned}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                isLearned
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isLearned ? (isBn ? 'শেখা হয়েছে' : 'Learned') : isBn ? 'শেখা চিহ্ন' : 'Mark Learned'}
              </span>
            </button>
          </div>
        </div>

        {/* Prominent Bangla Sentence Prompt */}
        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {isBn ? 'বাংলা বাক্যটি পড়ুন এবং ইংরেজিতে লিখুন' : 'Bangla Sentence · Write in Natural English'}
          </p>
          <h2 className="font-reading-bn mt-2 text-2xl font-bold leading-snug text-slate-900 sm:text-3xl dark:text-slate-100">
            {currentExercise.bangla}
          </h2>

          {currentExercise.contextBn || currentExercise.contextEn ? (
            <p className="mt-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
              <span className="font-semibold">
                {isBn ? 'পরিস্থিতি / প্রেক্ষাপট: ' : 'Situation / Context: '}
              </span>
              <span className="font-reading-bn">
                {isBn
                  ? currentExercise.contextBn || currentExercise.contextEn
                  : currentExercise.contextEn || currentExercise.contextBn}
              </span>
            </p>
          ) : null}
        </div>

        {/* Mode D Transformation Source */}
        {mode === 'sentence_transformation' && currentExercise.transformationSourceEn ? (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {isBn
                ? currentExercise.transformationInstructionBn ||
                  'প্রদত্ত ইংরেজি বাক্যটিকে নির্দেশনা অনুযায়ী রূপান্তর করুন:'
                : currentExercise.transformationInstructionEn ||
                  'Transform the following English sentence:'}
            </p>
            <p className="font-reading-en mt-1.5 text-base font-semibold text-slate-900 dark:text-slate-100">
              {currentExercise.transformationSourceEn}
            </p>
          </div>
        ) : null}

        {/* Mode C Missing Words Cloze Display */}
        {mode === 'missing_words' && currentExercise.missingWordsTemplate ? (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {isBn
                ? 'শূন্যস্থানে উপযুক্ত ইংরেজি শব্দটি (অথবা পূর্ণ বাক্য) লিখুন:'
                : 'Type the missing English word (or write the full completed sentence):'}
            </p>
            <p className="font-reading-en mt-1.5 text-lg font-semibold text-slate-900 dark:text-slate-100">
              {currentExercise.missingWordsTemplate}
            </p>
          </div>
        ) : null}

        {/* Mode B Interactive Word Arrangement Tiles */}
        {mode === 'word_arrangement' ? (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {isBn
                  ? 'শব্দগুলোতে ক্রমানুসারে ক্লিক করুন (অথবা নিচে নিজে লিখুন):'
                  : 'Click scrambled words in order to assemble the sentence (or edit below):'}
              </p>
              {selectedTileIds.length > 0 && !isLocked ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTileIds([]);
                    setDraft('');
                  }}
                  className="text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                >
                  {isBn ? 'সব পরিষ্কার করুন' : 'Clear words'}
                </button>
              ) : null}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {scrambledTiles.map((tile) => {
                const used = selectedTileIds.includes(tile.id);
                return (
                  <button
                    key={tile.id}
                    type="button"
                    disabled={isLocked}
                    onClick={() => handleTileClick(tile.id, tile.text)}
                    className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                      used
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-200'
                        : 'border-slate-300 bg-white text-slate-800 hover:border-emerald-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111821] dark:text-slate-200 dark:hover:border-emerald-500'
                    }`}
                  >
                    {tile.text}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Writing Input Form */}
        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-3">
          <label
            htmlFor="sb-answer-input"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            {mode === 'missing_words'
              ? isBn
                ? 'শূন্যস্থানের শব্দ বা পূর্ণ বাক্য লিখুন'
                : 'Your Missing Word or Full Sentence'
              : isBn
                ? 'আপনার ইংরেজি বাক্য লিখুন'
                : 'Write Your English Sentence'}
          </label>
          <textarea
            id="sb-answer-input"
            rows={3}
            value={draft}
            disabled={isLocked}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !isLocked) {
                e.preventDefault();
                void handleSubmit(e);
              }
            }}
            placeholder={
              mode === 'missing_words'
                ? isBn
                  ? 'এখানে অনুপস্থিত শব্দটি লিখুন...'
                  : 'Type the missing word...'
                : isBn
                  ? 'এখানে ইংরেজি বাক্যটি লিখুন... (Ctrl+Enter চাপলে জমা হবে)'
                  : 'Write your English sentence here... (Press Ctrl+Enter to submit)'
            }
            className="font-reading-en w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 disabled:bg-slate-50 disabled:text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:disabled:bg-slate-900/50 dark:disabled:text-slate-400"
          />

          {!isLocked ? (
            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={hintLevel >= 3}
                  onClick={() => onAdvanceHint(currentExercise.id)}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <Lightbulb className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  <span>
                    {hintLevel === 0
                      ? isBn
                        ? 'সংকেত ১ দেখুন'
                        : 'Hint 1 (Bangla Clue)'
                      : hintLevel === 1
                        ? isBn
                          ? 'সংকেত ২ (গঠন)'
                          : 'Hint 2 (Structure)'
                        : hintLevel === 2
                          ? isBn
                            ? 'সংকেত ৩ (শব্দ)'
                            : 'Hint 3 (Key Words)'
                          : isBn
                            ? 'সব সংকেত দেখানো হয়েছে'
                            : 'All Hints Shown'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => void onSkipSentence()}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isBn ? 'এড়িয়ে যান' : 'Skip'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void onRevealAnswer()}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isBn ? 'উত্তর দেখুন' : 'Reveal Answer'}</span>
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || draft.trim().length === 0}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{isBn ? 'উত্তর যাচাই করুন' : 'Submit & Check'}</span>
              </button>
            </div>
          ) : null}
        </form>

        {/* Progressive 3-Level Hints Display */}
        {visibleHints.length > 0 ? (
          <div className="mt-4 space-y-2">
            {visibleHints.map((hint) => (
              <div
                key={hint.level}
                className="rounded-lg border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/25 dark:text-amber-100"
              >
                <p className="font-semibold">
                  {isBn ? hint.titleBn : hint.titleEn}
                </p>
                <p className="mt-0.5 leading-relaxed">
                  {isBn ? hint.bodyBn : hint.bodyEn}
                </p>
              </div>
            ))}
          </div>
        ) : null}

        {/* Transparent Self-Review Banner */}
        {pendingSelfReview ? (
          <div className="mt-5 rounded-xl border border-sky-200 bg-sky-50/80 p-5 dark:border-sky-900/60 dark:bg-sky-950/30">
            <div className="flex items-start gap-3">
              <HelpCircle className="mt-0.5 h-5 w-5 shrink-0 text-sky-700 dark:text-sky-400" />
              <div className="flex-1 space-y-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {isBn
                      ? 'আপনার বাক্যটি বিকল্পভাবে সঠিক হতে পারে — নমুনা উত্তরের সাথে মিলিয়ে দেখুন'
                      : 'Possible Valid Alternative Phrasing — Compare & Confirm'}
                  </h3>
                  <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                    {isBn
                      ? 'একটি বাংলা বাক্য একাধিক সঠিক ইংরেজিতে লেখা যায়। আপনার বাক্যের অর্থ ও গঠন নিচের আদর্শ উত্তরের সাথে মিল থাকলে সঠিক হিসেবে গ্রহণ করুন।'
                      : 'Because natural Bangla sentences can be translated in multiple valid ways, please compare your phrasing with the model answer below.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#111821]">
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {isBn ? 'আপনার লেখা বাক্য' : 'My Answer'}
                    </p>
                    <p className="font-reading-en mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                      {pendingSelfReview.userAnswer}
                    </p>
                  </div>
                  <div className="rounded-lg border border-emerald-200 bg-white p-3 dark:border-emerald-900/60 dark:bg-[#111821]">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                        {isBn ? 'সেরা স্বাভাবিক ইংরেজি উত্তর' : 'Best Natural English Answer'}
                      </p>
                      <PronunciationButton word={pendingSelfReview.evaluation.bestAnswer} compact />
                    </div>
                    <p className="font-reading-en mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {pendingSelfReview.evaluation.bestAnswer}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => void onResolveSelfReview(true)}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {isBn ? 'আমার বাক্যও সঠিক (গ্রহণ করুন)' : 'My Phrasing Is Valid (Accept)'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void onResolveSelfReview(false)}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-4 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:bg-slate-900 dark:text-rose-300 dark:hover:bg-rose-950/30"
                  >
                    <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {isBn ? 'সংশোধন প্রয়োজন (ভুল তালিকায় রাখুন)' : 'Needs Correction (Save to Mistakes)'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* Comprehensive Feedback & Detailed Mistake Analysis (After Submission / Reveal) */}
        {attempt && evaluation ? (
          <div className="mt-6 space-y-4 border-t border-slate-200 pt-5 dark:border-slate-800">
            {/* Result Status Banner */}
            <div
              className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${
                evaluation.isCorrect
                  ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/25'
                  : 'border-rose-200 bg-rose-50/70 dark:border-rose-900/60 dark:bg-rose-950/25'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {evaluation.isCorrect ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                ) : (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700 dark:text-rose-400" />
                )}
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {evaluation.isCorrect
                      ? isBn
                        ? 'চমৎকার! সঠিক ইংরেজি বাক্য তৈরি হয়েছে'
                        : 'Correct English Sentence!'
                      : attempt.isRevealed
                        ? isBn
                          ? 'উত্তর প্রদর্শিত হয়েছে'
                          : 'Answer Revealed'
                        : attempt.isSkipped
                          ? isBn
                            ? 'বাক্যটি এড়িয়ে যাওয়া হয়েছে'
                            : 'Sentence Skipped'
                          : isBn
                            ? 'সংশোধন প্রয়োজন — ভুলগুলো নিচে দেখুন'
                            : 'Needs Correction — Review Detailed Analysis Below'}
                  </h3>
                  {evaluation.minorPunctuationNoteBn ? (
                    <p className="mt-0.5 text-xs text-emerald-800 dark:text-emerald-200">
                      {evaluation.minorPunctuationNoteBn}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onRetrySentence}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isBn ? 'আবার লিখুন' : 'Retry Sentence'}</span>
                </button>
              </div>
            </div>

            {/* Structured Comparison Cards */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {isBn ? 'আমার উত্তর (My Answer)' : 'My Answer'}
                </p>
                <p className="font-reading-en mt-1.5 text-sm font-medium text-slate-900 dark:text-slate-100">
                  {attempt.userAnswer.trim() || (isBn ? '(উত্তর লেখা হয়নি)' : '(No answer entered)')}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                    {isBn ? 'সেরা স্বাভাবিক ইংরেজি উত্তর' : 'Best Natural English Answer'}
                  </p>
                  <PronunciationButton word={evaluation.bestAnswer} label={isBn ? 'শুনুন' : 'Listen'} />
                </div>
                <p className="font-reading-en mt-1.5 text-base font-bold text-slate-900 dark:text-slate-100">
                  {evaluation.bestAnswer}
                </p>
              </div>
            </div>

            {/* Other Accepted Answers */}
            {evaluation.otherAcceptedAnswers.length > 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {isBn ? 'অন্যান্য গ্রহণযোগ্য সঠিক উত্তর' : 'Other Accepted Answers'}
                </p>
                <ul className="mt-2 space-y-1.5">
                  {evaluation.otherAcceptedAnswers.map((alt) => (
                    <li
                      key={alt}
                      className="flex items-center justify-between gap-3 text-sm text-slate-800 dark:text-slate-200"
                    >
                      <span className="font-reading-en">{alt}</span>
                      <PronunciationButton word={alt} compact />
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {/* Detailed Mistake Breakdown when Incorrect */}
            {!evaluation.isCorrect ? (
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]">
                <h4 className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                  {isBn ? 'বিস্তারিত ভুল বিশ্লেষণ (Mistake Analysis)' : 'Detailed Mistake Analysis'}
                </h4>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {evaluation.incorrectPhrases.length > 0 ? (
                    <div className="rounded-lg border border-rose-200 bg-rose-50/50 p-3 dark:border-rose-900/50 dark:bg-rose-950/20">
                      <p className="text-[11px] font-semibold text-rose-800 dark:text-rose-300">
                        {isBn ? 'ভুল বা অসামঞ্জস্যপূর্ণ শব্দ' : 'Incorrect / Mismatched Words'}
                      </p>
                      <p className="font-reading-en mt-1 text-sm font-medium text-rose-950 dark:text-rose-100">
                        {evaluation.incorrectPhrases.join(', ')}
                      </p>
                    </div>
                  ) : null}

                  {evaluation.missingPhrases.length > 0 ? (
                    <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-3 dark:border-amber-900/50 dark:bg-amber-950/20">
                      <p className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                        {isBn ? 'প্রয়োজনীয় বা বাদ পড়া শব্দ' : 'Expected / Missing Words'}
                      </p>
                      <p className="font-reading-en mt-1 text-sm font-medium text-amber-950 dark:text-amber-100">
                        {evaluation.missingPhrases.join(', ')}
                      </p>
                    </div>
                  ) : null}
                </div>

                <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50/40 p-3 dark:border-emerald-900/40 dark:bg-emerald-950/15">
                  <p className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                    {isBn ? 'সংশোধিত সঠিক রূপ' : 'Corrected Version'}
                  </p>
                  <p className="font-reading-en mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {evaluation.correctedVersion}
                  </p>
                </div>

                {evaluation.issues.length > 0 ? (
                  <ul className="mt-3 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                    {evaluation.issues.map((issue, idx) => (
                      <li
                        key={`${issue.type}_${idx}`}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-900/60"
                      >
                        <span className="font-semibold capitalize text-slate-900 dark:text-slate-100">
                          {issue.type.replace(/_/g, ' ')}:
                        </span>{' '}
                        <span>{isBn ? issue.messageBn : `${issue.messageEn} (${issue.messageBn})`}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}

            {/* Structure + Explanation in Bangla + Linked Grammar Lesson */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {isBn ? 'বাক্যের গঠন ও ব্যাকরণ' : 'Grammar Structure & Rule'}
                  </p>
                  {linkedLesson ? (
                    <Link
                      to="/grammar"
                      className="text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                    >
                      {isBn ? 'ব্যাকরণ পাঠ খুলুন' : 'Study in Grammar'}
                    </Link>
                  ) : null}
                </div>
                <p className="font-mono mt-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {evaluation.grammarStructure}
                </p>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                  {isBn ? evaluation.whyCorrectBn : evaluation.whyCorrectEn}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {isBn ? 'বাংলা ব্যাখ্যা ও অর্থ' : 'Bangla Meaning & Explanation'}
                </p>
                <p className="font-reading-bn mt-1.5 text-sm font-medium text-slate-900 dark:text-slate-100">
                  {currentExercise.bangla}
                </p>
                <p className="font-reading-bn mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {evaluation.explanationBn}
                </p>
              </div>
            </div>

            {/* Important Vocabulary Enrichment */}
            {enrichedVocab.length > 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {isBn ? 'গুরুত্বপূর্ণ শব্দভান্ডার (Important Vocabulary)' : 'Important Vocabulary'}
                  </p>
                  <Link
                    to="/vocabulary"
                    className="text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                  >
                    {isBn ? 'শব্দভান্ডার দেখুন' : 'Open Vocabulary'}
                  </Link>
                </div>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {enrichedVocab.map((item) => (
                    <div
                      key={item.word}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 dark:border-slate-800 dark:bg-slate-900/50"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-reading-en text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {item.word}
                          </span>
                          {item.partOfSpeech ? (
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                              · {item.partOfSpeech}
                            </span>
                          ) : null}
                        </div>
                        <p className="font-reading-bn truncate text-xs text-slate-600 dark:text-slate-300">
                          {item.banglaMeaning}
                        </p>
                      </div>
                      <PronunciationButton word={item.word} compact />
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </section>

      {/* Bottom Question Navigation Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 dark:border-slate-800 dark:bg-[#111821]">
        <button
          type="button"
          disabled={currentIndex === 0}
          onClick={() => onGoToSentence(currentIndex - 1)}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isBn ? 'পূর্ববর্তী' : 'Previous'}</span>
        </button>

        <div className="flex max-w-full flex-wrap items-center justify-center gap-1.5">
          {exercises.map((ex, idx) => {
            const st = attemptsBySentenceId[ex.id];
            const isCurr = idx === currentIndex;
            let cls =
              'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400';
            if (isCurr) {
              cls =
                'border-emerald-700 bg-emerald-700 text-white dark:border-emerald-500 dark:bg-emerald-600';
            } else if (st?.evaluation.isCorrect) {
              cls =
                'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300';
            } else if (st && !st.evaluation.isCorrect) {
              cls =
                'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300';
            }
            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => onGoToSentence(idx)}
                aria-label={`Sentence ${idx + 1}`}
                className={`h-7 min-w-7 rounded-md border px-1.5 text-[11px] font-semibold tabular-nums transition-colors ${cls}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {currentIndex < exercises.length - 1 ? (
          <button
            type="button"
            onClick={() => onGoToSentence(currentIndex + 1)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            <span>{isBn ? 'পরবর্তী বাক্য' : 'Next Sentence'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void onFinishSession()}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            <Flag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isBn ? 'ফলাফল দেখুন' : 'View Summary'}</span>
          </button>
        )}
      </div>
    </div>
  );
}
