import { useCallback, useEffect, useSyncExternalStore } from 'react';
import {
  speechPronunciationController,
  type EnglishVoiceDescriptor,
} from '@/src/services/index.ts';
import type { AccentPreference } from '@/src/types/index.ts';

export function useSpeechPronunciation() {
  const snapshot = useSyncExternalStore(
    speechPronunciationController.subscribe,
    speechPronunciationController.getSnapshot,
    speechPronunciationController.getSnapshot
  );

  useEffect(() => {
    void speechPronunciationController.hydratePreferencesFromSettings();
  }, []);

  const speakWord = useCallback(
    (word: string, sourceId?: string, options?: { langOverride?: string; rate?: number }) => {
      return speechPronunciationController.speak(word, {
        sourceId,
        langOverride: options?.langOverride,
        rate: options?.rate,
      });
    },
    []
  );

  const speakBangla = useCallback(
    (text: string, sourceId?: string, rate?: number) => {
      return speechPronunciationController.speakBangla(text, { sourceId, rate });
    },
    []
  );

  const speakSequence = useCallback(
    (
      segments: readonly string[],
      options?: {
        sourceId?: string;
        accentOverride?: AccentPreference;
        langOverride?: string;
        rate?: number;
      }
    ) => {
      return speechPronunciationController.speakSequence(segments, options);
    },
    []
  );

  const previewVoice = useCallback(
    (
      voice: EnglishVoiceDescriptor | null,
      options?: { rate?: number; accentFallback?: AccentPreference }
    ) => {
      return speechPronunciationController.previewVoice(voice, options);
    },
    []
  );

  const pauseSpeaking = useCallback(() => {
    return speechPronunciationController.pause();
  }, []);

  const resumeSpeaking = useCallback(() => {
    return speechPronunciationController.resume();
  }, []);

  const replayListening = useCallback(() => {
    return speechPronunciationController.replayLastListening();
  }, []);

  const stopSpeaking = useCallback(() => {
    speechPronunciationController.stop();
  }, []);

  const stopIfSourceMatches = useCallback((sourceId: string) => {
    speechPronunciationController.stopIfSourceMatches(sourceId);
  }, []);

  const setAccent = useCallback(async (accent: AccentPreference) => {
    await speechPronunciationController.setPreferredAccent(accent);
  }, []);

  const setSpeechRate = useCallback(async (rate: number) => {
    await speechPronunciationController.setSpeechRate(rate);
  }, []);

  const selectVoice = useCallback(async (voice: EnglishVoiceDescriptor | null) => {
    await speechPronunciationController.selectVoice(voice);
  }, []);

  const saveVoicePreferences = useCallback(
    async (patch: {
      preferredAccent?: AccentPreference;
      preferredVoiceURI?: string | null;
      preferredVoiceName?: string | null;
      speechRate?: number;
    }) => {
      await speechPronunciationController.saveVoicePreferences(patch);
    },
    []
  );

  const resetToDefaultVoice = useCallback(async () => {
    await speechPronunciationController.resetToDefaultVoice();
  }, []);

  const refreshVoices = useCallback(() => {
    speechPronunciationController.refreshVoices();
  }, []);

  const clearError = useCallback(() => {
    speechPronunciationController.clearError();
  }, []);

  return {
    ...snapshot,
    speakWord,
    speakBangla,
    speakSequence,
    previewVoice,
    pauseSpeaking,
    resumeSpeaking,
    replayListening,
    stopSpeaking,
    stopIfSourceMatches,
    setAccent,
    setSpeechRate,
    selectVoice,
    saveVoicePreferences,
    resetToDefaultVoice,
    refreshVoices,
    clearError,
  };
}
