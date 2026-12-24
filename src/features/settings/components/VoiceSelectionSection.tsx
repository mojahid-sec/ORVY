import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Gauge,
  Play,
  RefreshCw,
  RotateCcw,
  Save,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useSpeechPronunciation } from '@/src/hooks/index.ts';
import {
  DEFAULT_SPEECH_RATE,
  SPEECH_SPEED_PRESETS,
  UNSUPPORTED_SPEECH_MESSAGE,
  VOICE_PREVIEW_SAMPLE_SENTENCE,
  type EnglishVoiceDescriptor,
} from '@/src/services/index.ts';
import type { AccentPreference } from '@/src/types/index.ts';

type VoiceCategoryFilter = 'all' | 'female' | 'male' | 'uk' | 'us' | 'other';

export function VoiceSelectionSection() {
  const {
    isSupported,
    isSpeaking,
    playbackMode,
    activePreviewVoiceId,
    preferredAccent,
    preferredVoiceURI,
    preferredVoiceName,
    speechRate,
    errorMessage,
    availableEnglishVoices,
    voiceResolution,
    previewVoice,
    stopSpeaking,
    saveVoicePreferences,
    resetToDefaultVoice,
    refreshVoices,
    clearError,
  } = useSpeechPronunciation();

  const [categoryFilter, setCategoryFilter] = useState<VoiceCategoryFilter>('all');
  const [draftAccent, setDraftAccent] = useState<AccentPreference>(preferredAccent);
  const [draftVoiceURI, setDraftVoiceURI] = useState<string | null>(preferredVoiceURI);
  const [draftVoiceName, setDraftVoiceName] = useState<string | null>(preferredVoiceName);
  const [draftRate, setDraftRate] = useState<number>(speechRate);
  const [lastPreviewVoiceId, setLastPreviewVoiceId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  useEffect(() => {
    setDraftAccent(preferredAccent);
    setDraftVoiceURI(preferredVoiceURI);
    setDraftVoiceName(preferredVoiceName);
    setDraftRate(speechRate);
  }, [preferredAccent, preferredVoiceURI, preferredVoiceName, speechRate]);

  const counts = useMemo(() => {
    let female = 0;
    let male = 0;
    let uk = 0;
    let us = 0;
    let other = 0;

    for (const v of availableEnglishVoices) {
      if (v.gender === 'female') female += 1;
      if (v.gender === 'male') male += 1;
      if (v.accentGroup === 'uk') uk += 1;
      else if (v.accentGroup === 'us') us += 1;
      else other += 1;
    }

    return {
      all: availableEnglishVoices.length,
      female,
      male,
      uk,
      us,
      other,
    };
  }, [availableEnglishVoices]);

  const filteredVoices = useMemo(() => {
    return availableEnglishVoices.filter((voice) => {
      switch (categoryFilter) {
        case 'female':
          return voice.gender === 'female';
        case 'male':
          return voice.gender === 'male';
        case 'uk':
          return voice.accentGroup === 'uk';
        case 'us':
          return voice.accentGroup === 'us';
        case 'other':
          return voice.accentGroup === 'other';
        default:
          return true;
      }
    });
  }, [availableEnglishVoices, categoryFilter]);

  const groupedAllVoices = useMemo(() => {
    if (categoryFilter !== 'all') {
      return null;
    }
    const female = availableEnglishVoices.filter((v) => v.gender === 'female');
    const male = availableEnglishVoices.filter((v) => v.gender === 'male');
    const other = availableEnglishVoices.filter((v) => v.gender === 'unknown');
    return { female, male, other };
  }, [availableEnglishVoices, categoryFilter]);

  const draftSelectedVoice = useMemo(
    () => availableEnglishVoices.find((v) => v.id === draftVoiceURI) ?? null,
    [availableEnglishVoices, draftVoiceURI]
  );

  const suggestedFallbackVoice = useMemo(() => {
    if (draftAccent === 'uk' && counts.uk === 0) {
      return (
        availableEnglishVoices.find((v) => v.accentGroup === 'us') ??
        availableEnglishVoices[0] ??
        null
      );
    }
    if (draftAccent === 'us' && counts.us === 0) {
      return (
        availableEnglishVoices.find((v) => v.accentGroup === 'uk') ??
        availableEnglishVoices[0] ??
        null
      );
    }
    return null;
  }, [availableEnglishVoices, counts.uk, counts.us, draftAccent]);

  const hasUnsavedChanges =
    draftAccent !== preferredAccent ||
    draftVoiceURI !== preferredVoiceURI ||
    Math.abs(draftRate - speechRate) > 0.001;

  const handleSelectVoiceCard = (voice: EnglishVoiceDescriptor | null) => {
    setSaveFeedback(null);
    if (!voice) {
      setDraftVoiceURI(null);
      setDraftVoiceName(null);
      return;
    }
    setDraftVoiceURI(voice.id);
    setDraftVoiceName(voice.name);
    if (voice.accentGroup === 'uk' || voice.accentGroup === 'us') {
      setDraftAccent(voice.accentGroup);
    }
  };

  const handlePreviewVoice = (
    voice: EnglishVoiceDescriptor | null,
    forceReplay: boolean = false
  ) => {
    setSaveFeedback(null);
    const targetId = voice ? voice.id : 'system-default';
    if (
      !forceReplay &&
      isSpeaking &&
      playbackMode === 'preview' &&
      activePreviewVoiceId === targetId
    ) {
      stopSpeaking();
      return;
    }
    setLastPreviewVoiceId(targetId);
    previewVoice(voice, {
      rate: draftRate,
      accentFallback: draftAccent,
    });
  };

  const handleReplayLastOrSelected = () => {
    const targetVoice =
      (lastPreviewVoiceId
        ? availableEnglishVoices.find((v) => v.id === lastPreviewVoiceId)
        : null) ?? draftSelectedVoice;
    handlePreviewVoice(targetVoice ?? null, true);
  };

  const handleSaveSelection = async () => {
    setIsSaving(true);
    setSaveFeedback(null);
    try {
      await saveVoicePreferences({
        preferredAccent: draftAccent,
        preferredVoiceURI: draftVoiceURI,
        preferredVoiceName: draftVoiceName,
        speechRate: draftRate,
      });
      setSaveFeedback('Voice Studio preferences saved across ORVY.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetDefault = async () => {
    setIsSaving(true);
    setSaveFeedback(null);
    try {
      stopSpeaking();
      await resetToDefaultVoice();
      setDraftAccent('us');
      setDraftVoiceURI(null);
      setDraftVoiceName(null);
      setDraftRate(DEFAULT_SPEECH_RATE);
      setSaveFeedback('Reset to default automatic American English (0.85x).');
    } finally {
      setIsSaving(false);
    }
  };

  const categoryTabs: readonly {
    id: VoiceCategoryFilter;
    label: string;
    count: number;
  }[] = [
    { id: 'all', label: 'All English', count: counts.all },
    { id: 'female', label: 'Female Voices', count: counts.female },
    { id: 'male', label: 'Male Voices', count: counts.male },
    { id: 'uk', label: 'British English', count: counts.uk },
    { id: 'us', label: 'American English', count: counts.us },
    { id: 'other', label: 'Other English Voices', count: counts.other },
  ];

  const activeSavedVoiceLabel =
    voiceResolution.availability === 'selected_voice' && voiceResolution.selectedVoiceName
      ? `${voiceResolution.selectedVoiceName} (${voiceResolution.selectedVoiceLang})`
      : voiceResolution.selectedVoiceName
        ? `Automatic (${voiceResolution.selectedVoiceName} · ${voiceResolution.selectedVoiceLang})`
        : `Automatic (${voiceResolution.requestedLang} default)`;

  const stagedVoiceLabel = draftSelectedVoice
    ? `${draftSelectedVoice.name} (${draftSelectedVoice.lang})`
    : `Automatic Best Match (${draftAccent === 'uk' ? 'en-GB' : 'en-US'})`;

  const renderVoiceCard = (voice: EnglishVoiceDescriptor) => {
    const isSelected = draftVoiceURI === voice.id;
    const isPreviewingThis =
      isSpeaking && playbackMode === 'preview' && activePreviewVoiceId === voice.id;

    return (
      <article
        key={voice.id}
        className={`flex flex-col justify-between gap-3 rounded-xl border p-4 transition-colors ${
          isSelected
            ? 'border-emerald-600 bg-emerald-50/40 dark:border-emerald-500 dark:bg-emerald-950/25'
            : isPreviewingThis
              ? 'border-sky-500 bg-sky-50/30 dark:border-sky-500 dark:bg-sky-950/20'
              : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/30 dark:hover:border-slate-700'
        }`}
      >
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {voice.name}
            </h4>
            {isPreviewingThis ? (
              <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-400">
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Playing</span>
              </span>
            ) : isSelected ? (
              <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Selected</span>
              </span>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono">Language: {voice.lang}</span>
            {voice.accentName ? (
              <>
                <span aria-hidden="true">·</span>
                <span>Accent: {voice.accentName}</span>
              </>
            ) : null}
            {voice.gender !== 'unknown' ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="capitalize font-medium text-slate-700 dark:text-slate-300">
                  Gender: {voice.gender}
                </span>
              </>
            ) : null}
            {voice.isDefault ? (
              <>
                <span aria-hidden="true">·</span>
                <span>Browser Default</span>
              </>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handlePreviewVoice(voice)}
              aria-pressed={isPreviewingThis}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                isPreviewingThis
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-200'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {isPreviewingThis ? (
                <>
                  <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                  <span>Stop</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3" aria-hidden="true" />
                  <span>Preview</span>
                </>
              )}
            </button>

            {isPreviewingThis || lastPreviewVoiceId === voice.id ? (
              <button
                type="button"
                onClick={() => handlePreviewVoice(voice, true)}
                title={`Replay ${voice.name}`}
                aria-label={`Replay preview of ${voice.name}`}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Replay</span>
              </button>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => handleSelectVoiceCard(voice)}
            aria-pressed={isSelected}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
              isSelected
                ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {isSelected ? 'Selected' : 'Select'}
          </button>
        </div>
      </article>
    );
  };

  return (
    <section
      aria-label="ORVY Voice Studio"
      className="space-y-6 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111821] sm:p-6"
    >
      {/* Voice Studio Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 dark:border-slate-800 sm:flex-row sm:items-start">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Volume2 className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            <span>ORVY Voice Studio · Browser SpeechSynthesis</span>
          </div>
          <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Voice Studio & Pronunciation Settings
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            Discover, preview, and compare English voices installed on your device. Clear voices and
            a learner-friendly pace help Bengali-speaking learners hear every English syllable
            distinctly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={!isSupported}
            onClick={() => handlePreviewVoice(draftSelectedVoice, true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Preview Selected Voice</span>
          </button>

          <button
            type="button"
            disabled={!isSupported || (!isSpeaking && !lastPreviewVoiceId && !draftSelectedVoice)}
            onClick={handleReplayLastOrSelected}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Replay</span>
          </button>

          <button
            type="button"
            disabled={!isSupported || !isSpeaking}
            onClick={stopSpeaking}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
              isSpeaking
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200'
                : 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
            }`}
          >
            <Square className="h-3 w-3 fill-current" aria-hidden="true" />
            <span>Stop Audio</span>
          </button>

          <button
            type="button"
            onClick={refreshVoices}
            disabled={!isSupported}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Refresh Voices</span>
          </button>
        </div>
      </div>

      {/* Unsupported Browser Notice */}
      {!isSupported ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200"
        >
          <VolumeX className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold">{UNSUPPORTED_SPEECH_MESSAGE.en}</p>
            <p lang="bn">{UNSUPPORTED_SPEECH_MESSAGE.bn}</p>
            <p className="opacity-85">
              Voice previews and word pronunciation require a browser with Web Speech API support.
            </p>
          </div>
        </div>
      ) : null}

      {/* Voice Settings Summary */}
      <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs dark:border-slate-800 dark:bg-slate-900/40 sm:grid-cols-3">
        <div>
          <span className="text-slate-500 dark:text-slate-400">Selected Voice (Active / Staged)</span>
          <p className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
            {hasUnsavedChanges ? stagedVoiceLabel : activeSavedVoiceLabel}
          </p>
        </div>
        <div>
          <span className="text-slate-500 dark:text-slate-400">Preferred Accent & Speed</span>
          <p className="mt-0.5 font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {draftAccent === 'uk' ? 'British (en-GB)' : 'American (en-US)'} ·{' '}
            {draftRate.toFixed(2)}x
          </p>
        </div>
        <div>
          <span className="text-slate-500 dark:text-slate-400">Detected Device Voices</span>
          <p className="mt-0.5 font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {counts.all} English ({counts.female} Female · {counts.male} Male · {counts.uk} UK ·{' '}
            {counts.us} US)
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            {voiceResolution.hasBanglaVoice
              ? `${voiceResolution.banglaVoiceCount} Bangla voice${voiceResolution.banglaVoiceCount === 1 ? '' : 's'} detected (${voiceResolution.selectedBanglaVoiceLang})`
              : 'No Bangla (bn-BD / bn-IN) voice reported by this browser'}
          </p>
        </div>
      </div>

      {/* Missing previously saved voice alert */}
      {isSupported && voiceResolution.selectedVoiceMissing && preferredVoiceName ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Your previously saved voice (&ldquo;{preferredVoiceName}&rdquo;) is not available in this
            browser or device. Playback currently falls back to{' '}
            {voiceResolution.selectedVoiceName
              ? `${voiceResolution.selectedVoiceName} (${voiceResolution.selectedVoiceLang})`
              : `${voiceResolution.requestedLang} default system output`}
            .
          </span>
        </div>
      ) : null}

      {/* Accent Preference + Speaking Speed Controls */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Accent Selector */}
        <div className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Preferred Accent
            </h3>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              British or American English
            </span>
          </div>

          <div
            role="group"
            aria-label="Preferred English accent"
            className="grid grid-cols-2 gap-2"
          >
            {(
              [
                { id: 'us', label: 'American English', code: 'en-US', count: counts.us },
                { id: 'uk', label: 'British English', code: 'en-GB', count: counts.uk },
              ] as const
            ).map((opt) => {
              const active = draftAccent === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setSaveFeedback(null);
                    setDraftAccent(opt.id);
                    const stagedVoice = availableEnglishVoices.find(
                      (v) => v.id === draftVoiceURI
                    );
                    if (stagedVoice && stagedVoice.accentGroup !== opt.id) {
                      setDraftVoiceURI(null);
                      setDraftVoiceName(null);
                    }
                  }}
                  aria-pressed={active}
                  className={`flex flex-col items-start rounded-lg border px-3 py-2.5 text-left transition-colors ${
                    active
                      ? 'border-emerald-600 bg-emerald-50/70 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-100'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="text-xs font-semibold">{opt.label}</span>
                  <span className="mt-0.5 font-mono text-[11px] tabular-nums opacity-80">
                    {opt.code} · {opt.count} {opt.count === 1 ? 'voice' : 'voices'}
                  </span>
                </button>
              );
            })}
          </div>

          {isSupported &&
          ((draftAccent === 'uk' && counts.uk === 0) ||
            (draftAccent === 'us' && counts.us === 0)) ? (
            <div className="space-y-2 rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
              <p>
                No {draftAccent === 'uk' ? 'British (en-GB)' : 'American (en-US)'} voice is
                installed on this browser or device.
                {suggestedFallbackVoice
                  ? ` Suggested available voice: ${suggestedFallbackVoice.name} (${suggestedFallbackVoice.lang}).`
                  : ' Available voices depend on your OS and browser.'}
              </p>
              {suggestedFallbackVoice ? (
                <button
                  type="button"
                  onClick={() => handleSelectVoiceCard(suggestedFallbackVoice)}
                  className="inline-flex h-7 items-center rounded-md border border-amber-300 bg-white px-2.5 text-[11px] font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100"
                >
                  Use {suggestedFallbackVoice.name}
                </button>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Speaking Speed Slider + Presets */}
        <div className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="voice-studio-speed-slider"
              className="flex items-center gap-1.5 font-display text-sm font-semibold text-slate-900 dark:text-slate-100"
            >
              <Gauge className="h-4 w-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              <span>Speaking Speed</span>
            </label>
            <span className="font-mono text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
              {draftRate.toFixed(2)}x
            </span>
          </div>

          <div className="space-y-1">
            <input
              id="voice-studio-speed-slider"
              type="range"
              min={0.7}
              max={1.1}
              step={0.05}
              value={draftRate}
              onChange={(e) => {
                setSaveFeedback(null);
                setDraftRate(Number(e.target.value));
              }}
              aria-label="Speaking speed slider"
              className="h-2 w-full cursor-pointer accent-emerald-700 dark:accent-emerald-500"
            />
            <div className="flex justify-between font-mono text-[11px] tabular-nums text-slate-400">
              <span>0.70x</span>
              <span>0.85x default</span>
              <span>1.10x</span>
            </div>
          </div>

          <div
            role="group"
            aria-label="Speaking speed presets"
            className="grid grid-cols-2 gap-2 sm:grid-cols-3"
          >
            {SPEECH_SPEED_PRESETS.map((preset) => {
              const active = Math.abs(draftRate - preset.rate) < 0.005;
              return (
                <button
                  key={preset.shortLabel}
                  type="button"
                  onClick={() => {
                    setSaveFeedback(null);
                    setDraftRate(preset.rate);
                  }}
                  aria-pressed={active}
                  className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                    active
                      ? 'border-emerald-600 bg-emerald-700 font-semibold text-white dark:border-emerald-500 dark:bg-emerald-600'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="truncate">{preset.label}</span>
                  <span className="ml-1 font-mono text-[11px] tabular-nums opacity-90">
                    {preset.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Preview Sentence Callout */}
      <div className="flex flex-col justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-900/50 sm:flex-row sm:items-center">
        <span className="text-slate-600 dark:text-slate-300">
          Sample sentence:{' '}
          <strong className="font-medium text-slate-900 dark:text-slate-100">
            &ldquo;{VOICE_PREVIEW_SAMPLE_SENTENCE}&rdquo;
          </strong>
        </span>
        <span className="shrink-0 text-[11px] text-slate-500 dark:text-slate-400">
          Voices depend on OS & browser packages
        </span>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200"
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </span>
          <button
            type="button"
            onClick={clearError}
            className="font-semibold underline hover:no-underline"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {/* Voice Library & Category Filters */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {categoryTabs.map((tab) => {
            const active = categoryFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id)}
                aria-pressed={active}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono text-[11px] tabular-nums opacity-85">
                  ({tab.count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Automatic Match Card */}
        <div
          className={`flex flex-col justify-between gap-3 rounded-xl border p-4 transition-colors sm:flex-row sm:items-center ${
            draftVoiceURI === null
              ? 'border-emerald-600 bg-emerald-50/50 dark:border-emerald-500 dark:bg-emerald-950/30'
              : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/30'
          }`}
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Automatic Best Match ({draftAccent === 'uk' ? 'en-GB' : 'en-US'})
              </span>
              {draftVoiceURI === null ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Selected</span>
                </span>
              ) : null}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Automatically selects the clearest available English voice matching your preferred{' '}
              {draftAccent === 'uk' ? 'British (en-GB)' : 'American (en-US)'} accent.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={!isSupported}
              onClick={() => handlePreviewVoice(null)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {isSpeaking && playbackMode === 'preview' && activePreviewVoiceId === 'system-default' ? (
                <>
                  <Square className="h-3 w-3 fill-current text-emerald-600" aria-hidden="true" />
                  <span>Stop</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3" aria-hidden="true" />
                  <span>Preview</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleSelectVoiceCard(null)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                draftVoiceURI === null
                  ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {draftVoiceURI === null ? 'Selected' : 'Use Automatic'}
            </button>
          </div>
        </div>

        {/* Detected Voice Cards */}
        {!isSupported ? null : filteredVoices.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-300">
            {counts.all === 0 ? (
              <div className="space-y-1.5">
                <p className="font-semibold text-slate-800 dark:text-slate-200">
                  No English voices were listed by this browser yet.
                </p>
                <p>
                  Available voices depend on your operating system, browser, and installed voice
                  packages. Click &ldquo;Refresh Voices&rdquo; or use &ldquo;Preview&rdquo; on
                  Automatic Best Match to test your device&apos;s default speech output.
                </p>
              </div>
            ) : (
              <p>
                No voices in this category were detected on your device. Select &ldquo;All
                English&rdquo; to preview all {counts.all} detected English voices.
              </p>
            )}
          </div>
        ) : groupedAllVoices &&
          (groupedAllVoices.female.length > 0 || groupedAllVoices.male.length > 0) ? (
          <div className="space-y-5">
            {groupedAllVoices.female.length > 0 ? (
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Female English Voices ({groupedAllVoices.female.length})
                </h3>
                <div className="grid gap-3 md:grid-cols-2">
                  {groupedAllVoices.female.map(renderVoiceCard)}
                </div>
              </div>
            ) : null}

            {groupedAllVoices.male.length > 0 ? (
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Male English Voices ({groupedAllVoices.male.length})
                </h3>
                <div className="grid gap-3 md:grid-cols-2">
                  {groupedAllVoices.male.map(renderVoiceCard)}
                </div>
              </div>
            ) : null}

            {groupedAllVoices.other.length > 0 ? (
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  English Voices (Gender Not Reported by Browser · {groupedAllVoices.other.length})
                </h3>
                <div className="grid gap-3 md:grid-cols-2">
                  {groupedAllVoices.other.map(renderVoiceCard)}
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">{filteredVoices.map(renderVoiceCard)}</div>
        )}
      </div>

      {/* Save & Reset Footer */}
      <div className="flex flex-col justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 sm:flex-row sm:items-center">
        <div className="text-xs">
          {saveFeedback ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{saveFeedback}</span>
            </span>
          ) : hasUnsavedChanges ? (
            <span className="font-medium text-amber-700 dark:text-amber-300">
              Staged changes ready. Click Save Selection to persist across refreshes.
            </span>
          ) : (
            <span className="text-slate-500 dark:text-slate-400">
              Saved voice and speed apply across all Vocabulary Speaker buttons.
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={isSaving}
            onClick={() => void handleResetDefault()}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset to Default</span>
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={() => void handleSaveSelection()}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-emerald-700 px-4 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isSaving ? 'Saving...' : 'Save Selection'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
