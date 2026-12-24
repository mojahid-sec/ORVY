import { AlertCircle, SlidersHorizontal, Square, Volume2, VolumeX, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSpeechPronunciation } from '@/src/hooks/index.ts';
import {
  SPEECH_SPEED_PRESETS,
  UNSUPPORTED_SPEECH_MESSAGE,
} from '@/src/services/index.ts';
import type { AccentPreference } from '@/src/types/index.ts';

const ACCENT_OPTIONS: readonly {
  id: AccentPreference;
  label: string;
  shortTag: string;
}[] = [
  { id: 'us', label: 'American', shortTag: 'en-US' },
  { id: 'uk', label: 'British', shortTag: 'en-GB' },
];

export function PronunciationControlsBar() {
  const {
    isSupported,
    isSpeaking,
    activeWord,
    preferredAccent,
    preferredVoiceName,
    speechRate,
    errorMessage,
    voiceResolution,
    setAccent,
    setSpeechRate,
    stopSpeaking,
    clearError,
  } = useSpeechPronunciation();

  if (!isSupported) {
    return (
      <section
        aria-label="Audio pronunciation status"
        className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200"
      >
        <VolumeX className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <div className="space-y-0.5">
          <p className="font-medium">{UNSUPPORTED_SPEECH_MESSAGE.en}</p>
          <p lang="bn" className="opacity-90">
            {UNSUPPORTED_SPEECH_MESSAGE.bn}
          </p>
        </div>
      </section>
    );
  }

  let statusText: string;
  if (voiceResolution.selectedVoiceMissing && preferredVoiceName) {
    statusText = `Saved voice "${preferredVoiceName}" unavailable here; using ${
      voiceResolution.selectedVoiceName
        ? `${voiceResolution.selectedVoiceName} (${voiceResolution.selectedVoiceLang})`
        : `${voiceResolution.requestedLang} default`
    }`;
  } else if (
    voiceResolution.availability === 'selected_voice' &&
    voiceResolution.selectedVoiceName
  ) {
    statusText = `Selected voice: ${voiceResolution.selectedVoiceName} (${voiceResolution.selectedVoiceLang})`;
  } else if (voiceResolution.availability === 'exact' && voiceResolution.selectedVoiceName) {
    statusText = `Voice: ${voiceResolution.selectedVoiceName} (${voiceResolution.selectedVoiceLang})`;
  } else if (
    voiceResolution.availability === 'fallback_english' &&
    voiceResolution.selectedVoiceName
  ) {
    statusText = `${voiceResolution.requestedLang} unavailable here · Fallback: ${voiceResolution.selectedVoiceName} (${voiceResolution.selectedVoiceLang})`;
  } else {
    statusText = `Using default browser speech output (${voiceResolution.requestedLang})`;
  }

  return (
    <section
      aria-label="Audio pronunciation accent, speed, and voice controls"
      className="space-y-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-[#111821]"
    >
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            <Volume2 className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            <span>Audio</span>
          </span>

          <div
            role="group"
            aria-label="Select English pronunciation accent"
            className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-900"
          >
            {ACCENT_OPTIONS.map((option) => {
              const active = preferredAccent === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => void setAccent(option.id)}
                  aria-pressed={active}
                  className={`inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100'
                  }`}
                >
                  <span>{option.label}</span>
                  <span className="font-mono text-[11px] opacity-80">({option.shortTag})</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <label
              htmlFor="vocab-speech-rate"
              className="text-xs text-slate-500 dark:text-slate-400"
            >
              Speed
            </label>
            <select
              id="vocab-speech-rate"
              value={speechRate}
              onChange={(e) => void setSpeechRate(Number(e.target.value))}
              className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2 font-mono text-xs tabular-nums text-slate-700 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              {SPEECH_SPEED_PRESETS.map((preset) => (
                <option key={preset.shortLabel} value={preset.rate}>
                  {preset.label} ({preset.shortLabel})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 lg:justify-end">
          {isSpeaking && activeWord ? (
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Speaking: &ldquo;{activeWord}&rdquo;
              </span>
              <button
                type="button"
                onClick={stopSpeaking}
                aria-label="Stop ongoing pronunciation"
                title="Stop pronunciation"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200 dark:hover:bg-emerald-900/60"
              >
                <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                <span>Stop</span>
              </button>
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">{statusText}</p>
          )}

          <Link
            to="/settings"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Voice Studio</span>
          </Link>
        </div>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200"
        >
          <span className="flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </span>
          <button
            type="button"
            onClick={clearError}
            aria-label="Dismiss audio error"
            className="rounded p-0.5 hover:bg-rose-100 dark:hover:bg-rose-900/50"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </section>
  );
}
