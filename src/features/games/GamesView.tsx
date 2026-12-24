import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Gamepad2,
  MessageSquare,
  Mic,
  Play,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type {
  GameCategoryId,
  GameDefinition,
  GameDifficultyFilter,
  GameDifficultyLevel,
  GameUiLanguage,
} from '@/src/types/index.ts';
import { GameSessionRunner } from './components/GameSessionRunner.tsx';
import { GameSummaryCard } from './components/GameSummaryCard.tsx';
import { GAME_DEFINITIONS } from './data/gameCatalog.ts';
import { useGamesWorkspace, type GameTimerOption } from './hooks/useGamesWorkspace.ts';

const CATEGORY_TABS: ReadonlyArray<{
  id: 'all' | GameCategoryId;
  en: string;
  bn: string;
  count: number;
}> = [
  { id: 'all', en: 'All Games', bn: 'সব গেম', count: 20 },
  {
    id: 'speaking_conversation',
    en: 'Speaking & Conversation',
    bn: 'কথোপকথন ও স্পিকিং',
    count: 10,
  },
  {
    id: 'sentence_communication',
    en: 'Sentence & Communication',
    bn: 'বাক্য ও যোগাযোগ',
    count: 5,
  },
  {
    id: 'classic_recall',
    en: 'Classic Recall Games',
    bn: 'শব্দ ও স্মৃতি গেম',
    count: 5,
  },
];

const DIFFICULTY_OPTIONS: ReadonlyArray<{
  id: GameDifficultyFilter;
  en: string;
  bn: string;
}> = [
  { id: 'auto', en: 'Auto Adaptive', bn: 'স্বয়ংক্রিয় (Auto)' },
  { id: 'beginner', en: 'Beginner', bn: 'প্রাথমিক' },
  { id: 'elementary', en: 'Elementary', bn: 'সহজ মাধ্যমিক' },
  { id: 'intermediate', en: 'Intermediate', bn: 'মধ্যম' },
  { id: 'advanced', en: 'Advanced', bn: 'উন্নত' },
];

const TIMER_OPTIONS: ReadonlyArray<{
  minutes: GameTimerOption;
  en: string;
  bn: string;
}> = [
  { minutes: 0, en: 'Untimed (Calm)', bn: 'সময়সীমাহীন (শান্ত)' },
  { minutes: 2, en: '2 min Fast', bn: '২ মিনিট' },
  { minutes: 3, en: '3 min Challenge', bn: '৩ মিনিট' },
  { minutes: 5, en: '5 min Practice', bn: '৫ মিনিট' },
];

const LEVEL_LABEL: Record<GameDifficultyLevel, { en: string; bn: string }> = {
  beginner: { en: 'Beginner', bn: 'প্রাথমিক' },
  elementary: { en: 'Elementary', bn: 'সহজ মাধ্যমিক' },
  intermediate: { en: 'Intermediate', bn: 'মধ্যম' },
  advanced: { en: 'Advanced', bn: 'উন্নত' },
};

function renderGameCard(
  game: GameDefinition,
  uiLanguage: GameUiLanguage,
  isStarting: boolean,
  stats:
    | {
        attemptsCount: number;
        completedSessionsCount: number;
        accuracyPercent: number | null;
        recommendedDifficulty: GameDifficultyLevel;
      }
    | undefined,
  onLaunch: () => void
) {
  const isBn = uiLanguage === 'bn';
  const isSpeechFirst =
    game.category === 'speaking_conversation' ||
    game.category === 'sentence_communication' ||
    game.interactionType === 'speech_open' ||
    game.interactionType === 'speech_puzzle';

  return (
    <article
      key={game.id}
      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-emerald-400 dark:border-slate-800 dark:bg-[#111821] dark:hover:border-emerald-600"
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            {isSpeechFirst ? (
              <Mic className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Gamepad2 className="h-4 w-4" aria-hidden="true" />
            )}
          </div>

          <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {isBn ? game.focusBn : game.focusEn}
          </span>
        </div>

        <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
          {isBn ? game.titleBn : game.titleEn}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {isBn ? game.shortDescBn : game.shortDescEn}
        </p>
      </div>

      <div className="mt-4 space-y-3 border-t border-slate-100 pt-3 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span>
            {stats && stats.attemptsCount > 0
              ? isBn
                ? `চেষ্টা: ${stats.attemptsCount} • নির্ভুলতা: ${stats.accuracyPercent ?? 0}%`
                : `Attempts: ${stats.attemptsCount} • Accuracy: ${stats.accuracyPercent ?? 0}%`
              : isBn
                ? 'এখনও খেলা হয়নি'
                : 'Ready to practice'}
          </span>
          {stats ? (
            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
              {isBn
                ? LEVEL_LABEL[stats.recommendedDifficulty].bn
                : LEVEL_LABEL[stats.recommendedDifficulty].en}
            </span>
          ) : null}
        </div>

        <button
          type="button"
          disabled={isStarting}
          onClick={onLaunch}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isBn ? 'অনুশীলন শুরু করুন' : 'Start Practice'}</span>
        </button>
      </div>
    </article>
  );
}

export function GamesView() {
  const {
    uiLanguage,
    setUiLanguage,
    categoryFilter,
    setCategoryFilter,
    difficultyFilter,
    setDifficultyFilter,
    timedMinutes,
    setTimedMinutes,
    snapshot,
    phase,
    activeGame,
    effectiveDifficulty,
    prompts,
    currentRoundIndex,
    currentDialogueTurnIndex,
    currentPrompt,
    activePromptForRound,
    draftText,
    handleDraftChange,
    showHint,
    setShowHint,
    currentEvaluation,
    roundOutcomes,
    countdownSeconds,
    isStartingSession,
    isSubmitting,
    sessionError,
    speech,
    startGame,
    handleStartMicrophone,
    handleStopMicrophone,
    submitCurrentResponse,
    confirmSelfReview,
    retryCurrentRound,
    advanceRound,
    exitToHub,
  } = useGamesWorkspace();

  const isBn = uiLanguage === 'bn';

  if (phase === 'session' && activeGame && activePromptForRound && currentPrompt) {
    return (
      <div className="space-y-6">
        <GameSessionRunner
          game={activeGame}
          prompt={activePromptForRound}
          rawPrompt={currentPrompt}
          roundIndex={currentRoundIndex}
          totalRounds={prompts.length}
          dialogueTurnIndex={currentDialogueTurnIndex}
          effectiveDifficulty={effectiveDifficulty}
          uiLanguage={uiLanguage}
          countdownSeconds={countdownSeconds}
          draftText={draftText}
          onDraftChange={handleDraftChange}
          showHint={showHint}
          onToggleHint={() => setShowHint((prev) => !prev)}
          evaluation={currentEvaluation}
          isSubmitting={isSubmitting}
          speech={speech}
          onStartMic={handleStartMicrophone}
          onStopMic={handleStopMicrophone}
          onSubmitResponse={submitCurrentResponse}
          onConfirmSelfReview={confirmSelfReview}
          onRetryRound={retryCurrentRound}
          onAdvanceRound={advanceRound}
          onExit={exitToHub}
        />
      </div>
    );
  }

  if (phase === 'summary' && activeGame) {
    const recDiff =
      snapshot?.perGame[activeGame.id]?.recommendedDifficulty ?? effectiveDifficulty;
    return (
      <div className="space-y-6">
        <GameSummaryCard
          game={activeGame}
          effectiveDifficulty={effectiveDifficulty}
          recommendedNextDifficulty={recDiff}
          outcomes={roundOutcomes}
          recentMistakes={snapshot?.mistakes ?? []}
          uiLanguage={uiLanguage}
          onPlayAgain={() => void startGame(activeGame.id)}
          onBackToHub={exitToHub}
        />
      </div>
    );
  }

  const metrics = snapshot?.metrics;
  const filteredGames = GAME_DEFINITIONS.filter(
    (g) => categoryFilter === 'all' || g.category === categoryFilter
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-200">
              <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isBn
                  ? '২০টি স্পিকিং ও যোগাযোগভিত্তিক গেম'
                  : '20 Speaking-First Practice Games'}
              </span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
              {isBn
                ? 'আত্মবিশ্বাসের সাথে ইংরেজি বলার গেম সেন্টার'
                : 'Speak English Confidently — Interactive Games'}
            </h1>
            <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              {isBn
                ? 'দৈনন্দিন কথোপকথন, রোলপ্লে, বাংলা থেকে ইংরেজি বলা, ইন্টারভিউ ও টেকনিক্যাল ইংরেজি সরাসরি মুখে বলে অনুশীলন করুন।'
                : 'Practice everyday speaking, real-life roleplays, interviews, explanations, and classic vocabulary games using your microphone or typed responses.'}
            </p>
          </div>

          {/* Bilingual Toggle */}
          <div
            role="group"
            aria-label="Language toggle"
            className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-900"
          >
            <button
              type="button"
              onClick={() => setUiLanguage('bn')}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                isBn
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              বাংলা
            </button>
            <button
              type="button"
              onClick={() => setUiLanguage('en')}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                !isBn
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              English
            </button>
          </div>
        </div>

        {/* Metrics Summary Row */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-[#0D131A]">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Mic className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span>{isBn ? 'মোট স্পিকিং চেষ্টা' : 'Speaking Attempts'}</span>
            </div>
            <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
              {metrics?.totalSpeakingAttempts ?? 0}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-[#0D131A]">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <MessageSquare className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span>{isBn ? 'শনাক্তকৃত উত্তর' : 'Recognized Responses'}</span>
            </div>
            <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
              {metrics?.totalRecognizedResponses ?? 0}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-[#0D131A]">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span>{isBn ? 'ব্যবহৃত শব্দ' : 'Words Practiced'}</span>
            </div>
            <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
              {metrics?.totalVocabularyUsedCount ?? 0}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-[#0D131A]">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span>{isBn ? 'গেম নির্ভুলতা' : 'Accuracy & Level'}</span>
            </div>
            <p className="mt-1 text-base font-bold text-slate-900 dark:text-white">
              {metrics?.overallAccuracyPercent !== null &&
              metrics?.overallAccuracyPercent !== undefined
                ? `${metrics.overallAccuracyPercent}%`
                : '—'}{' '}
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                (
                {isBn
                  ? LEVEL_LABEL[metrics?.recommendedDifficulty ?? 'beginner'].bn
                  : LEVEL_LABEL[metrics?.recommendedDifficulty ?? 'beginner'].en}
                )
              </span>
            </p>
          </div>
        </div>

        {/* Honest Browser Speech Capability Banner */}
        {!speech.isSupported ? (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {isBn
                ? 'এই ব্রাউজারে মাইক্রোফোন ভয়েস-টু-টেক্সট সমর্থিত নয়। তবে আপনি প্রতিটি গেমে ইংরেজি শুনে মুখে বলে এবং নিচে লিখে সম্পূর্ণ অনুশীলন করতে পারবেন।'
                : 'Browser SpeechRecognition is unavailable in this browser. You can still listen to model audio, speak aloud, and verify typed responses in every game.'}
            </span>
          </div>
        ) : (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#0D131A] dark:text-slate-300">
            <Volume2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>
              {isBn
                ? 'স্বচ্ছ তথ্য: মাইক্রোফোন আপনার বলা শব্দগুলো টেক্সট আকারে শনাক্ত করে এবং বাক্য ও ধারণা যাচাই করে (এটি কোনো অডিও সংরক্ষণ করে না এবং কণ্ঠস্বরের উচ্চারণ নম্বর দেয় না)।'
                : 'Speech notice: Browser speech-to-text checks your recognized words and sentence structure (it never stores audio recordings and does not score accent acoustics).'}
            </span>
          </div>
        )}

        {sessionError ? (
          <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
            {sessionError}
          </div>
        ) : null}
      </section>

      {/* Filters Bar */}
      <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#111821]">
        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2">
          {CATEGORY_TABS.map((tab) => {
            const active = categoryFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? 'border-emerald-700 bg-emerald-700 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {isBn ? tab.bn : tab.en} ({tab.count})
              </button>
            );
          })}
        </div>

        {/* Difficulty & Timer Selectors */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {isBn ? 'স্তর:' : 'Difficulty:'}
            </span>
            {DIFFICULTY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDifficultyFilter(opt.id)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  difficultyFilter === opt.id
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-200'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0D131A] dark:text-slate-300'
                }`}
              >
                {isBn ? opt.bn : opt.en}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {isBn ? 'সময়:' : 'Mode:'}
            </span>
            {TIMER_OPTIONS.map((t) => (
              <button
                key={t.minutes}
                type="button"
                onClick={() => setTimedMinutes(t.minutes)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  timedMinutes === t.minutes
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-200'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0D131A] dark:text-slate-300'
                }`}
              >
                {isBn ? t.bn : t.en}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Games Grid */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredGames.map((game) =>
          renderGameCard(
            game,
            uiLanguage,
            isStartingSession,
            snapshot?.perGame[game.id],
            () => void startGame(game.id)
          )
        )}
      </section>

      {/* Repeated Mistakes Practice Queue */}
      {snapshot && snapshot.mistakes.length > 0 ? (
        <section className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/50 p-5 dark:border-amber-800/50 dark:bg-amber-950/20">
          <h2 className="text-sm font-bold text-amber-900 dark:text-amber-200">
            {isBn
              ? `বারবার হওয়া ভুল (${snapshot.mistakes.length}) — পুনরায় বলার সুযোগ`
              : `Repeated Mistakes to Review (${snapshot.mistakes.length})`}
          </h2>
          <div className="grid gap-2.5 md:grid-cols-2">
            {snapshot.mistakes.slice(0, 4).map((m) => (
              <div
                key={m.id}
                className="rounded-lg border border-amber-200 bg-white p-3 text-xs dark:border-amber-800/40 dark:bg-[#111821]"
              >
                <p className="font-semibold text-slate-900 dark:text-white">{m.prompt}</p>
                <p className="mt-1 text-emerald-700 dark:text-emerald-300">
                  {isBn ? 'নমুনা উত্তর: ' : 'Model: '}
                  {m.expectedAnswer}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
