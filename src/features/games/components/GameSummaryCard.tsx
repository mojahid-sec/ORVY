import { Award, CheckCircle2, Mic, RotateCcw, ArrowLeft } from 'lucide-react';
import type {
  GameDefinition,
  GameDifficultyLevel,
  GameMistakeSummary,
  GameUiLanguage,
} from '@/src/types/index.ts';
import type { RecordedRoundOutcome } from '../hooks/useGamesWorkspace.ts';

interface GameSummaryCardProps {
  game: GameDefinition;
  effectiveDifficulty: GameDifficultyLevel;
  recommendedNextDifficulty: GameDifficultyLevel;
  outcomes: Record<string, RecordedRoundOutcome>;
  recentMistakes: GameMistakeSummary[];
  uiLanguage: GameUiLanguage;
  onPlayAgain: () => void;
  onBackToHub: () => void;
}

const LEVEL_NAMES: Record<GameDifficultyLevel, { en: string; bn: string }> = {
  beginner: { en: 'Beginner', bn: 'প্রাথমিক (Beginner)' },
  elementary: { en: 'Elementary', bn: 'সহজ মাধ্যমিক (Elementary)' },
  intermediate: { en: 'Intermediate', bn: 'মধ্যম (Intermediate)' },
  advanced: { en: 'Advanced', bn: 'উন্নত (Advanced)' },
};

export function GameSummaryCard({
  game,
  effectiveDifficulty,
  recommendedNextDifficulty,
  outcomes,
  recentMistakes,
  uiLanguage,
  onPlayAgain,
  onBackToHub,
}: GameSummaryCardProps) {
  const isBn = uiLanguage === 'bn';
  const rows = Object.values(outcomes);
  const totalAttempts = rows.length;
  const passedCount = rows.filter((r) => r.isPassed).length;
  const speakingCount = rows.filter((r) => r.usedMic).length;
  const recognizedCount = rows.filter((r) => r.recognizedSpeech).length;
  const wordsUsed = rows.reduce((sum, r) => sum + r.wordCount, 0);
  const accuracy =
    totalAttempts > 0 ? Math.round((passedCount / totalAttempts) * 100) : 0;

  const gameMistakes = recentMistakes.filter((m) => m.gameId === game.id);

  return (
    <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            <Award className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {isBn ? 'অনুশীলন সেশন সম্পন্ন হয়েছে!' : 'Speaking Session Complete!'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isBn ? game.titleBn : game.titleEn} •{' '}
              {isBn
                ? LEVEL_NAMES[effectiveDifficulty].bn
                : LEVEL_NAMES[effectiveDifficulty].en}
            </p>
          </div>
        </div>

        <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-bold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
          {accuracy}% {isBn ? 'সাফল্য' : 'Accuracy'}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#0D131A]">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Mic className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            <span>{isBn ? 'মাইক্রোফোন চেষ্টা' : 'Mic Speaking Attempts'}</span>
          </div>
          <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
            {speakingCount}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#0D131A]">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            <span>{isBn ? 'শনাক্তকৃত উত্তর' : 'Recognized Responses'}</span>
          </div>
          <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
            {recognizedCount} / {totalAttempts}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#0D131A]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {isBn ? 'ব্যবহৃত মোট শব্দ' : 'Words Spoken / Written'}
          </p>
          <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
            {wordsUsed}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#0D131A]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {isBn ? 'পরবর্তী প্রস্তাবিত স্তর' : 'Next Recommended Level'}
          </p>
          <p className="mt-1 text-base font-bold text-emerald-700 dark:text-emerald-300">
            {isBn
              ? LEVEL_NAMES[recommendedNextDifficulty].bn
              : LEVEL_NAMES[recommendedNextDifficulty].en}
          </p>
        </div>
      </div>

      {gameMistakes.length > 0 ? (
        <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-800/60 dark:bg-amber-950/30">
          <h3 className="text-sm font-bold text-amber-900 dark:text-amber-200">
            {isBn ? 'পুনরায় অনুশীলনের জন্য চিহ্নিত বিষয়' : 'Points to Practice Again'}
          </h3>
          <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-200">
            {gameMistakes.slice(0, 3).map((m) => (
              <li
                key={m.id}
                className="rounded-lg border border-amber-200 bg-white p-2.5 dark:border-amber-800/50 dark:bg-[#0D131A]"
              >
                <p className="font-semibold">{m.prompt}</p>
                <p className="mt-0.5 text-emerald-700 dark:text-emerald-300">
                  {isBn ? 'নমুনা: ' : 'Model: '}
                  {m.expectedAnswer}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onBackToHub}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{isBn ? 'সব গেম দেখুন' : 'All 20 Games'}</span>
        </button>

        <button
          type="button"
          onClick={onPlayAgain}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>{isBn ? 'আবার খেলুন' : 'Play Again'}</span>
        </button>
      </div>
    </section>
  );
}
