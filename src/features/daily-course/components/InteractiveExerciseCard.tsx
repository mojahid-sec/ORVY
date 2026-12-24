import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  HelpCircle,
  RotateCcw,
  Send,
  XCircle,
} from 'lucide-react';
import type {
  DailyCourseEvaluationResult,
  DailyCourseExercise,
  DailyCourseExerciseState,
  DailyExerciseType,
} from '@/src/types/index.ts';

interface InteractiveExerciseCardProps {
  index: number;
  exercise: DailyCourseExercise;
  savedState?: DailyCourseExerciseState;
  onSubmit: (exerciseId: string, userAnswer: string) => Promise<DailyCourseEvaluationResult | null>;
  onToggleHint: (exerciseId: string) => Promise<void>;
  onRevealAnswer: (exerciseId: string) => Promise<void>;
}

const EXERCISE_TYPE_LABELS: Record<DailyExerciseType, string> = {
  choose_word: 'Choose Correct Word',
  fill_blank: 'Fill in the Blank',
  arrange_words: 'Arrange Words into Sentence',
  bn_to_en: 'Bangla to English',
  fix_mistake: 'Fix the Mistake',
  question_formation: 'Question Formation',
  sentence_expansion: 'Sentence Expansion',
  make_sentence: 'Make a Sentence',
  complete_conversation: 'Complete Conversation',
  write_own: 'Write Your Own Sentence',
  mixed_revision: 'Mixed Revision',
};

export function InteractiveExerciseCard({
  index,
  exercise,
  savedState,
  onSubmit,
  onToggleHint,
  onRevealAnswer,
}: InteractiveExerciseCardProps) {
  const [answer, setAnswer] = useState(savedState?.userAnswer ?? '');
  const [selectedTokens, setSelectedTokens] = useState<number[]>([]);
  const [lastEval, setLastEval] = useState<DailyCourseEvaluationResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const hydratedExerciseIdRef = useRef<string | null>(
    savedState?.userAnswer !== undefined ? exercise.id : null
  );

  // Reset transient feedback/tile selection only when switching exercises
  useEffect(() => {
    setAnswer(savedState?.userAnswer ?? '');
    setSelectedTokens([]);
    setLastEval(null);
    hydratedExerciseIdRef.current =
      savedState?.userAnswer !== undefined ? exercise.id : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise.id]);

  // Hydrate input when IndexedDB finishes loading for the current exercise
  useEffect(() => {
    if (
      hydratedExerciseIdRef.current !== exercise.id &&
      savedState?.userAnswer !== undefined
    ) {
      hydratedExerciseIdRef.current = exercise.id;
      const savedAnswer = savedState.userAnswer;
      setAnswer((prev) => (prev === '' ? savedAnswer : prev));
    }
  }, [exercise.id, savedState?.userAnswer]);

  const handleSelectTile = (optionIndex: number) => {
    if (!exercise.options) return;
    const isAlreadyPicked = selectedTokens.includes(optionIndex);
    const nextIndices = isAlreadyPicked
      ? selectedTokens.filter((idx) => idx !== optionIndex)
      : [...selectedTokens, optionIndex];
    setSelectedTokens(nextIndices);
    const assembled = nextIndices
      .map((idx) => exercise.options?.[idx] ?? '')
      .join(' ')
      .replace(/\s+([.,!?])/g, '$1');
    setAnswer(assembled);
  };

  const handleClearTiles = () => {
    setSelectedTokens([]);
    setAnswer('');
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSubmitting(true);
    try {
      const result = await onSubmit(exercise.id, answer);
      if (result) {
        setLastEval(result);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const isCorrect = lastEval ? lastEval.isCorrect : savedState?.isCorrect;
  const isSubmitted = lastEval !== null || Boolean(savedState?.isSubmitted);
  const feedbackText = lastEval?.feedbackBn ?? savedState?.feedbackBn;
  const hintVisible = Boolean(savedState?.hintShown);
  const answerVisible = Boolean(savedState?.answerRevealed);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111821]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
          Exercise {index + 1} · {EXERCISE_TYPE_LABELS[exercise.type]}
        </span>
        {isSubmitted ? (
          <span
            className={`inline-flex items-center gap-1 text-xs font-semibold ${
              isCorrect
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-amber-700 dark:text-amber-400'
            }`}
          >
            {isCorrect ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Completed</span>
              </>
            ) : (
              <>
                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Needs Revision</span>
              </>
            )}
          </span>
        ) : null}
      </div>

      <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
        {exercise.instructionEn}
      </p>
      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
        {exercise.instructionBn}
      </p>

      {/* Context blocks */}
      {exercise.dialogueContextEn ? (
        <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60">
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
            {exercise.dialogueContextEn}
          </p>
          {exercise.dialogueContextBn ? (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {exercise.dialogueContextBn}
            </p>
          ) : null}
        </div>
      ) : null}

      {exercise.incorrectSentence ? (
        <div className="mt-3 rounded-lg border border-red-200 bg-red-50/70 px-3.5 py-2.5 dark:border-red-900/50 dark:bg-red-950/30">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-red-700 dark:text-red-300">
            Incorrect Sentence
          </p>
          <p className="mt-0.5 text-sm font-medium text-red-900 dark:text-red-100">
            {exercise.incorrectSentence}
          </p>
        </div>
      ) : null}

      {exercise.baseSentence ? (
        <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50/60 px-3.5 py-2.5 dark:border-emerald-900/50 dark:bg-emerald-950/30">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
            Base Sentence to Expand
          </p>
          <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
            {exercise.baseSentence}
          </p>
        </div>
      ) : null}

      {exercise.promptEn ? (
        <p className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100">
          {exercise.promptEn}
        </p>
      ) : null}

      {exercise.promptBn ? (
        <p className="mt-2 text-sm font-medium text-emerald-800 dark:text-emerald-300">
          বাংলা নির্দেশনা / অর্থ: {exercise.promptBn}
        </p>
      ) : null}

      {exercise.targetWords && exercise.targetWords.length > 0 ? (
        <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
          Target words:{' '}
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {exercise.targetWords.join(', ')}
          </span>
        </p>
      ) : null}

      {/* Interactive Input Area */}
      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        {(exercise.type === 'choose_word' || exercise.type === 'mixed_revision') &&
        exercise.options &&
        exercise.options.length > 0 ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {exercise.options.map((opt) => {
              const selected = answer.trim().toLowerCase() === opt.trim().toLowerCase();
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAnswer(opt)}
                  className={`rounded-lg border px-3.5 py-2.5 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                    selected
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-200'
                      : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-slate-600'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        ) : null}

        {exercise.type === 'arrange_words' && exercise.options ? (
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-2">
              {exercise.options.map((token, idx) => {
                const used = selectedTokens.includes(idx);
                return (
                  <button
                    key={`${token}-${idx}`}
                    type="button"
                    onClick={() => handleSelectTile(idx)}
                    className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                      used
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-200'
                        : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {token}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={handleClearTiles}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Reset
              </button>
            </div>
            <input
              type="text"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="উপরের শব্দগুলোতে ক্লিক করুন অথবা এখানে সম্পূর্ণ বাক্য লিখুন..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
        ) : null}

        {!(
          (exercise.type === 'choose_word' || exercise.type === 'mixed_revision') &&
          exercise.options &&
          exercise.options.length > 0
        ) && exercise.type !== 'arrange_words' ? (
          <div>
            <label htmlFor={`ex-input-${exercise.id}`} className="sr-only">
              Your English answer
            </label>
            <input
              id={`ex-input-${exercise.id}`}
              type="text"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="এখানে ইংরেজি উত্তর লিখুন..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Check Answer</span>
          </button>

          <button
            type="button"
            onClick={() => void onToggleHint(exercise.id)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <HelpCircle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <span>{hintVisible ? 'Hide Hint' : 'Show Hint'}</span>
          </button>

          <button
            type="button"
            onClick={() => void onRevealAnswer(exercise.id)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Show Answer</span>
          </button>
        </div>
      </form>

      {/* Hint shown BEFORE revealing answer */}
      {hintVisible ? (
        <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
          <span className="font-semibold">Hint:</span> {exercise.hintBn}
        </div>
      ) : null}

      {/* Evaluation Feedback */}
      {isSubmitted && feedbackText ? (
        <div
          className={`mt-3 rounded-lg border px-3.5 py-3 text-xs ${
            isCorrect
              ? 'border-emerald-200 bg-emerald-50/80 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200'
              : 'border-red-200 bg-red-50/80 text-red-900 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200'
          }`}
        >
          <p className="font-semibold">
            {isCorrect
              ? lastEval?.usedAlternativeAccepted
                ? 'সঠিক (স্বাভাবিক বিকল্প উত্তর গৃহীত হয়েছে)'
                : 'সঠিক উত্তর!'
              : 'ভুল হয়েছে — সংশোধন দেখুন:'}
          </p>
          <p className="mt-1 leading-relaxed">{feedbackText}</p>
          {lastEval?.grammarTipBn && !isCorrect ? (
            <p className="mt-1 font-medium">টিপস: {lastEval.grammarTipBn}</p>
          ) : null}
          {!isCorrect ? (
            <p className="mt-1.5 font-semibold text-slate-900 dark:text-slate-100">
              Model Answer: {exercise.expectedAnswer}
            </p>
          ) : null}
        </div>
      ) : null}

      {/* Revealed Answer Box */}
      {answerVisible ? (
        <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200">
          <p>
            <span className="font-semibold">Correct Answer:</span> {exercise.expectedAnswer}
          </p>
          {exercise.acceptedAnswers.length > 0 ? (
            <p className="mt-1 text-slate-500 dark:text-slate-400">
              Also accepted: {exercise.acceptedAnswers.slice(0, 2).join(' / ')}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
