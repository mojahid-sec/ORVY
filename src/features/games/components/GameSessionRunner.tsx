import type { FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  HelpCircle,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { PronunciationButton } from '@/src/components/index.ts';
import type {
  GameDefinition,
  GameDifficultyLevel,
  GameEvaluationResult,
  GameInputOrigin,
  GameRoundPrompt,
  GameUiLanguage,
} from '@/src/types/index.ts';
import type { SpeechRecognitionResultSnapshot } from '../services/speechRecognition.service.ts';
import { SentencePuzzleBoard } from './SentencePuzzleBoard.tsx';
import { WordMatchBoard } from './WordMatchBoard.tsx';

interface GameSessionRunnerProps {
  game: GameDefinition;
  prompt: GameRoundPrompt;
  rawPrompt: GameRoundPrompt;
  roundIndex: number;
  totalRounds: number;
  dialogueTurnIndex: number;
  effectiveDifficulty: GameDifficultyLevel;
  uiLanguage: GameUiLanguage;
  countdownSeconds: number | null;
  draftText: string;
  onDraftChange: (text: string) => void;
  showHint: boolean;
  onToggleHint: () => void;
  evaluation: GameEvaluationResult | null;
  isSubmitting: boolean;
  speech: SpeechRecognitionResultSnapshot & {
    startListening: () => Promise<void>;
    stopListening: () => void;
    resetTranscript: () => void;
  };
  onStartMic: () => Promise<void>;
  onStopMic: () => void;
  onSubmitResponse: (explicitText?: string, overrideOrigin?: GameInputOrigin) => Promise<void>;
  onConfirmSelfReview: (passed: boolean) => Promise<void>;
  onRetryRound: () => void;
  onAdvanceRound: () => void;
  onExit: () => void;
}

const DIFFICULTY_BADGE: Record<
  GameDifficultyLevel,
  { en: string; bn: string }
> = {
  beginner: { en: 'Beginner', bn: 'প্রাথমিক (Beginner)' },
  elementary: { en: 'Elementary', bn: 'সহজ মাধ্যমিক (Elementary)' },
  intermediate: { en: 'Intermediate', bn: 'মধ্যম (Intermediate)' },
  advanced: { en: 'Advanced', bn: 'উন্নত (Advanced)' },
};

function formatSecondsClock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function GameSessionRunner({
  game,
  prompt,
  rawPrompt,
  roundIndex,
  totalRounds,
  dialogueTurnIndex,
  effectiveDifficulty,
  uiLanguage,
  countdownSeconds,
  draftText,
  onDraftChange,
  showHint,
  onToggleHint,
  evaluation,
  isSubmitting,
  speech,
  onStartMic,
  onStopMic,
  onSubmitResponse,
  onConfirmSelfReview,
  onRetryRound,
  onAdvanceRound,
  onExit,
}: GameSessionRunnerProps) {
  const isBn = uiLanguage === 'bn';
  const totalDialogueTurns = rawPrompt.dialogueTurns?.length ?? 0;
  const isListening = speech.lifecycleState === 'listening';
  const isRequestingMic = speech.lifecycleState === 'requesting_permission';

  const isInteractiveBoard = game.interactionType === 'word_match';
  const isPuzzle = game.interactionType === 'speech_puzzle';
  const isChoiceQuiz =
    game.interactionType === 'missing_word' || game.interactionType === 'meaning_quiz';

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void onSubmitResponse();
  };

  const hasMoreDialogueTurns =
    totalDialogueTurns > 0 && dialogueTurnIndex + 1 < totalDialogueTurns;

  const isLastStepOverall =
    roundIndex + 1 >= totalRounds && !hasMoreDialogueTurns;

  return (
    <section className="space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isBn ? 'গেম তালিকায় ফিরুন' : 'Back to Games'}</span>
          </button>

          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {isBn ? game.titleBn : game.titleEn}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isBn ? DIFFICULTY_BADGE[effectiveDifficulty].bn : DIFFICULTY_BADGE[effectiveDifficulty].en}
              {' • '}
              {isBn ? prompt.sourceLabelBn : prompt.sourceLabelEn}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {countdownSeconds !== null ? (
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                countdownSeconds <= 20
                  ? 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200'
                  : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200'
              }`}
            >
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{formatSecondsClock(countdownSeconds)}</span>
            </span>
          ) : null}

          <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
            {isBn
              ? `ধাপ ${roundIndex + 1} / ${totalRounds}`
              : `Round ${roundIndex + 1} / ${totalRounds}`}
            {totalDialogueTurns > 1
              ? isBn
                ? ` • পালা ${dialogueTurnIndex + 1}/${totalDialogueTurns}`
                : ` • Turn ${dialogueTurnIndex + 1}/${totalDialogueTurns}`
              : ''}
          </span>
        </div>
      </div>

      {/* Main Round Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111821]">
        {/* Step 1: Situation, Prompt & Listen */}
        <div className="space-y-3 border-b border-slate-100 pb-5 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-200">
              {prompt.sourceKind === 'starter'
                ? isBn
                  ? 'নির্দেশিত অনুশীলন'
                  : 'Starter Guided Practice'
                : isBn
                  ? 'আপনার শেখা পাঠ থেকে'
                  : 'From Your Learning'}
            </span>

            {prompt.listenExampleEn ? (
              <PronunciationButton
                word={prompt.listenExampleEn}
                label={isBn ? 'শুনুন (Listen)' : 'Listen'}
                stopLabel={isBn ? 'থামান' : 'Stop'}
                sourceId={`game_listen_${prompt.id}_${dialogueTurnIndex}`}
              />
            ) : null}
          </div>

          <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
            {isBn ? prompt.instructionBn : prompt.instructionEn}
          </p>

          {prompt.situationEn || prompt.situationBn ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-[#0D131A] dark:text-slate-300">
              <span className="font-semibold">
                {isBn ? 'পরিস্থিতি: ' : 'Situation: '}
              </span>
              {isBn ? prompt.situationBn ?? prompt.situationEn : prompt.situationEn ?? prompt.situationBn}
            </div>
          ) : null}

          {prompt.baseSentenceEn ? (
            <div className="rounded-lg border border-sky-200 bg-sky-50/70 px-4 py-3 dark:border-sky-800/60 dark:bg-sky-950/30">
              <p className="text-xs font-semibold uppercase tracking-wide text-sky-700 dark:text-sky-300">
                {isBn ? 'মূল ছোট বাক্য (সম্প্রসারণ করুন)' : 'Base Sentence to Expand'}
              </p>
              <p className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                {prompt.baseSentenceEn}
              </p>
            </div>
          ) : null}

          {prompt.answerContextEn ? (
            <div className="rounded-lg border border-sky-200 bg-sky-50/70 px-4 py-3 dark:border-sky-800/60 dark:bg-sky-950/30">
              <p className="text-xs font-semibold uppercase tracking-wide text-sky-700 dark:text-sky-300">
                {isBn ? 'দেওয়া উত্তর (এটির জন্য প্রশ্ন বলুন)' : 'Given Answer (Ask the matching question)'}
              </p>
              <p className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                "{prompt.answerContextEn}"
              </p>
            </div>
          ) : null}

          {prompt.promptEn ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-700 dark:bg-[#0D131A]">
              <p className="text-lg font-bold leading-relaxed text-slate-900 dark:text-white">
                {prompt.promptEn}
              </p>
              {prompt.promptBn ? (
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                  {prompt.promptBn}
                </p>
              ) : null}
            </div>
          ) : prompt.promptBn ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-700 dark:bg-[#0D131A]">
              <p className="text-base font-bold leading-relaxed text-slate-900 dark:text-white">
                {prompt.promptBn}
              </p>
            </div>
          ) : null}

          {/* Target words / Forbidden words chips */}
          {prompt.targetWords && prompt.targetWords.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {isBn ? 'ব্যবহারযোগ্য শব্দ:' : 'Target Words:'}
              </span>
              {prompt.targetWords.map((w) => (
                <span
                  key={w}
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
                >
                  {w}
                </span>
              ))}
            </div>
          ) : null}

          {prompt.forbiddenWords && prompt.forbiddenWords.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                {isBn ? 'যে শব্দ সরাসরি বলা যাবে না:' : 'Do NOT say directly:'}
              </span>
              {prompt.forbiddenWords.map((w) => (
                <span
                  key={w}
                  className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
                >
                  {w}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        {/* Step 2: Optional Hint & Useful Phrases */}
        {(prompt.hintBn || prompt.hintEn || (prompt.usefulPhrases && prompt.usefulPhrases.length > 0)) ? (
          <div className="mt-4">
            <button
              type="button"
              onClick={onToggleHint}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
            >
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {showHint
                  ? isBn
                    ? 'সহায়ক ইঙ্গিত লুকান'
                    : 'Hide Useful Phrases & Hint'
                  : isBn
                    ? 'ভাবনা ও সহায়ক বাক্যাংশ দেখুন'
                    : 'Need a Hint or Useful Phrases?'}
              </span>
            </button>

            {showHint ? (
              <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-sm dark:border-amber-800/60 dark:bg-amber-950/30">
                {prompt.hintBn || prompt.hintEn ? (
                  <p className="text-slate-800 dark:text-slate-200">
                    {isBn ? prompt.hintBn ?? prompt.hintEn : prompt.hintEn ?? prompt.hintBn}
                  </p>
                ) : null}
                {prompt.usefulPhrases && prompt.usefulPhrases.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {prompt.usefulPhrases.map((phrase) => (
                      <span
                        key={phrase}
                        className="rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 dark:border-amber-700 dark:bg-slate-900 dark:text-slate-200"
                      >
                        {phrase}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Step 3 & 4: Interactive Board OR Microphone-First Speaking + Typed Fallback */}
        <div className="mt-5">
          {isInteractiveBoard ? (
            <WordMatchBoard
              prompt={prompt}
              uiLanguage={uiLanguage}
              onCompleteRound={(summary) => {
                void onSubmitResponse(summary, 'interactive');
              }}
            />
          ) : (
            <form onSubmit={handleFormSubmit} className="space-y-4">
              {isPuzzle ? (
                <SentencePuzzleBoard
                  prompt={prompt}
                  uiLanguage={uiLanguage}
                  disabled={Boolean(evaluation?.isPassed)}
                  onSentenceChange={(built) => {
                    if (built.trim().length > 0) {
                      onDraftChange(built);
                    }
                  }}
                />
              ) : null}

              {isChoiceQuiz && prompt.choices && prompt.choices.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {isBn
                      ? 'সঠিক বিকল্পে ক্লিক করুন অথবা নিচে মাইক্রোফোনে বলে যাচাই করুন:'
                      : 'Choose an option below, OR speak your answer aloud with the microphone:'}
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {prompt.choices.map((choice) => {
                      const isPicked =
                        draftText.trim().toLowerCase() === choice.trim().toLowerCase();
                      return (
                        <button
                          key={choice}
                          type="button"
                          onClick={() => {
                            onDraftChange(choice);
                            void onSubmitResponse(choice, 'typed');
                          }}
                          className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition-colors ${
                            isPicked
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-100'
                              : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-emerald-500 hover:bg-white dark:border-slate-700 dark:bg-[#0D131A] dark:text-slate-100 dark:hover:border-emerald-500'
                          }`}
                        >
                          {choice}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {/* Primary Microphone Speaking Panel */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/20">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
                      {isBn
                        ? `স্পিকিং মাইক্রোফোন (${speech.lang})`
                        : `Speak Aloud (${speech.lang})`}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {isListening
                        ? isBn
                          ? 'শুনছি... স্পষ্টভাবে ইংরেজিতে বলুন, তারপর Stop চাপুন।'
                          : 'Listening... speak naturally in English, then tap Stop.'
                        : isRequestingMic
                          ? isBn
                            ? 'মাইক্রোফোন অনুমতির জন্য অপেক্ষা করা হচ্ছে...'
                            : 'Requesting microphone access...'
                          : isBn
                            ? 'মুখে বলুন — অডিও সংরক্ষণ করা হয় না, শুধু লেখা আকারে যাচাই হয়।'
                            : 'Speak into your mic — audio is never saved; only recognized words are checked.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {isListening ? (
                      <button
                        type="button"
                        onClick={onStopMic}
                        className="inline-flex items-center gap-2 rounded-lg border border-rose-500 bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
                      >
                        <MicOff className="h-4 w-4" aria-hidden="true" />
                        <span>{isBn ? 'বলা থামান' : 'Stop Speaking'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!speech.isSupported || isRequestingMic}
                        onClick={() => void onStartMic()}
                        className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Mic className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {speech.lifecycleState === 'permission_denied' ||
                          speech.lifecycleState === 'no_speech' ||
                          speech.lifecycleState === 'error'
                            ? isBn
                              ? 'আবার মাইক্রোফোন চেষ্টা করুন'
                              : 'Retry Microphone'
                            : isBn
                              ? 'কথা বলা শুরু করুন'
                              : 'Start Speaking'}
                        </span>
                      </button>
                    )}

                    {draftText ? (
                      <button
                        type="button"
                        onClick={onRetryRound}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isBn ? 'মুছুন' : 'Clear'}</span>
                      </button>
                    ) : null}
                  </div>
                </div>

                {/* Honest speech status / unsupported / permission notice */}
                {speech.errorMessageEn ? (
                  <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {isBn ? speech.errorMessageBn : speech.errorMessageEn}
                    </span>
                  </div>
                ) : null}

                {/* Recognized Transcript + Manual Typed Fallback */}
                <div className="mt-3">
                  <label
                    htmlFor="games-speech-transcript"
                    className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {isBn
                      ? 'শনাক্তকৃত কথা / বিকল্প টাইপ করা উত্তর (প্রয়োজনে সংশোধন করতে পারেন):'
                      : 'Recognized Speech / Manual Typed Answer (editable):'}
                  </label>
                  <textarea
                    id="games-speech-transcript"
                    rows={3}
                    value={draftText}
                    onChange={(e) => onDraftChange(e.target.value)}
                    placeholder={
                      isBn
                        ? 'মাইক্রোফোনে বললে লেখা এখানে দেখাবে, অথবা সরাসরি আপনার ইংরেজি বাক্য লিখুন...'
                        : 'Speak with the microphone above or type what you said aloud in English...'
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-[#111821] dark:text-white"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="submit"
                  disabled={isSubmitting || draftText.trim().length === 0}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isSubmitting
                      ? isBn
                        ? 'যাচাই হচ্ছে...'
                        : 'Checking...'
                      : isBn
                        ? 'আমার উত্তর যাচাই করুন'
                        : 'Check My Speaking'}
                  </span>
                </button>

                {evaluation ? (
                  <button
                    type="button"
                    onClick={onAdvanceRound}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-600 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-900 hover:bg-emerald-100 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-100"
                  >
                    <span>
                      {hasMoreDialogueTurns
                        ? isBn
                          ? 'পরবর্তী সংলাপ'
                          : 'Next Dialogue Turn'
                        : isLastStepOverall
                          ? isBn
                            ? 'সারাংশ দেখুন'
                            : 'Finish Session'
                          : isBn
                            ? 'পরবর্তী প্রশ্ন'
                            : 'Next Round'}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </form>
          )}
        </div>

        {/* Step 5 & 6: Teaching Feedback Card */}
        {evaluation ? (
          <div
            className={`mt-5 space-y-3 rounded-xl border p-4 sm:p-5 ${
              evaluation.status === 'strong'
                ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/40'
                : evaluation.status === 'good_with_tips' || evaluation.status === 'needs_self_review'
                  ? 'border-sky-200 bg-sky-50/70 dark:border-sky-800 dark:bg-sky-950/30'
                  : 'border-amber-300 bg-amber-50/70 dark:border-amber-800 dark:bg-amber-950/30'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2
                  className={`h-5 w-5 ${
                    evaluation.status === 'strong'
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : 'text-sky-700 dark:text-sky-300'
                  }`}
                  aria-hidden="true"
                />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {isBn ? evaluation.headlineBn : evaluation.headlineEn}
                </h3>
              </div>

              <button
                type="button"
                onClick={onRetryRound}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isBn ? 'আবার বলুন' : 'Say Again'}</span>
              </button>
            </div>

            <p className="text-sm text-slate-800 dark:text-slate-200">
              {isBn ? evaluation.guidanceBn : evaluation.guidanceEn}
            </p>

            {/* Specific grammar or concept diagnostics */}
            {evaluation.diagnostics.length > 0 ? (
              <ul className="space-y-1.5 rounded-lg border border-slate-200 bg-white/80 p-3 text-xs text-slate-700 dark:border-slate-700 dark:bg-[#0D131A] dark:text-slate-300">
                {evaluation.diagnostics.map((d, idx) => (
                  <li key={`${d.kind}_${idx}`} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    <span>{isBn ? d.messageBn : d.messageEn}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            {/* Natural Sample Answer + Audio */}
            <div className="rounded-lg border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-[#0D131A]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {isBn ? 'স্বাভাবিক ইংরেজি নমুনা উত্তর' : 'Natural Model Answer'}
                </span>
                <PronunciationButton
                  word={evaluation.sampleAnswerEn}
                  label={isBn ? 'শুনুন ও পুনরাবৃত্তি করুন' : 'Listen & Shadow'}
                  sourceId={`sample_${prompt.id}`}
                />
              </div>
              <p className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">
                {evaluation.sampleAnswerEn}
              </p>
              {evaluation.sampleBangla ? (
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  {evaluation.sampleBangla}
                </p>
              ) : null}
              <p className="mt-2 border-t border-slate-100 pt-2 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
                <span className="font-semibold">
                  {isBn ? 'ব্যবহারিক নিয়ম: ' : 'Tip: '}
                </span>
                {isBn ? evaluation.grammarRuleBn : evaluation.grammarRuleEn}
              </p>
            </div>

            {/* Self-review controls for creative open speaking */}
            {evaluation.status === 'needs_self_review' && !evaluation.isSelfReviewed ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sky-200 bg-white p-3 dark:border-sky-800 dark:bg-[#0D131A]">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {isBn
                    ? 'নমুনা উত্তরের সাথে মিলিয়ে দেখুন — আপনার উত্তর কি স্বাভাবিক ও সঠিক ছিল?'
                    : 'Compare with the model answer above — was your spoken response natural?'}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void onConfirmSelfReview(true)}
                    className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
                  >
                    {isBn ? 'হ্যাঁ, ঠিক বলেছি' : 'Yes, Spoke Well'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void onConfirmSelfReview(false)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {isBn ? 'আরেকটু অনুশীলন দরকার' : 'Needs More Practice'}
                  </button>
                </div>
              </div>
            ) : null}

            {/* Honest Speech Recognition Capability Notice */}
            {evaluation.honestSpeechNoticeEn ? (
              <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                {isBn ? evaluation.honestSpeechNoticeBn : evaluation.honestSpeechNoticeEn}
              </p>
            ) : null}

            {isInteractiveBoard ? (
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={onAdvanceRound}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800"
                >
                  <span>
                    {isLastStepOverall
                      ? isBn
                        ? 'সারাংশ দেখুন'
                        : 'Finish Session'
                      : isBn
                        ? 'পরবর্তী ধাপ'
                        : 'Next Round'}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
