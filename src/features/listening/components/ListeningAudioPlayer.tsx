import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useSpeechPronunciation } from '@/src/hooks/index.ts';
import {
  SPEECH_SPEED_PRESETS,
  UNSUPPORTED_SPEECH_MESSAGE,
} from '@/src/services/index.ts';
import type { AccentPreference, ListeningExercise } from '@/src/types/index.ts';

export interface ListeningAudioPlayerProps {
  exercise: ListeningExercise;
  playCount: number;
  repeatCount: number;
  onAudioStarted: (isReplay: boolean) => Promise<void> | void;
}

export function ListeningAudioPlayer({
  exercise,
  playCount,
  repeatCount,
  onAudioStarted,
}: ListeningAudioPlayerProps) {
  const {
    isSupported,
    isSpeaking,
    isPaused,
    playbackMode,
    activeSourceId,
    activeSegmentIndex,
    totalSegments,
    preferredAccent,
    speechRate,
    errorMessage,
    voiceResolution,
    speakSequence,
    pauseSpeaking,
    resumeSpeaking,
    stopSpeaking,
    stopIfSourceMatches,
  } = useSpeechPronunciation();

  const sourceId = `listening-exercise-${exercise.id}`;
  const [localRate, setLocalRate] = useState<number>(exercise.recommendedRate || speechRate);
  const [accentMode, setAccentMode] = useState<'studio_default' | AccentPreference>(
    'studio_default'
  );

  useEffect(() => {
    setLocalRate(exercise.recommendedRate || speechRate);
    setAccentMode('studio_default');
  }, [exercise.id, exercise.recommendedRate, speechRate]);

  useEffect(() => {
    return () => {
      stopIfSourceMatches(sourceId);
    };
  }, [exercise.id, sourceId, stopIfSourceMatches]);

  const isThisExercisePlaying =
    isSpeaking && playbackMode === 'listening' && activeSourceId === sourceId;
  const isThisExercisePaused = isThisExercisePlaying && isPaused;

  const segments = exercise.scriptLines.map((line) => line.english);

  const handlePlayOrResume = () => {
    if (!isSupported) {
      return;
    }

    if (isThisExercisePaused) {
      resumeSpeaking();
      return;
    }

    const accentOverride = accentMode === 'studio_default' ? undefined : accentMode;
    const started = speakSequence(segments, {
      sourceId,
      accentOverride,
      rate: localRate,
    });

    if (started) {
      void onAudioStarted(playCount > 0);
    }
  };

  const handleReplay = () => {
    if (!isSupported) {
      return;
    }

    const accentOverride = accentMode === 'studio_default' ? undefined : accentMode;
    const started = speakSequence(segments, {
      sourceId,
      accentOverride,
      rate: localRate,
    });

    if (started) {
      void onAudioStarted(true);
    }
  };

  const handleSpeedChange = (nextRate: number) => {
    setLocalRate(nextRate);
    if (isThisExercisePlaying && !isThisExercisePaused) {
      const accentOverride = accentMode === 'studio_default' ? undefined : accentMode;
      speakSequence(segments, {
        sourceId,
        accentOverride,
        rate: nextRate,
      });
    }
  };

  const handleAccentChange = (nextAccent: 'studio_default' | AccentPreference) => {
    setAccentMode(nextAccent);
    if (isThisExercisePlaying && !isThisExercisePaused) {
      const accentOverride = nextAccent === 'studio_default' ? undefined : nextAccent;
      speakSequence(segments, {
        sourceId,
        accentOverride,
        rate: localRate,
      });
    }
  };

  const activeVoiceLabel =
    accentMode === 'studio_default'
      ? voiceResolution.selectedVoiceName
        ? `${voiceResolution.selectedVoiceName} (${voiceResolution.selectedVoiceLang ?? preferredAccent})`
        : preferredAccent === 'uk'
          ? 'Browser British English fallback'
          : 'Browser American English fallback'
      : accentMode === 'uk'
        ? voiceResolution.hasUkVoice
          ? 'British English (en-GB) voice'
          : 'British English requested (using closest English voice)'
        : voiceResolution.hasUsVoice
          ? 'American English (en-US) voice'
          : 'American English requested (using closest English voice)';

  return (
    <section
      aria-label="Listening audio player"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111821]"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Volume2 className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            <span>Browser SpeechSynthesis Audio Player</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {exercise.scriptLines.length} spoken{' '}
              {exercise.scriptLines.length === 1 ? 'sentence' : 'sentences'}
            </span>
            {playCount > 0 ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {playCount} {playCount === 1 ? 'play' : 'plays'}
                  {repeatCount > 0 ? ` (${repeatCount} repeated)` : ''}
                </span>
              </>
            ) : null}
          </div>

          <h2 className="mt-1 font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Listen Carefully First
          </h2>
          <p
            className="mt-0.5 font-reading-bn text-xs text-slate-600 dark:text-slate-400"
            lang="bn"
          >
            প্রথমে ট্রান্সক্রিপ্ট না দেখেই মনোযোগ দিয়ে ইংরেজি অডিও শুনুন এবং নিচের প্রশ্নগুলোর উত্তর দিন। উত্তর চেষ্টা করার পর সম্পূর্ণ স্ক্রিপ্ট ও বাংলা অনুবাদ দেখতে পারবেন।
          </p>
        </div>

        <Link
          to="/settings"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
        >
          <Settings className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Voice Studio</span>
        </Link>
      </div>

      {/* Unsupported / Error Fallback */}
      {!isSupported ? (
        <div
          role="alert"
          className="mt-4 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200"
        >
          <VolumeX className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">{UNSUPPORTED_SPEECH_MESSAGE.en}</p>
            <p className="mt-1 font-reading-bn" lang="bn">
              {UNSUPPORTED_SPEECH_MESSAGE.bn}
            </p>
          </div>
        </div>
      ) : null}

      {isSupported && voiceResolution.englishVoiceCount === 0 ? (
        <div className="mt-4 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-medium">
              No device English SpeechSynthesis voices were detected yet. ORVY will still request browser default English playback if available.
            </p>
            <p className="mt-0.5 font-reading-bn" lang="bn">
              আপনার ব্রাউজারে এখনো কোনো ইংরেজি ভয়েস শনাক্ত হয়নি; তবুও সিস্টেমের ডিফল্ট ভয়েসে অডিও চালানোর চেষ্টা করা হবে।
            </p>
          </div>
        </div>
      ) : null}

      {errorMessage ? (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200"
        >
          {errorMessage}
        </div>
      ) : null}

      {/* Main Transport Controls */}
      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        {!isThisExercisePlaying || isThisExercisePaused ? (
          <button
            type="button"
            disabled={!isSupported}
            onClick={handlePlayOrResume}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500 whitespace-nowrap"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            <span>{isThisExercisePaused ? 'Resume Audio' : 'Play Exercise Audio'}</span>
          </button>
        ) : (
          <button
            type="button"
            disabled={!isSupported}
            onClick={() => pauseSpeaking()}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-400 whitespace-nowrap"
          >
            <Pause className="h-4 w-4" aria-hidden="true" />
            <span>Pause</span>
          </button>
        )}

        <button
          type="button"
          disabled={!isSupported}
          onClick={handleReplay}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Replay</span>
        </button>

        <button
          type="button"
          disabled={!isSupported || !isThisExercisePlaying}
          onClick={() => stopSpeaking()}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          <span>Stop</span>
        </button>

        <div className="ml-auto text-xs tabular-nums text-slate-600 dark:text-slate-300">
          {isThisExercisePlaying && activeSegmentIndex !== null ? (
            <span className="font-medium text-emerald-700 dark:text-emerald-400">
              {isThisExercisePaused ? 'Paused' : 'Playing'} sentence {activeSegmentIndex + 1} of{' '}
              {totalSegments}
            </span>
          ) : (
            <span>Ready to listen</span>
          )}
        </div>
      </div>

      {/* Accent & Speed Controls */}
      <div className="mt-5 grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50 md:grid-cols-2">
        {/* Accent / Voice Studio Sync */}
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Voice Accent Mode
          </p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Voice accent override">
            {(
              [
                { value: 'studio_default', label: 'Voice Studio Selection' },
                { value: 'us', label: 'American (en-US)' },
                { value: 'uk', label: 'British (en-GB)' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleAccentChange(opt.value)}
                aria-pressed={accentMode === opt.value}
                className={`min-h-8 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  accentMode === opt.value
                    ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Active voice: <span className="font-medium text-slate-700 dark:text-slate-300">{activeVoiceLabel}</span>
          </p>
        </div>

        {/* Speaking Speed */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <label
              htmlFor={`listening-speed-${exercise.id}`}
              className="font-medium text-slate-700 dark:text-slate-300"
            >
              Playback Speed (Recommended: {exercise.recommendedRate.toFixed(2)}x)
            </label>
            <span className="font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
              {localRate.toFixed(2)}x
            </span>
          </div>

          <input
            id={`listening-speed-${exercise.id}`}
            type="range"
            min={0.65}
            max={1.15}
            step={0.05}
            value={localRate}
            onChange={(e) => handleSpeedChange(Number(e.target.value))}
            className="w-full accent-emerald-700 dark:accent-emerald-500"
          />

          <div className="flex flex-wrap gap-1.5">
            {SPEECH_SPEED_PRESETS.map((preset) => {
              const isSelected = Math.abs(localRate - preset.rate) < 0.02;
              return (
                <button
                  key={preset.rate}
                  type="button"
                  onClick={() => handleSpeedChange(preset.rate)}
                  aria-pressed={isSelected}
                  className={`rounded-md px-2 py-1 text-[11px] font-medium tabular-nums transition-colors ${
                    isSelected
                      ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {preset.shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Honest Audio Technology Disclosure */}
      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
        Audio is synthesized directly from text using your browser&apos;s free Web Speech API
        (SpeechSynthesis) and your chosen Voice Studio profile.
      </p>
    </section>
  );
}
