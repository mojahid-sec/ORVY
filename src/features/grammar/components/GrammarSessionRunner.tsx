import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  HelpCircle,
  RotateCcw,
  SkipForward,
  XCircle,
} from 'lucide-react';
import { PronunciationButton } from '@/src/components/index.ts';
import { GRAMMAR_LESSON_MAP, GRAMMAR_PRACTICE_MODES } from '@/src/data/grammar/index.ts';
import type {
  GrammarEvaluationResult,
  GrammarQuestion,
  GrammarTopicProgressItem,
  GrammarUiLanguage,
} from '@/src/types/index.ts';
import type { GrammarSessionAttemptState } from '../hooks/useGrammarWorkspace.ts';

export interface GrammarSessionRunnerProps {
  uiLanguage: GrammarUiLanguage;
  questions: GrammarQuestion[];
  currentIndex: number;
  currentQuestion: GrammarQuestion;
  attemptsByQuestionId: Record<string, GrammarSessionAttemptState>;
  pendingSelfReview: {
    question: GrammarQuestion;
    userAnswer: string;
    evaluation: GrammarEvaluationResult;
  } | null;
  sessionLabel: string;
  timerSecondsLeft: number | null;
  topicProgressMap: Record<string, GrammarTopicProgressItem>;
  onSubmitAnswer: (answer: string) => Promise<void>;
  onResolveSelfReview: (acceptAsCorrect: boolean) => Promise<void>;
  onSkipQuestion: () => Promise<void>;
  onRetryQuestion: () => void;
  onGoToQuestion: (index: number) => void;
  onFinishSession: () => Promise<void>;
  onExitSession: () => void;
  onToggleDifficult: (lessonId: string) => void;
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function renderContextSentence(sentence: string, targetSpan?: string) {
  if (!targetSpan) {
    return <span>{sentence}</span>;
  }
  const idx = sentence.toLowerCase().indexOf(targetSpan.toLowerCase());
  if (idx === -1) {
    return <span>{sentence}</span>;
  }
  const before = sentence.slice(0, idx);
  const match = sentence.slice(idx, idx + targetSpan.length);
  const after = sentence.slice(idx + targetSpan.length);
  return (
    <span>
      {before}
      <mark className="rounded bg-emerald-100 px-1.5 py-0.5 font-semibold text-emerald-900 underline decoration-emerald-600 decoration-2 underline-offset-4 dark:bg-emerald-900/50 dark:text-emerald-200">
        {match}
      </mark>
      {after}
    </span>
  );
}

export function GrammarSessionRunner({
  uiLanguage,
  questions,
  currentIndex,
  currentQuestion,
  attemptsByQuestionId,
  pendingSelfReview,
  sessionLabel,
  timerSecondsLeft,
  topicProgressMap,
  onSubmitAnswer,
  onResolveSelfReview,
  onSkipQuestion,
  onRetryQuestion,
  onGoToQuestion,
  onFinishSession,
  onExitSession,
  onToggleDifficult,
}: GrammarSessionRunnerProps) {
  const isBn = uiLanguage === 'bn';
  const [typedInput, setTypedInput] = useState('');
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [selectedTileIndices, setSelectedTileIndices] = useState<number[]>([]);
  const [showHint, setShowHint] = useState(false);

  const existingAttempt = attemptsByQuestionId[currentQuestion.id];
  const lesson = GRAMMAR_LESSON_MAP.get(currentQuestion.lessonId);
  const topicProg = topicProgressMap[currentQuestion.lessonId];
  const modeInfo = GRAMMAR_PRACTICE_MODES.find((m) => m.id === currentQuestion.mode);

  const hasOptions = Boolean(currentQuestion.options && currentQuestion.options.length > 0);
  const isTileBuilder =
    currentQuestion.mode === 'sentence_building' &&
    Boolean(currentQuestion.wordTiles && currentQuestion.wordTiles.length > 0);

  useEffect(() => {
    setShowHint(false);
    if (existingAttempt) {
      setTypedInput(existingAttempt.userAnswer);
      setSelectedOption(existingAttempt.userAnswer);
      setSelectedTileIndices([]);
    } else {
      setTypedInput('');
      setSelectedOption('');
      setSelectedTileIndices([]);
    }
  }, [currentQuestion.id, existingAttempt]);

  const builtSentence = isTileBuilder
    ? selectedTileIndices
        .map((tileIdx) => currentQuestion.wordTiles?.[tileIdx] ?? '')
        .join(' ')
    : '';

  const isLocked = Boolean(existingAttempt) || Boolean(pendingSelfReview);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }
    if (isLocked) {
      return;
    }
    const answerToSubmit = isTileBuilder
      ? builtSentence
      : hasOptions
        ? selectedOption
        : typedInput;
    if (!answerToSubmit.trim()) {
      return;
    }
    await onSubmitAnswer(answerToSubmit);
  };

  const handlePickTile = (tileIndex: number) => {
    if (isLocked) {
      return;
    }
    if (selectedTileIndices.includes(tileIndex)) {
      return;
    }
    setSelectedTileIndices((prev) => [...prev, tileIndex]);
  };

  const handleRemovePlacedTile = (orderPosition: number) => {
    if (isLocked) {
      return;
    }
    setSelectedTileIndices((prev) => prev.filter((_, idx) => idx !== orderPosition));
  };

  const answeredCount = Object.keys(attemptsByQuestionId).length;
  const isLastQuestion = currentIndex === questions.length - 1;

  return (
    <div className="space-y-5">
      {/* Runner Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExitSession}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isBn ? 'প্রস্থান' : 'Exit'}</span>
          </button>

          <div className="text-xs text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {sessionLabel}
            </span>
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            <span className="tabular-nums">
              {isBn
                ? `প্রশ্ন ${currentIndex + 1} / ${questions.length}`
                : `Question ${currentIndex + 1} of ${questions.length}`}
            </span>
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            <span className="tabular-nums">
              {answeredCount} {isBn ? 'উত্তরিত' : 'answered'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {timerSecondsLeft !== null ? (
            <div
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-bold tabular-nums ${
                timerSecondsLeft <= 30
                  ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                  : 'border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{formatTimer(timerSecondsLeft)}</span>
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => void onFinishSession()}
            className="inline-flex min-h-8 items-center rounded-lg border border-emerald-600 px-3 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
          >
            {isBn ? 'সেশন শেষ করুন' : 'Finish Session'}
          </button>
        </div>
      </div>

      {/* Progress Track */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div
          className="h-full bg-emerald-600 transition-transform duration-200"
          style={{ width: `${Math.round(((currentIndex + 1) / questions.length) * 100)}%` }}
        />
      </div>

      {/* Main Question Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        {/* Metadata Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-1.5">
            <span>
              {modeInfo
                ? `${modeInfo.code}. ${isBn ? modeInfo.labelBn : modeInfo.labelEn}`
                : currentQuestion.mode}
            </span>
            {lesson ? (
              <>
                <span aria-hidden="true">·</span>
                <span>{isBn ? lesson.titleBn : lesson.titleEn}</span>
              </>
            ) : null}
            <span aria-hidden="true">·</span>
            <span className="capitalize">{currentQuestion.difficulty.replace('_', ' ')}</span>
          </div>

          <button
            type="button"
            onClick={() => onToggleDifficult(currentQuestion.lessonId)}
            aria-pressed={Boolean(topicProg?.isDifficult)}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
              topicProg?.isDifficult
                ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            <Flag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{topicProg?.isDifficult ? (isBn ? 'কঠিন চিহ্নিত' : 'Difficult') : isBn ? 'কঠিন চিহ্নিত করুন' : 'Mark Difficult'}</span>
          </button>
        </div>

        {/* Prompts */}
        <div className="mt-4 space-y-2">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
            {currentQuestion.promptEn}
          </h2>
          <p className="font-reading-bn text-sm font-medium text-emerald-800 dark:text-emerald-300">
            {currentQuestion.promptBn}
          </p>
        </div>

        {/* Context / Target Sentence with Audio */}
        {currentQuestion.contextSentence ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/70">
            <p className="font-reading-en text-base font-medium text-slate-900 dark:text-slate-100">
              {renderContextSentence(
                currentQuestion.contextSentence,
                currentQuestion.targetSpan
              )}
            </p>
            {currentQuestion.mode !== 'sentence_correction' &&
            currentQuestion.mode !== 'correct_mistake' ? (
              <PronunciationButton
                word={currentQuestion.contextSentence}
                compact
                sourceId={`gq-ctx-${currentQuestion.id}`}
              />
            ) : null}
          </div>
        ) : null}

        {/* Hint Drawer */}
        {currentQuestion.hintEn || currentQuestion.hintBn ? (
          <div className="mt-3">
            {!showHint ? (
              <button
                type="button"
                onClick={() => setShowHint(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-emerald-700 dark:text-slate-400 dark:hover:text-emerald-400"
              >
                <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isBn ? 'ইঙ্গিত দেখুন (Hint)' : 'Show Hint'}</span>
              </button>
            ) : (
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                <strong className="font-semibold">{isBn ? 'ইঙ্গিত:' : 'Hint:'}</strong>{' '}
                {isBn
                  ? currentQuestion.hintBn || currentQuestion.hintEn
                  : currentQuestion.hintEn || currentQuestion.hintBn}
              </div>
            )}
          </div>
        ) : null}

        {/* Interactive Input Controls by Mode */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {isTileBuilder && currentQuestion.wordTiles ? (
            <div className="space-y-4">
              {/* Sentence Construction Drop Zone */}
              <div className="min-h-14 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">
                <p className="mb-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {isBn
                    ? 'সাজানো বাক্য (সরাতে শব্দের ওপর ক্লিক করুন):'
                    : 'Your sentence (click a placed word to remove it):'}
                </p>
                {selectedTileIndices.length === 0 ? (
                  <p className="text-xs italic text-slate-400 dark:text-slate-500">
                    {isBn
                      ? 'নিচের শব্দগুলোতে ক্লিক করে সঠিক ক্রমে সাজান...'
                      : 'Click the word tiles below in the right order...'}
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {selectedTileIndices.map((tileIdx, pos) => (
                      <button
                        key={`${tileIdx}-${pos}`}
                        type="button"
                        disabled={isLocked}
                        onClick={() => handleRemovePlacedTile(pos)}
                        className="rounded-lg border border-emerald-600 bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-900 transition-colors hover:bg-emerald-100 disabled:opacity-75 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-200"
                      >
                        {currentQuestion.wordTiles?.[tileIdx]}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Word Tiles Bank */}
              <div className="flex flex-wrap gap-2">
                {currentQuestion.wordTiles.map((tile, idx) => {
                  const isUsed = selectedTileIndices.includes(idx);
                  return (
                    <button
                      key={`${tile}-${idx}`}
                      type="button"
                      disabled={isLocked || isUsed}
                      onClick={() => handlePickTile(idx)}
                      className={`min-h-10 rounded-lg border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                        isUsed
                          ? 'border-slate-200 bg-slate-100 text-slate-400 opacity-45 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-600'
                          : 'border-slate-300 bg-white text-slate-800 hover:border-emerald-600 hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-emerald-500'
                      }`}
                    >
                      {tile}
                    </button>
                  );
                })}
              </div>

              {!isLocked && selectedTileIndices.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setSelectedTileIndices([])}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                >
                  {isBn ? 'সব শব্দ মুছে আবার সাজান' : 'Clear tiles'}
                </button>
              ) : null}
            </div>
          ) : hasOptions && currentQuestion.options ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {currentQuestion.options.map((option, idx) => {
                const isSelected = selectedOption === option;
                const letter = String.fromCharCode(65 + idx);
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={isLocked}
                    onClick={() => setSelectedOption(option)}
                    aria-pressed={isSelected}
                    className={`flex min-h-12 items-center gap-3 rounded-lg border px-4 py-2.5 text-left text-sm font-medium transition-colors ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-100'
                        : 'border-slate-200 bg-slate-50/60 text-slate-800 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span
                      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border text-xs font-bold ${
                        isSelected
                          ? 'border-emerald-600 bg-emerald-700 text-white dark:bg-emerald-600'
                          : 'border-slate-300 bg-white text-slate-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="font-reading-en">{option}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div>
              <label
                htmlFor="grammar-typed-answer"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {currentQuestion.mode === 'fill_in_blank'
                  ? isBn
                    ? 'শূন্যস্থানে উপযুক্ত উত্তরটি লিখুন:'
                    : 'Type the missing word or phrase:'
                  : currentQuestion.mode === 'bn_to_en_translation'
                    ? isBn
                      ? 'সঠিক ইংরেজি অনুবাদটি লিখুন:'
                      : 'Write the English translation:'
                    : isBn
                      ? 'সংশোধিত বা পূর্ণাঙ্গ ইংরেজি বাক্যটি লিখুন:'
                      : 'Type the corrected or complete English sentence:'}
              </label>
              <input
                id="grammar-typed-answer"
                type="text"
                value={typedInput}
                disabled={isLocked}
                onChange={(e) => setTypedInput(e.target.value)}
                autoComplete="off"
                spellCheck={false}
                placeholder={
                  isBn ? 'আপনার উত্তর এখানে লিখুন...' : 'Type your English answer here...'
                }
                className="mt-2 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:disabled:bg-slate-800"
              />
            </div>
          )}

          {/* Action Buttons when awaiting submission */}
          {!isLocked ? (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => void onSkipQuestion()}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              >
                <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isBn ? 'এড়িয়ে যান' : 'Skip'}</span>
              </button>

              <button
                type="submit"
                disabled={
                  isTileBuilder
                    ? selectedTileIndices.length === 0
                    : hasOptions
                      ? !selectedOption
                      : !typedInput.trim()
                }
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-700 px-5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                <span>{isBn ? 'উত্তর যাচাই করুন' : 'Check Answer'}</span>
              </button>
            </div>
          ) : null}
        </form>

        {/* Transparent Self-Review Panel for Open Translations / Real-Life Responses */}
        {pendingSelfReview ? (
          <div className="mt-5 space-y-4 rounded-xl border border-amber-300 bg-amber-50/60 p-5 dark:border-amber-800 dark:bg-amber-950/30">
            <div>
              <h3 className="font-display text-base font-bold text-amber-900 dark:text-amber-200">
                {isBn
                  ? pendingSelfReview.evaluation.feedbackTitleBn
                  : pendingSelfReview.evaluation.feedbackTitleEn}
              </h3>
              <p className="mt-1 text-xs text-amber-800 dark:text-amber-300">
                {isBn
                  ? 'অনুবাদ বা মুক্ত উত্তরের একাধিক সঠিক রূপ হতে পারে। নমুনা উত্তরের সাথে আপনার ব্যাকরণ ও অর্থ মিলিয়ে সিদ্ধান্ত নিন।'
                  : 'Open translations can have more than one valid phrasing. Compare your sentence with the model answer below.'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-amber-200 bg-white p-3.5 dark:border-amber-900/60 dark:bg-slate-900">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {isBn ? 'আপনার উত্তর:' : 'Your Answer:'}
                </p>
                <p className="mt-1 font-reading-en text-sm font-medium text-slate-900 dark:text-slate-100">
                  {pendingSelfReview.userAnswer}
                </p>
              </div>
              <div className="rounded-lg border border-emerald-200 bg-white p-3.5 dark:border-emerald-900/60 dark:bg-slate-900">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    {isBn ? 'নমুনা সঠিক উত্তর:' : 'Model Answer:'}
                  </p>
                  <PronunciationButton
                    word={pendingSelfReview.evaluation.expectedAnswer}
                    compact
                    sourceId={`gq-sr-${currentQuestion.id}`}
                  />
                </div>
                <p className="mt-1 font-reading-en text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                  {pendingSelfReview.evaluation.expectedAnswer}
                </p>
              </div>
            </div>

            <p className="font-reading-bn text-xs leading-relaxed text-slate-700 dark:text-slate-200">
              {isBn ? currentQuestion.explanationBn : currentQuestion.explanationEn}
            </p>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => void onResolveSelfReview(true)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-4 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isBn
                    ? 'আমার উত্তর সঠিক ছিল (গ্রহণ করুন)'
                    : 'Accept My Answer (Got It)'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => void onResolveSelfReview(false)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-4 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:bg-slate-900 dark:text-rose-300"
              >
                <XCircle className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isBn
                    ? 'আরও অনুশীলন প্রয়োজন (ভুল তালিকায় রাখুন)'
                    : 'Needs Practice (Save to Mistakes)'}
                </span>
              </button>
            </div>
          </div>
        ) : null}

        {/* Post-Answer Detailed Bilingual Feedback Box */}
        {existingAttempt ? (
          <div
            className={`mt-5 space-y-4 rounded-xl border p-5 ${
              existingAttempt.evaluation.isCorrect
                ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/60 dark:bg-emerald-950/25'
                : 'border-rose-200 bg-rose-50/60 dark:border-rose-900/60 dark:bg-rose-950/25'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                {existingAttempt.evaluation.isCorrect ? (
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                ) : (
                  <XCircle
                    className="mt-0.5 h-5 w-5 shrink-0 text-rose-700 dark:text-rose-400"
                    aria-hidden="true"
                  />
                )}
                <div>
                  <h3
                    className={`font-display text-base font-bold ${
                      existingAttempt.evaluation.isCorrect
                        ? 'text-emerald-900 dark:text-emerald-200'
                        : 'text-rose-900 dark:text-rose-200'
                    }`}
                  >
                    {isBn
                      ? existingAttempt.evaluation.feedbackTitleBn
                      : existingAttempt.evaluation.feedbackTitleEn}
                  </h3>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                    <span>
                      <strong>{isBn ? 'সঠিক উত্তর:' : 'Expected:'}</strong>{' '}
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {existingAttempt.evaluation.expectedAnswer}
                      </span>
                    </span>
                    <PronunciationButton
                      word={existingAttempt.evaluation.expectedAnswer}
                      compact
                      sourceId={`gq-exp-${currentQuestion.id}`}
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onRetryQuestion}
                className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isBn ? 'আবার চেষ্টা করুন' : 'Retry Question'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-lg bg-white/80 p-3.5 dark:bg-slate-900/80">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {isBn ? 'বাংলা নিয়ম ও ব্যাখ্যা' : 'Rule Explanation (Bangla)'}
                </p>
                <p className="font-reading-bn mt-1 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                  {currentQuestion.explanationBn}
                </p>
                {!existingAttempt.evaluation.isCorrect && currentQuestion.whyIncorrectBn ? (
                  <p className="font-reading-bn mt-1.5 text-xs text-rose-700 dark:text-rose-300">
                    {currentQuestion.whyIncorrectBn}
                  </p>
                ) : null}
              </div>

              <div className="rounded-lg bg-white/80 p-3.5 dark:bg-slate-900/80">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {isBn ? 'ইংরেজি ব্যাখ্যা' : 'Rule Explanation (English)'}
                </p>
                <p className="font-reading-en mt-1 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                  {currentQuestion.explanationEn}
                </p>
                {!existingAttempt.evaluation.isCorrect && currentQuestion.whyIncorrectEn ? (
                  <p className="mt-1.5 text-xs text-rose-700 dark:text-rose-300">
                    {currentQuestion.whyIncorrectEn}
                  </p>
                ) : null}
              </div>
            </div>

            {/* Extra Reinforcing Example */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/80 px-3.5 py-2.5 dark:bg-slate-900/80">
              <div>
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {isBn ? 'অতিরিক্ত উদাহরণ:' : 'Extra Example:'}
                </p>
                <p className="font-reading-en text-xs font-medium text-slate-900 dark:text-slate-100">
                  {currentQuestion.extraExample.en}
                </p>
                <p className="font-reading-bn text-xs text-slate-600 dark:text-slate-300">
                  {currentQuestion.extraExample.bn}
                </p>
              </div>
              <PronunciationButton
                word={currentQuestion.extraExample.en}
                compact
                sourceId={`gq-extra-${currentQuestion.id}`}
              />
            </div>

            {/* Navigation Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => onGoToQuestion(currentIndex - 1)}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isBn ? 'পূর্ববর্তী' : 'Previous'}</span>
              </button>

              {isLastQuestion ? (
                <button
                  type="button"
                  onClick={() => void onFinishSession()}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-5 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
                >
                  <span>{isBn ? 'ফলাফল দেখুন' : 'View Session Summary'}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onGoToQuestion(currentIndex + 1)}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-5 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
                >
                  <span>{isBn ? 'পরবর্তী প্রশ্ন' : 'Next Question'}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
