import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  HelpCircle,
  Layers,
  ListChecks,
  Send,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { PronunciationButton } from '@/src/components/index.ts';
import { TOTAL_DAILY_COURSE_DAYS, getStageInfo } from '@/src/data/daily-course/index.ts';
import type {
  DailyCourseDayProgress,
  DailyCourseEvaluationResult,
  DailyCourseLesson,
} from '@/src/types/index.ts';
import { InteractiveExerciseCard } from './InteractiveExerciseCard.tsx';

interface DailyLessonWorkspaceProps {
  lesson: DailyCourseLesson;
  dayProgress?: DailyCourseDayProgress;
  isCompletingDay: boolean;
  onSubmitExercise: (
    dayNumber: number,
    exerciseId: string,
    userAnswer: string
  ) => Promise<DailyCourseEvaluationResult | null>;
  onToggleExerciseHint: (dayNumber: number, exerciseId: string) => Promise<void>;
  onRevealExerciseAnswer: (dayNumber: number, exerciseId: string) => Promise<void>;
  onSubmitChallenge: (
    dayNumber: number,
    userAnswer: string
  ) => Promise<DailyCourseEvaluationResult | null>;
  onToggleChallengeHint: (dayNumber: number) => Promise<void>;
  onCompleteDay: (dayNumber: number) => Promise<number | null>;
  onSelectDay: (dayNumber: number) => void;
}

export function DailyLessonWorkspace({
  lesson,
  dayProgress,
  isCompletingDay,
  onSubmitExercise,
  onToggleExerciseHint,
  onRevealExerciseAnswer,
  onSubmitChallenge,
  onToggleChallengeHint,
  onCompleteDay,
  onSelectDay,
}: DailyLessonWorkspaceProps) {
  const [challengeInput, setChallengeInput] = useState(
    dayProgress?.challengeState?.userAnswer ?? ''
  );
  const [challengeEval, setChallengeEval] = useState<DailyCourseEvaluationResult | null>(null);
  const [isSubmittingChallenge, setIsSubmittingChallenge] = useState(false);
  const [expandedBreakdownId, setExpandedBreakdownId] = useState<string | null>(
    lesson.examples[0]?.id ?? null
  );
  const [justUnlockedDay, setJustUnlockedDay] = useState<number | null>(null);
  const hydratedChallengeDayRef = useRef<number | null>(
    dayProgress?.challengeState?.userAnswer !== undefined ? lesson.dayNumber : null
  );

  // Reset transient UI state only when switching days
  useEffect(() => {
    setChallengeInput(dayProgress?.challengeState?.userAnswer ?? '');
    setChallengeEval(null);
    setExpandedBreakdownId(lesson.examples[0]?.id ?? null);
    setJustUnlockedDay(null);
    hydratedChallengeDayRef.current =
      dayProgress?.challengeState?.userAnswer !== undefined ? lesson.dayNumber : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.dayNumber]);

  // Sync challenge input if hydrated from IndexedDB after mount
  useEffect(() => {
    if (
      hydratedChallengeDayRef.current !== lesson.dayNumber &&
      dayProgress?.challengeState?.userAnswer !== undefined
    ) {
      hydratedChallengeDayRef.current = lesson.dayNumber;
      const savedAnswer = dayProgress.challengeState.userAnswer;
      setChallengeInput((prev) => (prev === '' ? savedAnswer : prev));
    }
  }, [lesson.dayNumber, dayProgress?.challengeState?.userAnswer]);

  const stageInfo = getStageInfo(lesson.stageId);
  const exerciseStates = dayProgress?.exerciseStates ?? {};
  const solvedExercisesCount = lesson.exercises.filter(
    (ex) => exerciseStates[ex.id]?.isCorrect
  ).length;
  const challengePassed = Boolean(
    challengeEval?.isCorrect || dayProgress?.challengeState?.isCorrect
  );
  const isDayCompleted = dayProgress?.status === 'completed';

  const canCompleteDay =
    isDayCompleted ||
    challengePassed ||
    solvedExercisesCount === lesson.exercises.length;

  const handleChallengeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingChallenge(true);
    try {
      const res = await onSubmitChallenge(lesson.dayNumber, challengeInput);
      if (res) {
        setChallengeEval(res);
      }
    } finally {
      setIsSubmittingChallenge(false);
    }
  };

  const handleCompleteClick = async () => {
    const nextDay = await onCompleteDay(lesson.dayNumber);
    if (nextDay) {
      setJustUnlockedDay(nextDay);
    }
  };

  const challengeFeedback =
    challengeEval?.feedbackBn ?? dayProgress?.challengeState?.feedbackBn;
  const challengeHintShown = Boolean(dayProgress?.challengeState?.hintShown);

  return (
    <article
      aria-label={`Day ${lesson.dayNumber}: ${lesson.titleEn}`}
      className="space-y-6"
    >
      {/* 1. Day Number, Title & 2. Learning Objective */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              Day {lesson.dayNumber} of {TOTAL_DAILY_COURSE_DAYS}
            </span>
            {stageInfo ? (
              <span className="text-slate-500 dark:text-slate-400">
                {stageInfo.nameEn}
              </span>
            ) : null}
          </div>

          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            ~{lesson.estimatedMinutes} min lesson ·{' '}
            {isDayCompleted ? 'Completed (Review Mode)' : 'Active Lesson'}
          </span>
        </div>

        <h2 className="mt-3 font-display text-xl font-bold text-slate-900 dark:text-slate-100 sm:text-2xl">
          {lesson.titleEn}
        </h2>
        <p className="mt-1 text-sm font-medium text-emerald-800 dark:text-emerald-300">
          {lesson.titleBn}
        </p>

        <div className="mt-4 rounded-lg border border-emerald-200/80 bg-emerald-50/60 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/25">
          <div className="flex items-start gap-2.5">
            <Target
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400"
              aria-hidden="true"
            />
            <div className="space-y-1 text-xs sm:text-sm">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                Learning Objective: {lesson.objectiveEn}
              </p>
              <p className="text-slate-700 dark:text-slate-300">{lesson.objectiveBn}</p>
            </div>
          </div>
        </div>

        {/* 3. Simple Bangla Explanation */}
        <div className="mt-5 space-y-2">
          <h3 className="flex items-center gap-2 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            <BookOpen className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            <span>সহজ বাংলায় ব্যাখ্যা (Simple Explanation)</span>
          </h3>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
            {lesson.explanationBn}
          </p>
          <p className="rounded-lg bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:bg-slate-900/60 dark:text-slate-300">
            Quick Takeaway: {lesson.quickSummaryBn}
          </p>
        </div>
      </section>

      {/* 4. Important English Words with Bangla Meanings */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          Important Words for Today (আজকের জরুরি শব্দ)
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          শব্দগুলোর বাংলা অর্থ পড়ুন এবং Listen বাটনে ক্লিক করে উচ্চারণ শুনুন
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {lesson.words.map((item) => (
            <div
              key={item.word}
              className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                      {item.word}
                    </p>
                    <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      {item.partOfSpeech} · উচ্চারণ: {item.banglaPronunciation}
                    </p>
                  </div>
                  <PronunciationButton word={item.word} compact />
                </div>
                <p className="mt-1.5 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                  {item.banglaMeaning}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {item.explanationBn}
                </p>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  ব্যবহার: {item.usageContextBn}
                </p>
              </div>
              <div className="mt-3 space-y-2 border-t border-slate-200/80 pt-2.5 text-xs dark:border-slate-800">
                {item.examples.map((ex, exIdx) => (
                  <div key={exIdx}>
                    <p className="font-medium text-slate-800 dark:text-slate-200">
                      {ex.en}
                    </p>
                    <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                      {ex.bn}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Sentence Structure / Formula */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        <h3 className="flex items-center gap-2 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          <Layers className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
          <span>Sentence Structure / Formula (বাক্য গঠনের সূত্র)</span>
        </h3>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {lesson.formulas.map((f, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20"
            >
              <p className="font-mono text-sm font-bold text-emerald-900 dark:text-emerald-200">
                {f.formula}
              </p>
              <p className="mt-1 text-xs font-semibold text-slate-800 dark:text-slate-200">
                অর্থ: {f.meaningBn}
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                {f.usageNoteBn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Easy English Examples + 7. Word-by-Word Explanation */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          Examples & Word-by-Word Breakdown (উদাহরণ ও প্রতিটি শব্দের ব্যাখ্যা)
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          কেন প্রতিটি শব্দ বাক্যে বসেছে তা নিচে ক্লিক করে বিস্তারিত দেখুন
        </p>

        <div className="mt-4 space-y-3">
          {lesson.examples.map((ex) => {
            const isOpen = expandedBreakdownId === ex.id;
            return (
              <div
                key={ex.id}
                className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/50"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                      {ex.english}
                    </p>
                    <p className="mt-1 text-sm text-emerald-800 dark:text-emerald-300">
                      {ex.bangla}
                    </p>
                    {ex.noteBn ? (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        নোট: {ex.noteBn}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-2">
                    <PronunciationButton word={ex.english} compact />
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedBreakdownId(isOpen ? null : ex.id)
                      }
                      aria-expanded={isOpen}
                      className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <span>Word Breakdown</span>
                      {isOpen ? (
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {isOpen ? (
                  <div className="mt-3 grid gap-2 border-t border-slate-200 pt-3 dark:border-slate-800 sm:grid-cols-2">
                    {ex.wordBreakdown.map((wb, wbIdx) => (
                      <div
                        key={`${wb.token}-${wbIdx}`}
                        className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-[#111821]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-900 dark:text-slate-100">
                            {wb.token}
                          </span>
                          <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                            {wb.roleEn}
                          </span>
                        </div>
                        <p className="mt-1 text-slate-600 dark:text-slate-300">
                          {wb.explanationBn}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      {/* 7B. Practical Usage Situations */}
      {lesson.usageSituations.length > 0 ? (
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
          <h3 className="flex items-center gap-2 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            <Compass className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            <span>Practical Usage Situations (বাস্তব জীবনের প্রয়োগ)</span>
          </h3>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {lesson.usageSituations.map((item, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-xs dark:border-slate-800 dark:bg-slate-900/50"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      {item.situationEn}
                    </p>
                    <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                      {item.situationBn}
                    </p>
                  </div>
                  <PronunciationButton word={item.sampleEn} compact />
                </div>
                <p className="mt-2.5 font-display text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                  “{item.sampleEn}”
                </p>
                <p className="mt-0.5 text-slate-600 dark:text-slate-400">
                  {item.sampleBn}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* 8. Common Mistakes */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        <h3 className="flex items-center gap-2 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          <span>Common Mistakes to Avoid (সাধারণ ভুল ও শুদ্ধ রূপ)</span>
        </h3>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {lesson.commonMistakes.map((mistake, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-xs dark:border-slate-800 dark:bg-slate-900/50"
            >
              <p className="font-medium text-red-700 line-through dark:text-red-400">
                Wrong: {mistake.wrongSentence}
              </p>
              <p className="mt-1 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                Correct: {mistake.correctSentence}
              </p>
              <p className="mt-1.5 leading-relaxed text-slate-600 dark:text-slate-300">
                {mistake.explanationBn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 9. Interactive Practice Exercises */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Interactive Practice Exercises ({solvedExercisesCount}/{lesson.exercises.length} Solved)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              প্রতিটি অনুশীলনীর উত্তর দেওয়ার সাথে সাথে তা আপনার ডিভাইসে সংরক্ষিত হয়
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {lesson.exercises.map((exercise, idx) => (
            <InteractiveExerciseCard
              key={exercise.id}
              index={idx}
              exercise={exercise}
              savedState={exerciseStates[exercise.id]}
              onSubmit={(exId, ans) => onSubmitExercise(lesson.dayNumber, exId, ans)}
              onToggleHint={(exId) => onToggleExerciseHint(lesson.dayNumber, exId)}
              onRevealAnswer={(exId) => onRevealAnswerOrHelper(onRevealExerciseAnswer, lesson.dayNumber, exId)}
            />
          ))}
        </div>
      </section>

      {/* 9B. Short Revision Checkpoints */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        <h3 className="flex items-center gap-2 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          <ListChecks className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
          <span>Short Revision (এক নজরে আজকের সারসংক্ষেপ)</span>
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
          {lesson.shortRevision.summaryBn}
        </p>
        <ul className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
          {lesson.shortRevision.checkpointsBn.map((point, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <CheckCircle2
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 10. Final Daily Challenge & Day Completion */}
      <section className="rounded-xl border-2 border-emerald-600/40 bg-white p-6 dark:border-emerald-500/40 dark:bg-[#111821]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
            <Trophy className="h-4 w-4" aria-hidden="true" />
            <span>Final Daily Challenge — Day {lesson.dayNumber}</span>
          </div>
          {challengePassed ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Challenge Passed
            </span>
          ) : null}
        </div>

        <h3 className="mt-2 font-display text-lg font-bold text-slate-900 dark:text-slate-100">
          {lesson.dailyChallenge.titleEn}
        </h3>
        <p className="mt-0.5 text-sm font-medium text-emerald-800 dark:text-emerald-300">
          {lesson.dailyChallenge.titleBn}
        </p>

        <p className="mt-3 text-sm text-slate-700 dark:text-slate-200">
          {lesson.dailyChallenge.promptEn}
        </p>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
          {lesson.dailyChallenge.promptBn}
        </p>

        <form onSubmit={handleChallengeSubmit} className="mt-4 space-y-3">
          <textarea
            rows={2}
            value={challengeInput}
            onChange={(e) => setChallengeInput(e.target.value)}
            placeholder="আজকের চ্যালেঞ্জের উত্তর ইংরেজিতে লিখুন..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={isSubmittingChallenge}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Submit Challenge</span>
            </button>

            <button
              type="button"
              onClick={() => void onToggleChallengeHint(lesson.dayNumber)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <HelpCircle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              <span>{challengeHintShown ? 'Hide Hint' : 'Show Hint'}</span>
            </button>
          </div>
        </form>

        {challengeHintShown ? (
          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
            <span className="font-semibold">Hint:</span> {lesson.dailyChallenge.hintBn}
          </div>
        ) : null}

        {challengeFeedback ? (
          <div
            className={`mt-3 rounded-lg border px-3.5 py-3 text-xs ${
              challengePassed
                ? 'border-emerald-200 bg-emerald-50/80 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200'
                : 'border-red-200 bg-red-50/80 text-red-900 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200'
            }`}
          >
            <p className="leading-relaxed">{challengeFeedback}</p>
            {!challengePassed ? (
              <p className="mt-1 font-semibold">
                Example answer: {lesson.dailyChallenge.expectedAnswer}
              </p>
            ) : null}
          </div>
        ) : null}

        {/* Complete Day & Unlock Next Day Footer */}
        <div className="mt-6 flex flex-col gap-3 border-t border-slate-200 pt-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-slate-600 dark:text-slate-300">
            {isDayCompleted ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Day {lesson.dayNumber} সম্পন্ন হয়েছে! আপনি যেকোনো সময় এটি পুনরায় রিভিউ করতে পারবেন।
              </span>
            ) : canCompleteDay ? (
              <span>
                চমৎকার কাজ! এখন Day {lesson.dayNumber} সম্পন্ন করে{' '}
                {lesson.dayNumber < TOTAL_DAILY_COURSE_DAYS
                  ? `Day ${lesson.dayNumber + 1} আনলক করুন।`
                  : 'পুরো কোর্স সম্পন্ন করুন।'}
              </span>
            ) : (
              <span>
                পরবর্তী দিন আনলক করতে Final Daily Challenge সম্পন্ন করুন অথবা আজকের সব অনুশীলনী সমাধান করুন।
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isDayCompleted ? (
              <button
                type="button"
                disabled={!canCompleteDay || isCompletingDay}
                onClick={() => void handleCompleteClick()}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isCompletingDay
                    ? 'Saving...'
                    : lesson.dayNumber < TOTAL_DAILY_COURSE_DAYS
                      ? `Complete Day ${lesson.dayNumber} & Unlock Day ${lesson.dayNumber + 1}`
                      : `Complete Final Day ${TOTAL_DAILY_COURSE_DAYS}`}
                </span>
              </button>
            ) : lesson.dayNumber < TOTAL_DAILY_COURSE_DAYS ? (
              <button
                type="button"
                onClick={() => onSelectDay(lesson.dayNumber + 1)}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                <span>Go to Day {lesson.dayNumber + 1}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>

        {justUnlockedDay ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
            <span>Day {justUnlockedDay} এখন আনলক হয়েছে!</span>
            <button
              type="button"
              onClick={() => onSelectDay(justUnlockedDay)}
              className="inline-flex items-center gap-1 rounded-md bg-emerald-700 px-3 py-1.5 text-white hover:bg-emerald-800"
            >
              <span>Start Day {justUnlockedDay}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}

        {isDayCompleted && lesson.dayNumber === TOTAL_DAILY_COURSE_DAYS ? (
          <div className="mt-3 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
            অভিনন্দন! আপনি ৯০ দিনের সম্পূর্ণ Daily English Course (Stage 1 থেকে Stage 6) সফলভাবে সম্পন্ন করেছেন। যেকোনো দিন পুনরায় অনুশীলন বা রিভিউ করতে পারবেন।
          </div>
        ) : null}
      </section>
    </article>
  );
}

function onRevealAnswerOrHelper(
  fn: (dayNumber: number, exerciseId: string) => Promise<void>,
  dayNumber: number,
  exerciseId: string
): Promise<void> {
  return fn(dayNumber, exerciseId);
}
