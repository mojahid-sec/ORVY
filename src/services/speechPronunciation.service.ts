import { DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import type { AccentPreference } from '@/src/types/index.ts';
import { getAppSettings, updateAppSettings } from './settings.service.ts';

export type VoiceAvailabilityStatus =
  | 'selected_voice'
  | 'exact'
  | 'fallback_english'
  | 'system_default'
  | 'unsupported';

export type VoiceGender = 'female' | 'male' | 'unknown';
export type VoiceAccentGroup = 'uk' | 'us' | 'other';

export interface SpeechVoiceLike {
  name: string;
  lang: string;
  voiceURI?: string;
  default?: boolean;
  localService?: boolean;
}

export interface EnglishVoiceDescriptor {
  id: string;
  voiceURI: string;
  name: string;
  lang: string;
  accentGroup: VoiceAccentGroup;
  accentName: string | null;
  accentLabel: string;
  gender: VoiceGender;
  isDefault: boolean;
  isLocalService: boolean;
  qualityScore: number;
  rawVoice: SpeechVoiceLike;
}

export interface VoiceResolution {
  preferredAccent: AccentPreference;
  preferredVoiceURI: string | null;
  preferredVoiceName: string | null;
  requestedLang: 'en-GB' | 'en-US';
  availability: VoiceAvailabilityStatus;
  selectedVoiceMissing: boolean;
  selectedVoice: SpeechVoiceLike | null;
  selectedVoiceId: string | null;
  selectedVoiceName: string | null;
  selectedVoiceLang: string | null;
  selectedVoiceGender: VoiceGender;
  hasUkVoice: boolean;
  hasUsVoice: boolean;
  englishVoiceCount: number;
  hasBanglaVoice: boolean;
  banglaVoiceCount: number;
  selectedBanglaVoiceName: string | null;
  selectedBanglaVoiceLang: string | null;
}

export interface SpeechPlaybackSnapshot {
  isSupported: boolean;
  isSpeaking: boolean;
  isPaused: boolean;
  canPauseResume: boolean;
  playbackMode: 'word' | 'preview' | 'listening' | null;
  activeWord: string | null;
  activePreviewVoiceId: string | null;
  activeSourceId: string | null;
  activeSegmentIndex: number | null;
  totalSegments: number;
  preferredAccent: AccentPreference;
  preferredVoiceURI: string | null;
  preferredVoiceName: string | null;
  speechRate: number;
  errorMessage: string | null;
  voicesLoaded: boolean;
  availableEnglishVoices: EnglishVoiceDescriptor[];
  availableBanglaVoices: SpeechVoiceLike[];
  voiceResolution: VoiceResolution;
}

export interface SpeechEngineAdapter {
  getVoices: () => readonly SpeechVoiceLike[];
  speak: (utterance: SpeechSynthesisUtterance) => void;
  cancel: () => void;
  pause?: () => void;
  resume?: () => void;
  isSpeaking?: () => boolean;
  isPending?: () => boolean;
  isPaused?: () => boolean;
  createUtterance: (text: string) => SpeechSynthesisUtterance;
  addVoicesChangedListener?: (listener: () => void) => () => void;
}

export interface SpeedPresetOption {
  rate: number;
  label: string;
  shortLabel: string;
}

export const SPEECH_SPEED_PRESETS: readonly SpeedPresetOption[] = [
  { rate: 0.7, label: 'Very Slow', shortLabel: '0.70x' },
  { rate: 0.8, label: 'Slow', shortLabel: '0.80x' },
  { rate: 0.85, label: 'Default (Learner)', shortLabel: '0.85x' },
  { rate: 0.9, label: 'Normal', shortLabel: '0.90x' },
  { rate: 1.0, label: 'Natural', shortLabel: '1.00x' },
  { rate: 1.1, label: 'Fast', shortLabel: '1.10x' },
] as const;

export const DEFAULT_SPEECH_RATE = 0.85;
export const VOICE_PREVIEW_SAMPLE_SENTENCE =
  "Hello! Welcome to ORVY. Let's learn English together. Practice every day and improve your English.";

const ACCENT_STORAGE_KEY = 'orvy:preferredAccent';
const VOICE_URI_STORAGE_KEY = 'orvy:preferredVoiceURI';
const VOICE_NAME_STORAGE_KEY = 'orvy:preferredVoiceName';
const SPEECH_RATE_STORAGE_KEY = 'orvy:speechRate';

const WORD_SAFETY_TIMEOUT_MS = 12000;
const PREVIEW_SAFETY_TIMEOUT_MS = 20000;

export const UNSUPPORTED_SPEECH_MESSAGE = {
  en: 'Audio pronunciation is not supported in your current browser.',
  bn: 'আপনার বর্তমান ব্রাউজারে অডিও উচ্চারণ সমর্থিত নয়।',
} as const;

// Only explicit metadata or well-documented official OS/browser voice catalog names
// are mapped to female/male. Ambiguous names remain 'unknown' so voices are never mislabeled.
const KNOWN_FEMALE_VOICE_NAMES = new Set([
  'samantha',
  'victoria',
  'karen',
  'moira',
  'tessa',
  'fiona',
  'serena',
  'kate',
  'martha',
  'catherine',
  'stephanie',
  'allison',
  'ava',
  'susan',
  'zoe',
  'nicky',
  'veena',
  'jenny',
  'aria',
  'libby',
  'sonia',
  'maisie',
  'hazel',
  'zira',
  'natasha',
  'clara',
  'molly',
  'sara',
  'emma',
  'amy',
  'joanna',
  'kendra',
  'kimberly',
  'salli',
  'ivy',
  'raveena',
  'sangeeta',
  'michelle',
  'ana',
  'neerja',
]);

const KNOWN_MALE_VOICE_NAMES = new Set([
  'daniel',
  'alex',
  'fred',
  'aaron',
  'arthur',
  'gordon',
  'oliver',
  'lee',
  'rishi',
  'guy',
  'ryan',
  'christopher',
  'eric',
  'steffan',
  'george',
  'david',
  'mark',
  'sean',
  'brian',
  'matthew',
  'justin',
  'joey',
  'russell',
  'andrew',
  'roger',
  'thomas',
  'william',
]);

export function isWebSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.speechSynthesis?.speak === 'function' &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

export function getVoiceUniqueId(voice: SpeechVoiceLike): string {
  const uri = voice.voiceURI?.trim();
  if (uri) {
    return uri;
  }
  return `${voice.name}::${voice.lang}`;
}

function normalizeLangTag(lang: string): string {
  return lang.trim().replace(/_/g, '-').toLowerCase();
}

export function containsBanglaScript(text: string): boolean {
  return /[\u0980-\u09FF]/.test(text);
}

export function isBanglaVoice(voice: SpeechVoiceLike): boolean {
  const norm = normalizeLangTag(voice.lang);
  return norm === 'bn' || norm.startsWith('bn-');
}

function getPlatformHints(): {
  isAndroid: boolean;
  isAppleMobile: boolean;
  isMobile: boolean;
} {
  if (typeof navigator === 'undefined') {
    return { isAndroid: false, isAppleMobile: false, isMobile: false };
  }
  const ua = navigator.userAgent || '';
  const platform = navigator.platform || '';
  const maxTouchPoints =
    typeof navigator.maxTouchPoints === 'number' ? navigator.maxTouchPoints : 0;
  const isAndroid = /android/i.test(ua);
  const isAppleMobile =
    /iPad|iPhone|iPod/i.test(ua) ||
    (platform === 'MacIntel' && maxTouchPoints > 1);
  return {
    isAndroid,
    isAppleMobile,
    isMobile: isAndroid || isAppleMobile || /mobile/i.test(ua),
  };
}

function isEnglishVoice(voice: SpeechVoiceLike): boolean {
  const norm = normalizeLangTag(voice.lang);
  return norm === 'en' || norm.startsWith('en-');
}

export function buildBanglaVoiceDescriptors(
  voices: readonly SpeechVoiceLike[]
): SpeechVoiceLike[] {
  const bangla = voices.filter(isBanglaVoice);
  return bangla.sort((a, b) => {
    const langA = normalizeLangTag(a.lang);
    const langB = normalizeLangTag(b.lang);
    const rankA = langA === 'bn-bd' || langA.startsWith('bn-bd-') ? 2 : langA === 'bn-in' || langA.startsWith('bn-in-') ? 1 : 0;
    const rankB = langB === 'bn-bd' || langB.startsWith('bn-bd-') ? 2 : langB === 'bn-in' || langB.startsWith('bn-in-') ? 1 : 0;
    if (rankB !== rankA) {
      return rankB - rankA;
    }
    const scoreDiff = computeVoiceQualityScore(b) - computeVoiceQualityScore(a);
    if (scoreDiff !== 0) {
      return scoreDiff;
    }
    return a.name.localeCompare(b.name);
  });
}

export function resolveBanglaVoice(
  voices: readonly SpeechVoiceLike[]
): SpeechVoiceLike | null {
  return buildBanglaVoiceDescriptors(voices)[0] ?? null;
}

export function classifyVoiceAccent(lang: string): {
  accentGroup: VoiceAccentGroup;
  accentName: string | null;
  accentLabel: string;
} {
  const norm = normalizeLangTag(lang);
  if (norm === 'en-gb' || norm.startsWith('en-gb-')) {
    return {
      accentGroup: 'uk',
      accentName: 'British English',
      accentLabel: `British (${lang})`,
    };
  }
  if (norm === 'en-us' || norm.startsWith('en-us-')) {
    return {
      accentGroup: 'us',
      accentName: 'American English',
      accentLabel: `American (${lang})`,
    };
  }
  if (norm === 'en-au' || norm.startsWith('en-au-')) {
    return {
      accentGroup: 'other',
      accentName: 'Australian English',
      accentLabel: `Australian (${lang})`,
    };
  }
  if (norm === 'en-ca' || norm.startsWith('en-ca-')) {
    return {
      accentGroup: 'other',
      accentName: 'Canadian English',
      accentLabel: `Canadian (${lang})`,
    };
  }
  if (norm === 'en-in' || norm.startsWith('en-in-')) {
    return {
      accentGroup: 'other',
      accentName: 'Indian English',
      accentLabel: `Indian English (${lang})`,
    };
  }
  if (norm === 'en-ie' || norm.startsWith('en-ie-')) {
    return {
      accentGroup: 'other',
      accentName: 'Irish English',
      accentLabel: `Irish (${lang})`,
    };
  }
  if (norm === 'en-nz' || norm.startsWith('en-nz-')) {
    return {
      accentGroup: 'other',
      accentName: 'New Zealand English',
      accentLabel: `New Zealand (${lang})`,
    };
  }
  if (norm === 'en-za' || norm.startsWith('en-za-')) {
    return {
      accentGroup: 'other',
      accentName: 'South African English',
      accentLabel: `South African (${lang})`,
    };
  }
  return {
    accentGroup: 'other',
    accentName: null,
    accentLabel: lang || 'English',
  };
}

export function detectReliableVoiceGender(voiceName: string): VoiceGender {
  const lower = voiceName.toLowerCase();

  if (/\b(female|woman|girl)\b/.test(lower)) {
    return 'female';
  }
  if (/\b(male|man|boy)\b/.test(lower)) {
    return 'male';
  }

  const tokens = lower
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  for (const token of tokens) {
    if (KNOWN_FEMALE_VOICE_NAMES.has(token)) {
      return 'female';
    }
    if (KNOWN_MALE_VOICE_NAMES.has(token)) {
      return 'male';
    }
  }

  return 'unknown';
}

export function computeVoiceQualityScore(voice: SpeechVoiceLike): number {
  const lower = voice.name.toLowerCase();
  let score = 0;

  if (/\b(natural|neural|online|premium|enhanced|studio|wavenet|siri)\b/.test(lower)) {
    score += 40;
  }
  if (lower.includes('google')) {
    score += 25;
  }
  if (/\b(microsoft|apple)\b/.test(lower)) {
    score += 12;
  }
  if (/\b(espeak|festival|mbrola|compact)\b/.test(lower)) {
    score -= 35;
  }
  if (voice.default) {
    score += 8;
  }
  if (voice.localService) {
    score += 4;
  }

  return score;
}

export function buildEnglishVoiceDescriptors(
  voices: readonly SpeechVoiceLike[]
): EnglishVoiceDescriptor[] {
  const english = voices.filter(isEnglishVoice);
  const seenIds = new Set<string>();
  const descriptors: EnglishVoiceDescriptor[] = [];

  for (const voice of english) {
    const id = getVoiceUniqueId(voice);
    if (seenIds.has(id)) {
      continue;
    }
    seenIds.add(id);

    const { accentGroup, accentName, accentLabel } = classifyVoiceAccent(voice.lang);
    descriptors.push({
      id,
      voiceURI: id,
      name: voice.name,
      lang: voice.lang,
      accentGroup,
      accentName,
      accentLabel,
      gender: detectReliableVoiceGender(voice.name),
      isDefault: Boolean(voice.default),
      isLocalService: Boolean(voice.localService),
      qualityScore: computeVoiceQualityScore(voice),
      rawVoice: voice,
    });
  }

  return descriptors.sort((a, b) => {
    if (b.qualityScore !== a.qualityScore) {
      return b.qualityScore - a.qualityScore;
    }
    if (a.isDefault !== b.isDefault) {
      return a.isDefault ? -1 : 1;
    }
    return a.name.localeCompare(b.name);
  });
}

export function resolveEnglishVoice(
  voices: readonly SpeechVoiceLike[],
  preferredAccent: AccentPreference,
  supported: boolean = isWebSpeechSupported(),
  preferredVoiceURI: string | null = null,
  preferredVoiceName: string | null = null
): VoiceResolution {
  const requestedLang: 'en-GB' | 'en-US' = preferredAccent === 'uk' ? 'en-GB' : 'en-US';
  const banglaVoices = supported ? buildBanglaVoiceDescriptors(voices) : [];
  const bestBanglaVoice = banglaVoices[0] ?? null;
  const banglaFields = {
    hasBanglaVoice: banglaVoices.length > 0,
    banglaVoiceCount: banglaVoices.length,
    selectedBanglaVoiceName: bestBanglaVoice?.name ?? null,
    selectedBanglaVoiceLang: bestBanglaVoice?.lang ?? null,
  };

  if (!supported) {
    return {
      preferredAccent,
      preferredVoiceURI,
      preferredVoiceName,
      requestedLang,
      availability: 'unsupported',
      selectedVoiceMissing: false,
      selectedVoice: null,
      selectedVoiceId: null,
      selectedVoiceName: null,
      selectedVoiceLang: null,
      selectedVoiceGender: 'unknown',
      hasUkVoice: false,
      hasUsVoice: false,
      englishVoiceCount: 0,
      ...banglaFields,
    };
  }

  const descriptors = buildEnglishVoiceDescriptors(voices);
  const ukVoices = descriptors.filter((v) => v.accentGroup === 'uk');
  const usVoices = descriptors.filter((v) => v.accentGroup === 'us');

  let selectedVoiceMissing = false;

  if (preferredVoiceURI) {
    const matchedByUri =
      descriptors.find((v) => v.id === preferredVoiceURI) ??
      (preferredVoiceName
        ? descriptors.find((v) => v.name === preferredVoiceName)
        : undefined);

    if (matchedByUri) {
      return {
        preferredAccent,
        preferredVoiceURI,
        preferredVoiceName,
        requestedLang,
        availability: 'selected_voice',
        selectedVoiceMissing: false,
        selectedVoice: matchedByUri.rawVoice,
        selectedVoiceId: matchedByUri.id,
        selectedVoiceName: matchedByUri.name,
        selectedVoiceLang: matchedByUri.lang,
        selectedVoiceGender: matchedByUri.gender,
        hasUkVoice: ukVoices.length > 0,
        hasUsVoice: usVoices.length > 0,
        englishVoiceCount: descriptors.length,
        ...banglaFields,
      };
    }

    selectedVoiceMissing = true;
  }

  const exactCandidates = preferredAccent === 'uk' ? ukVoices : usVoices;
  const exactMatch = exactCandidates[0] ?? null;

  if (exactMatch) {
    return {
      preferredAccent,
      preferredVoiceURI,
      preferredVoiceName,
      requestedLang,
      availability: 'exact',
      selectedVoiceMissing,
      selectedVoice: exactMatch.rawVoice,
      selectedVoiceId: exactMatch.id,
      selectedVoiceName: exactMatch.name,
      selectedVoiceLang: exactMatch.lang,
      selectedVoiceGender: exactMatch.gender,
      hasUkVoice: ukVoices.length > 0,
      hasUsVoice: usVoices.length > 0,
      englishVoiceCount: descriptors.length,
      ...banglaFields,
    };
  }

  const fallbackPool =
    preferredAccent === 'uk'
      ? [...usVoices, ...descriptors]
      : [...ukVoices, ...descriptors];
  const fallbackMatch = fallbackPool[0] ?? null;

  if (fallbackMatch) {
    return {
      preferredAccent,
      preferredVoiceURI,
      preferredVoiceName,
      requestedLang,
      availability: 'fallback_english',
      selectedVoiceMissing,
      selectedVoice: fallbackMatch.rawVoice,
      selectedVoiceId: fallbackMatch.id,
      selectedVoiceName: fallbackMatch.name,
      selectedVoiceLang: fallbackMatch.lang,
      selectedVoiceGender: fallbackMatch.gender,
      hasUkVoice: ukVoices.length > 0,
      hasUsVoice: usVoices.length > 0,
      englishVoiceCount: descriptors.length,
      ...banglaFields,
    };
  }

  return {
    preferredAccent,
    preferredVoiceURI,
    preferredVoiceName,
    requestedLang,
    availability: 'system_default',
    selectedVoiceMissing,
    selectedVoice: null,
    selectedVoiceId: null,
    selectedVoiceName: null,
    selectedVoiceLang: null,
    selectedVoiceGender: 'unknown',
    hasUkVoice: false,
    hasUsVoice: false,
    englishVoiceCount: 0,
    ...banglaFields,
  };
}

export function normalizeSpeechRate(rate: number | undefined | null): number {
  if (typeof rate !== 'number' || Number.isNaN(rate)) {
    return DEFAULT_SPEECH_RATE;
  }
  const clamped = Math.min(1.5, Math.max(0.5, rate));
  return Math.round(clamped * 100) / 100;
}

function readCachedAccent(): AccentPreference {
  if (typeof window === 'undefined') {
    return 'us';
  }
  try {
    const raw = window.localStorage.getItem(ACCENT_STORAGE_KEY);
    return raw === 'uk' || raw === 'us' ? raw : 'us';
  } catch {
    return 'us';
  }
}

function readCachedVoiceURI(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(VOICE_URI_STORAGE_KEY);
    return raw && raw.trim().length > 0 ? raw : null;
  } catch {
    return null;
  }
}

function readCachedVoiceName(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(VOICE_NAME_STORAGE_KEY);
    return raw && raw.trim().length > 0 ? raw : null;
  } catch {
    return null;
  }
}

function readCachedSpeechRate(): number {
  if (typeof window === 'undefined') {
    return DEFAULT_SPEECH_RATE;
  }
  try {
    const raw = window.localStorage.getItem(SPEECH_RATE_STORAGE_KEY);
    if (!raw) {
      return DEFAULT_SPEECH_RATE;
    }
    return normalizeSpeechRate(Number(raw));
  } catch {
    return DEFAULT_SPEECH_RATE;
  }
}

function writeCachedVoicePreferences(prefs: {
  preferredAccent: AccentPreference;
  preferredVoiceURI: string | null;
  preferredVoiceName: string | null;
  speechRate: number;
}): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(ACCENT_STORAGE_KEY, prefs.preferredAccent);
    if (prefs.preferredVoiceURI) {
      window.localStorage.setItem(VOICE_URI_STORAGE_KEY, prefs.preferredVoiceURI);
    } else {
      window.localStorage.removeItem(VOICE_URI_STORAGE_KEY);
    }
    if (prefs.preferredVoiceName) {
      window.localStorage.setItem(VOICE_NAME_STORAGE_KEY, prefs.preferredVoiceName);
    } else {
      window.localStorage.removeItem(VOICE_NAME_STORAGE_KEY);
    }
    window.localStorage.setItem(SPEECH_RATE_STORAGE_KEY, String(prefs.speechRate));
  } catch {
    // Ignore storage errors in restricted environments.
  }
}

function createBrowserSpeechAdapter(): SpeechEngineAdapter | null {
  if (!isWebSpeechSupported()) {
    return null;
  }

  const synth = window.speechSynthesis;
  return {
    getVoices: () => {
      try {
        return synth.getVoices();
      } catch {
        return [];
      }
    },
    speak: (utterance) => {
      synth.speak(utterance);
    },
    cancel: () => {
      synth.cancel();
    },
    pause: typeof synth.pause === 'function' ? () => synth.pause() : undefined,
    resume: typeof synth.resume === 'function' ? () => synth.resume() : undefined,
    isSpeaking: () => Boolean(synth.speaking),
    isPending: () => Boolean(synth.pending),
    isPaused: () => Boolean(synth.paused),
    createUtterance: (text) => new window.SpeechSynthesisUtterance(text),
    addVoicesChangedListener: (listener) => {
      if (typeof synth.addEventListener === 'function') {
        synth.addEventListener('voiceschanged', listener);
        return () => synth.removeEventListener('voiceschanged', listener);
      }
      const prev = synth.onvoiceschanged;
      synth.onvoiceschanged = listener;
      return () => {
        if (synth.onvoiceschanged === listener) {
          synth.onvoiceschanged = prev ?? null;
        }
      };
    },
  };
}

export class SpeechPronunciationController {
  private adapter: SpeechEngineAdapter | null;
  private supported: boolean;
  private listeners = new Set<() => void>();
  private currentToken = 0;
  private safetyTimer: ReturnType<typeof setTimeout> | null = null;
  private pendingStartTimer: ReturnType<typeof setTimeout> | null = null;
  private keepAliveTimer: ReturnType<typeof setInterval> | null = null;
  private activeUtterance: SpeechSynthesisUtterance | null = null;
  private voicesCleanup: (() => void) | null = null;
  private lifecycleCleanup: (() => void) | null = null;
  private retryTimers: ReturnType<typeof setTimeout>[] = [];
  private hydratedFromDb = false;
  private hydratingPromise: Promise<void> | null = null;
  private activeSequenceSegments: string[] = [];
  private activeSequenceIndex = 0;
  private activeSequenceSourceId: string | null = null;
  private activeSequenceAccentOverride: AccentPreference | undefined;
  private activeSequenceLangOverride: string | undefined;
  private activeSequenceRate: number | undefined;
  private activeUtteranceTimeoutMs = WORD_SAFETY_TIMEOUT_MS;
  private lastListeningRequest: {
    segments: string[];
    sourceId: string;
    accentOverride?: AccentPreference;
    langOverride?: string;
    rate?: number;
  } | null = null;
  private snapshot: SpeechPlaybackSnapshot;

  constructor(adapter?: SpeechEngineAdapter | null) {
    if (adapter === undefined) {
      this.adapter = createBrowserSpeechAdapter();
      this.supported = this.adapter !== null;
    } else {
      this.adapter = adapter;
      this.supported = adapter !== null;
    }

    const initialAccent = readCachedAccent();
    const initialVoiceURI = readCachedVoiceURI();
    const initialVoiceName = readCachedVoiceName();
    const initialRate = readCachedSpeechRate();
    const initialVoices = this.adapter ? this.adapter.getVoices() : [];
    const availableEnglishVoices = buildEnglishVoiceDescriptors(initialVoices);
    const availableBanglaVoices = buildBanglaVoiceDescriptors(initialVoices);
    const resolution = resolveEnglishVoice(
      initialVoices,
      initialAccent,
      this.supported,
      initialVoiceURI,
      initialVoiceName
    );

    this.snapshot = {
      isSupported: this.supported,
      isSpeaking: false,
      isPaused: false,
      canPauseResume: this.supported,
      playbackMode: null,
      activeWord: null,
      activePreviewVoiceId: null,
      activeSourceId: null,
      activeSegmentIndex: null,
      totalSegments: 0,
      preferredAccent: initialAccent,
      preferredVoiceURI: initialVoiceURI,
      preferredVoiceName: initialVoiceName,
      speechRate: initialRate,
      errorMessage: null,
      voicesLoaded: initialVoices.length > 0,
      availableEnglishVoices,
      availableBanglaVoices,
      voiceResolution: resolution,
    };

    if (this.adapter?.addVoicesChangedListener) {
      this.voicesCleanup = this.adapter.addVoicesChangedListener(() => {
        this.refreshVoices();
      });
    }

    if (this.supported && initialVoices.length === 0) {
      for (const delay of [250, 1000, 2500, 5000]) {
        const timer = setTimeout(() => {
          this.refreshVoices();
        }, delay);
        this.retryTimers.push(timer);
      }
    }

    if (typeof window !== 'undefined' && typeof document !== 'undefined' && adapter === undefined) {
      const handlePageHide = () => {
        this.stop();
      };
      const handleVisibilityChange = () => {
        if (document.hidden && (this.snapshot.isSpeaking || this.pendingStartTimer !== null)) {
          this.stop();
        }
      };
      window.addEventListener('pagehide', handlePageHide);
      document.addEventListener('visibilitychange', handleVisibilityChange);
      this.lifecycleCleanup = () => {
        window.removeEventListener('pagehide', handlePageHide);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      };
    }
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  private clearSafetyTimer(): void {
    if (this.safetyTimer !== null) {
      clearTimeout(this.safetyTimer);
      this.safetyTimer = null;
    }
  }

  private clearPendingStartTimer(): void {
    if (this.pendingStartTimer !== null) {
      clearTimeout(this.pendingStartTimer);
      this.pendingStartTimer = null;
    }
  }

  private clearKeepAliveTimer(): void {
    if (this.keepAliveTimer !== null) {
      clearInterval(this.keepAliveTimer);
      this.keepAliveTimer = null;
    }
  }

  private clearActiveUtteranceHandlers(): void {
    if (this.activeUtterance) {
      this.activeUtterance.onend = null;
      this.activeUtterance.onerror = null;
      this.activeUtterance = null;
    }
  }

  private resetPlaybackSnapshot(errorMessage?: string | null): void {
    this.snapshot = {
      ...this.snapshot,
      isSpeaking: false,
      isPaused: false,
      playbackMode: null,
      activeWord: null,
      activePreviewVoiceId: null,
      activeSourceId: null,
      activeSegmentIndex: null,
      totalSegments: 0,
      ...(errorMessage !== undefined ? { errorMessage } : {}),
    };
    this.emit();
  }

  private startDesktopKeepAlive(token: number, mode: 'word' | 'preview' | 'listening'): void {
    this.clearKeepAliveTimer();
    const { isMobile } = getPlatformHints();
    if (isMobile || mode === 'word' || !this.adapter?.pause || !this.adapter?.resume) {
      return;
    }
    this.keepAliveTimer = setInterval(() => {
      if (
        token !== this.currentToken ||
        !this.snapshot.isSpeaking ||
        this.snapshot.isPaused ||
        !this.activeUtterance ||
        !this.adapter
      ) {
        this.clearKeepAliveTimer();
        return;
      }
      const speakingNow = this.adapter.isSpeaking ? this.adapter.isSpeaking() : false;
      const pausedNow = this.adapter.isPaused ? this.adapter.isPaused() : false;
      if (speakingNow && !pausedNow) {
        try {
          this.adapter.pause?.();
          this.adapter.resume?.();
        } catch {
          this.clearKeepAliveTimer();
        }
      }
    }, 10000);
  }

  getSnapshot = (): SpeechPlaybackSnapshot => this.snapshot;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private clearRetryTimers(): void {
    for (const timer of this.retryTimers) {
      clearTimeout(timer);
    }
    this.retryTimers = [];
  }

  refreshVoices(): void {
    const voices = this.adapter ? this.adapter.getVoices() : [];
    if (voices.length > 0) {
      this.clearRetryTimers();
    }
    const availableEnglishVoices = buildEnglishVoiceDescriptors(voices);
    const availableBanglaVoices = buildBanglaVoiceDescriptors(voices);
    const voiceResolution = resolveEnglishVoice(
      voices,
      this.snapshot.preferredAccent,
      this.supported,
      this.snapshot.preferredVoiceURI,
      this.snapshot.preferredVoiceName
    );
    this.snapshot = {
      ...this.snapshot,
      voicesLoaded: voices.length > 0,
      availableEnglishVoices,
      availableBanglaVoices,
      voiceResolution,
    };
    this.emit();
  }

  async hydratePreferencesFromSettings(userId: string = DEFAULT_LOCAL_USER_ID): Promise<void> {
    if (this.hydratedFromDb) {
      return;
    }
    if (this.hydratingPromise) {
      return this.hydratingPromise;
    }
    this.hydratingPromise = (async () => {
      try {
        const settings = await getAppSettings(userId);
        const nextAccent = settings.preferredAccent;
        const nextVoiceURI = settings.preferredVoiceURI ?? null;
        const nextVoiceName = settings.preferredVoiceName ?? null;
        const nextRate = normalizeSpeechRate(settings.speechRate);

        writeCachedVoicePreferences({
          preferredAccent: nextAccent,
          preferredVoiceURI: nextVoiceURI,
          preferredVoiceName: nextVoiceName,
          speechRate: nextRate,
        });

        const voices = this.adapter ? this.adapter.getVoices() : [];
        const availableEnglishVoices = buildEnglishVoiceDescriptors(voices);
        const availableBanglaVoices = buildBanglaVoiceDescriptors(voices);
        const voiceResolution = resolveEnglishVoice(
          voices,
          nextAccent,
          this.supported,
          nextVoiceURI,
          nextVoiceName
        );

        this.hydratedFromDb = true;
        this.snapshot = {
          ...this.snapshot,
          preferredAccent: nextAccent,
          preferredVoiceURI: nextVoiceURI,
          preferredVoiceName: nextVoiceName,
          speechRate: nextRate,
          availableEnglishVoices,
          availableBanglaVoices,
          voiceResolution,
        };
        this.emit();
      } catch {
        // Keep cached preferences and allow retry on next mount/call if IndexedDB wasn't ready.
        this.hydratedFromDb = false;
      } finally {
        this.hydratingPromise = null;
      }
    })();
    return this.hydratingPromise;
  }

  async saveVoicePreferences(
    patch: {
      preferredAccent?: AccentPreference;
      preferredVoiceURI?: string | null;
      preferredVoiceName?: string | null;
      speechRate?: number;
    },
    userId: string = DEFAULT_LOCAL_USER_ID
  ): Promise<void> {
    const nextAccent = patch.preferredAccent ?? this.snapshot.preferredAccent;
    const nextVoiceURI =
      patch.preferredVoiceURI !== undefined
        ? patch.preferredVoiceURI
        : this.snapshot.preferredVoiceURI;
    const nextVoiceName =
      patch.preferredVoiceName !== undefined
        ? patch.preferredVoiceName
        : this.snapshot.preferredVoiceName;
    const nextRate =
      patch.speechRate !== undefined
        ? normalizeSpeechRate(patch.speechRate)
        : this.snapshot.speechRate;

    writeCachedVoicePreferences({
      preferredAccent: nextAccent,
      preferredVoiceURI: nextVoiceURI,
      preferredVoiceName: nextVoiceName,
      speechRate: nextRate,
    });

    const voices = this.adapter ? this.adapter.getVoices() : [];
    const availableEnglishVoices = buildEnglishVoiceDescriptors(voices);
    const availableBanglaVoices = buildBanglaVoiceDescriptors(voices);
    const voiceResolution = resolveEnglishVoice(
      voices,
      nextAccent,
      this.supported,
      nextVoiceURI,
      nextVoiceName
    );

    this.snapshot = {
      ...this.snapshot,
      preferredAccent: nextAccent,
      preferredVoiceURI: nextVoiceURI,
      preferredVoiceName: nextVoiceName,
      speechRate: nextRate,
      availableEnglishVoices,
      availableBanglaVoices,
      voiceResolution,
    };
    this.emit();

    try {
      await updateAppSettings(
        {
          preferredAccent: nextAccent,
          preferredVoiceURI: nextVoiceURI,
          preferredVoiceName: nextVoiceName,
          speechRate: nextRate,
        },
        userId
      );
    } catch {
      // LocalStorage preferences remain saved even if IndexedDB write fails.
    }
  }

  async setPreferredAccent(
    accent: AccentPreference,
    userId: string = DEFAULT_LOCAL_USER_ID
  ): Promise<void> {
    // If the user explicitly saved a voice from a different accent group,
    // switching accent in Vocabulary Explorer clears the conflicting voice override
    // so the newly requested accent takes effect immediately.
    const currentVoice = this.snapshot.availableEnglishVoices.find(
      (v) => v.id === this.snapshot.preferredVoiceURI
    );
    const shouldClearExplicitVoice =
      Boolean(this.snapshot.preferredVoiceURI) &&
      (!currentVoice || currentVoice.accentGroup !== accent);

    await this.saveVoicePreferences(
      {
        preferredAccent: accent,
        ...(shouldClearExplicitVoice
          ? { preferredVoiceURI: null, preferredVoiceName: null }
          : {}),
      },
      userId
    );
  }

  async setSpeechRate(
    rate: number,
    userId: string = DEFAULT_LOCAL_USER_ID
  ): Promise<void> {
    await this.saveVoicePreferences({ speechRate: rate }, userId);
  }

  async selectVoice(
    voice: EnglishVoiceDescriptor | null,
    userId: string = DEFAULT_LOCAL_USER_ID
  ): Promise<void> {
    if (!voice) {
      await this.saveVoicePreferences(
        {
          preferredVoiceURI: null,
          preferredVoiceName: null,
        },
        userId
      );
      return;
    }

    const nextAccent: AccentPreference =
      voice.accentGroup === 'uk'
        ? 'uk'
        : voice.accentGroup === 'us'
          ? 'us'
          : this.snapshot.preferredAccent;

    await this.saveVoicePreferences(
      {
        preferredAccent: nextAccent,
        preferredVoiceURI: voice.id,
        preferredVoiceName: voice.name,
      },
      userId
    );
  }

  async resetToDefaultVoice(userId: string = DEFAULT_LOCAL_USER_ID): Promise<void> {
    await this.saveVoicePreferences(
      {
        preferredAccent: 'us',
        preferredVoiceURI: null,
        preferredVoiceName: null,
        speechRate: DEFAULT_SPEECH_RATE,
      },
      userId
    );
  }

  stop(): void {
    this.currentToken += 1;
    this.clearPendingStartTimer();
    this.clearKeepAliveTimer();
    this.clearSafetyTimer();
    this.clearActiveUtteranceHandlers();
    this.activeSequenceSegments = [];
    this.activeSequenceIndex = 0;
    this.activeSequenceSourceId = null;

    if (this.adapter) {
      try {
        this.adapter.cancel();
      } catch {
        // Ignore browser speech cancel errors.
      }
    }

    if (
      this.snapshot.isSpeaking ||
      this.snapshot.isPaused ||
      this.snapshot.playbackMode !== null ||
      this.snapshot.activeWord !== null ||
      this.snapshot.activePreviewVoiceId !== null ||
      this.snapshot.activeSourceId !== null ||
      this.snapshot.activeSegmentIndex !== null
    ) {
      this.resetPlaybackSnapshot();
    }
  }

  stopIfSourceMatches(sourceId: string): void {
    if (this.snapshot.activeSourceId === sourceId) {
      this.stop();
    }
  }

  pause(): boolean {
    if (!this.supported || !this.adapter || !this.snapshot.isSpeaking || this.snapshot.isPaused) {
      return false;
    }

    this.clearSafetyTimer();
    this.clearKeepAliveTimer();

    const { isAndroid } = getPlatformHints();

    // On Android Chrome, native speechSynthesis.pause() frequently stalls or breaks playback.
    // Use segment-boundary pause fallback for multi-segment listening whenever available.
    if (
      isAndroid &&
      this.snapshot.playbackMode === 'listening' &&
      this.activeSequenceSegments.length > 0
    ) {
      this.currentToken += 1;
      this.clearPendingStartTimer();
      this.clearActiveUtteranceHandlers();
      try {
        this.adapter.cancel();
      } catch {
        // Ignore cancel errors during fallback pause.
      }
      this.snapshot = {
        ...this.snapshot,
        isSpeaking: true,
        isPaused: true,
      };
      this.emit();
      return true;
    }

    if (!isAndroid && typeof this.adapter.pause === 'function') {
      try {
        this.adapter.pause();
        this.snapshot = {
          ...this.snapshot,
          isPaused: true,
        };
        this.emit();
        return true;
      } catch {
        // Fall through to segment-boundary pause fallback if native pause throws.
      }
    }

    if (this.snapshot.playbackMode === 'listening' && this.activeSequenceSegments.length > 0) {
      this.currentToken += 1;
      this.clearPendingStartTimer();
      this.clearActiveUtteranceHandlers();
      try {
        this.adapter.cancel();
      } catch {
        // Ignore cancel errors during fallback pause.
      }
      this.snapshot = {
        ...this.snapshot,
        isSpeaking: true,
        isPaused: true,
      };
      this.emit();
      return true;
    }

    return false;
  }

  resume(): boolean {
    if (!this.supported || !this.adapter || !this.snapshot.isPaused) {
      return false;
    }

    const { isAndroid } = getPlatformHints();

    if (!isAndroid && typeof this.adapter.resume === 'function' && this.activeUtterance) {
      try {
        this.snapshot = {
          ...this.snapshot,
          isPaused: false,
        };
        this.emit();

        const token = this.currentToken;
        this.safetyTimer = setTimeout(() => {
          if (token !== this.currentToken) {
            return;
          }
          this.stop();
        }, this.activeUtteranceTimeoutMs);

        if (this.snapshot.playbackMode) {
          this.startDesktopKeepAlive(token, this.snapshot.playbackMode);
        }

        this.adapter.resume();
        return true;
      } catch {
        // Fall back to re-speaking current segment below.
      }
    }

    if (this.snapshot.playbackMode === 'listening' && this.activeSequenceSegments.length > 0) {
      this.currentToken += 1;
      const token = this.currentToken;
      return this.speakSequenceStep(this.activeSequenceIndex, token, false);
    }

    return false;
  }

  replayLastListening(): boolean {
    if (!this.lastListeningRequest) {
      return false;
    }
    return this.speakSequence(this.lastListeningRequest.segments, {
      sourceId: this.lastListeningRequest.sourceId,
      accentOverride: this.lastListeningRequest.accentOverride,
      rate: this.lastListeningRequest.rate,
    });
  }

  clearError(): void {
    if (this.snapshot.errorMessage !== null) {
      this.snapshot = {
        ...this.snapshot,
        errorMessage: null,
      };
      this.emit();
    }
  }

  private startUtterance(params: {
    text: string;
    voice: SpeechVoiceLike | null;
    lang: string;
    rate: number;
    mode: 'word' | 'preview' | 'listening';
    activeWord: string | null;
    activePreviewVoiceId: string | null;
    activeSourceId: string | null;
    activeSegmentIndex: number | null;
    totalSegments: number;
    timeoutMs: number;
    resolution: VoiceResolution;
    voicesLoaded: boolean;
    availableEnglishVoices: EnglishVoiceDescriptor[];
    availableBanglaVoices: SpeechVoiceLike[];
    preserveToken?: number;
    skipCancelIfIdle?: boolean;
    onSegmentComplete?: () => void;
  }): boolean {
    if (!this.supported || !this.adapter) {
      this.resetPlaybackSnapshot(`${UNSUPPORTED_SPEECH_MESSAGE.en} ${UNSUPPORTED_SPEECH_MESSAGE.bn}`);
      return false;
    }

    this.clearPendingStartTimer();
    this.clearKeepAliveTimer();
    this.clearSafetyTimer();

    const hadActiveUtterance = this.activeUtterance !== null;
    const engineSpeaking = this.adapter.isSpeaking ? this.adapter.isSpeaking() : false;
    const enginePending = this.adapter.isPending ? this.adapter.isPending() : false;
    const enginePaused = this.adapter.isPaused ? this.adapter.isPaused() : false;
    const shouldCancelBeforeSpeak =
      hadActiveUtterance ||
      this.snapshot.isSpeaking ||
      engineSpeaking ||
      enginePending ||
      enginePaused;

    this.clearActiveUtteranceHandlers();

    let token: number;
    if (params.preserveToken !== undefined) {
      token = params.preserveToken;
    } else {
      this.activeSequenceSegments = [];
      this.activeSequenceIndex = 0;
      this.activeSequenceSourceId = null;
      this.activeSequenceLangOverride = undefined;
      this.currentToken += 1;
      token = this.currentToken;
    }

    this.activeUtteranceTimeoutMs = params.timeoutMs;

    const needsDeferredSpeak =
      shouldCancelBeforeSpeak &&
      !params.skipCancelIfIdle &&
      !getPlatformHints().isAppleMobile;

    if (shouldCancelBeforeSpeak && !params.skipCancelIfIdle) {
      try {
        this.adapter.cancel();
      } catch {
        // Ignore cancel errors before starting fresh utterance.
      }
    }

    try {
      const utterance = this.adapter.createUtterance(params.text);
      if (params.voice) {
        utterance.voice = params.voice as SpeechSynthesisVoice;
        utterance.lang = params.voice.lang || params.lang;
      } else {
        utterance.lang = params.lang;
      }
      utterance.rate = normalizeSpeechRate(params.rate);
      utterance.pitch = 1;
      utterance.volume = 1;

      utterance.onend = () => {
        if (token !== this.currentToken) {
          return;
        }
        this.clearSafetyTimer();
        this.clearKeepAliveTimer();
        this.activeUtterance = null;
        if (params.onSegmentComplete) {
          params.onSegmentComplete();
          return;
        }
        this.resetPlaybackSnapshot();
      };

      utterance.onerror = (event: Event) => {
        if (token !== this.currentToken) {
          return;
        }
        const errorCode =
          typeof event === 'object' && event !== null && 'error' in event
            ? String((event as { error?: unknown }).error)
            : '';

        this.clearSafetyTimer();
        this.clearKeepAliveTimer();
        this.activeUtterance = null;
        this.activeSequenceSegments = [];

        if (errorCode === 'canceled' || errorCode === 'interrupted') {
          // External cancellation (OS call, lock screen, audio focus loss) — clear UI state so Stop never sticks.
          this.resetPlaybackSnapshot();
          return;
        }

        if (errorCode === 'not-allowed') {
          this.resetPlaybackSnapshot(
            'Tap the Listen button to allow audio playback in your browser.'
          );
          return;
        }

        if (
          errorCode === 'language-unavailable' ||
          errorCode === 'voice-unavailable' ||
          errorCode === 'synthesis-unavailable'
        ) {
          const isBangla = normalizeLangTag(params.lang).startsWith('bn');
          this.resetPlaybackSnapshot(
            isBangla
              ? 'Your device or browser does not have a Bangla speech voice installed right now.'
              : 'Selected voice is unavailable on this browser right now. Try refreshing voices or switching to Automatic.'
          );
          return;
        }

        this.resetPlaybackSnapshot(
          'Could not play pronunciation with the browser speech engine. Check device audio or available voices.'
        );
      };

      this.activeUtterance = utterance;
      this.snapshot = {
        ...this.snapshot,
        isSpeaking: true,
        isPaused: false,
        playbackMode: params.mode,
        activeWord: params.activeWord,
        activePreviewVoiceId: params.activePreviewVoiceId,
        activeSourceId: params.activeSourceId,
        activeSegmentIndex: params.activeSegmentIndex,
        totalSegments: params.totalSegments,
        errorMessage: null,
        voicesLoaded: params.voicesLoaded,
        availableEnglishVoices: params.availableEnglishVoices,
        availableBanglaVoices: params.availableBanglaVoices,
        voiceResolution: params.resolution,
      };
      this.emit();

      const dispatchSpeak = () => {
        if (token !== this.currentToken || !this.adapter) {
          return;
        }
        try {
          if (this.adapter.isPaused?.()) {
            this.adapter.resume?.();
          }
          this.safetyTimer = setTimeout(() => {
            if (token !== this.currentToken) {
              return;
            }
            this.clearKeepAliveTimer();
            this.activeUtterance = null;
            if (params.onSegmentComplete) {
              params.onSegmentComplete();
              return;
            }
            this.resetPlaybackSnapshot();
          }, params.timeoutMs);

          this.startDesktopKeepAlive(token, params.mode);
          this.adapter.speak(utterance);
        } catch {
          this.clearSafetyTimer();
          this.clearKeepAliveTimer();
          this.activeUtterance = null;
          this.activeSequenceSegments = [];
          this.resetPlaybackSnapshot(
            'Browser speech synthesis could not start playback for this audio request.'
          );
        }
      };

      if (needsDeferredSpeak) {
        // Give Chromium a brief tick after cancel() so the new utterance is not swallowed.
        this.pendingStartTimer = setTimeout(() => {
          this.pendingStartTimer = null;
          dispatchSpeak();
        }, 60);
      } else {
        // Idle (or iOS WebKit): call speak() synchronously inside the user gesture handler.
        dispatchSpeak();
      }
      return true;
    } catch {
      this.clearSafetyTimer();
      this.clearKeepAliveTimer();
      this.clearPendingStartTimer();
      this.activeUtterance = null;
      this.activeSequenceSegments = [];
      this.resetPlaybackSnapshot(
        'Browser speech synthesis could not start playback for this audio request.'
      );
      return false;
    }
  }

  private speakSequenceStep(
    segmentIndex: number,
    token: number,
    fromNaturalEnd: boolean = false
  ): boolean {
    const segmentText = this.activeSequenceSegments[segmentIndex];
    if (!segmentText || token !== this.currentToken) {
      return false;
    }

    this.activeSequenceIndex = segmentIndex;
    const accent = this.activeSequenceAccentOverride ?? this.snapshot.preferredAccent;
    const rate = this.activeSequenceRate ?? this.snapshot.speechRate;
    const voices = this.adapter ? this.adapter.getVoices() : [];
    const availableEnglishVoices = buildEnglishVoiceDescriptors(voices);
    const availableBanglaVoices = buildBanglaVoiceDescriptors(voices);
    const resolution = resolveEnglishVoice(
      voices,
      accent,
      this.supported,
      this.activeSequenceAccentOverride ? null : this.snapshot.preferredVoiceURI,
      this.activeSequenceAccentOverride ? null : this.snapshot.preferredVoiceName
    );

    const useBangla =
      normalizeLangTag(this.activeSequenceLangOverride ?? '').startsWith('bn') ||
      (!this.activeSequenceLangOverride &&
        !this.activeSequenceAccentOverride &&
        containsBanglaScript(segmentText));

    const banglaVoice = useBangla ? resolveBanglaVoice(voices) : null;
    const targetVoice = useBangla ? banglaVoice : resolution.selectedVoice;
    const targetLang = useBangla
      ? banglaVoice?.lang || this.activeSequenceLangOverride || 'bn-BD'
      : this.activeSequenceLangOverride ||
        resolution.selectedVoice?.lang ||
        resolution.requestedLang;

    const estimatedMs = Math.max(18000, Math.round((segmentText.length * 95) / Math.max(0.5, rate)));

    return this.startUtterance({
      text: segmentText,
      voice: targetVoice,
      lang: targetLang,
      rate,
      mode: 'listening',
      activeWord: null,
      activePreviewVoiceId: null,
      activeSourceId: this.activeSequenceSourceId,
      activeSegmentIndex: segmentIndex,
      totalSegments: this.activeSequenceSegments.length,
      timeoutMs: estimatedMs,
      resolution,
      voicesLoaded: voices.length > 0,
      availableEnglishVoices,
      availableBanglaVoices,
      preserveToken: token,
      skipCancelIfIdle: fromNaturalEnd,
      onSegmentComplete: () => {
        if (token !== this.currentToken || this.snapshot.isPaused) {
          return;
        }
        const nextIndex = segmentIndex + 1;
        if (nextIndex < this.activeSequenceSegments.length) {
          this.speakSequenceStep(nextIndex, token, true);
        } else {
          this.activeSequenceSegments = [];
          this.activeSequenceIndex = 0;
          this.activeSequenceSourceId = null;
          this.activeSequenceLangOverride = undefined;
          this.resetPlaybackSnapshot();
        }
      },
    });
  }

  speakSequence(
    segments: readonly string[],
    options?: {
      sourceId?: string;
      accentOverride?: AccentPreference;
      langOverride?: string;
      rate?: number;
    }
  ): boolean {
    const cleanSegments = segments.map((s) => s.trim()).filter(Boolean);
    if (cleanSegments.length === 0) {
      return false;
    }

    const sourceId = options?.sourceId ?? 'listening-script';
    this.currentToken += 1;
    const token = this.currentToken;
    this.activeSequenceSegments = cleanSegments;
    this.activeSequenceIndex = 0;
    this.activeSequenceSourceId = sourceId;
    this.activeSequenceAccentOverride = options?.accentOverride;
    this.activeSequenceLangOverride = options?.langOverride;
    this.activeSequenceRate = options?.rate;
    this.lastListeningRequest = {
      segments: cleanSegments,
      sourceId,
      accentOverride: options?.accentOverride,
      langOverride: options?.langOverride,
      rate: options?.rate,
    };

    return this.speakSequenceStep(0, token, false);
  }

  speak(
    text: string,
    options?: {
      sourceId?: string;
      accentOverride?: AccentPreference;
      langOverride?: string;
      rate?: number;
    }
  ): boolean {
    const cleanWord = text.trim();
    if (!cleanWord) {
      return false;
    }

    const accent = options?.accentOverride ?? this.snapshot.preferredAccent;
    const voices = this.adapter ? this.adapter.getVoices() : [];
    const availableEnglishVoices = buildEnglishVoiceDescriptors(voices);
    const availableBanglaVoices = buildBanglaVoiceDescriptors(voices);
    const resolution = resolveEnglishVoice(
      voices,
      accent,
      this.supported,
      options?.accentOverride ? null : this.snapshot.preferredVoiceURI,
      options?.accentOverride ? null : this.snapshot.preferredVoiceName
    );

    const requestedLangNorm = normalizeLangTag(options?.langOverride ?? '');
    const useBangla =
      requestedLangNorm.startsWith('bn') ||
      (!options?.langOverride && !options?.accentOverride && containsBanglaScript(cleanWord));

    const banglaVoice = useBangla ? resolveBanglaVoice(voices) : null;
    const targetVoice = useBangla ? banglaVoice : resolution.selectedVoice;
    const targetLang = useBangla
      ? banglaVoice?.lang || options?.langOverride || 'bn-BD'
      : options?.langOverride || resolution.selectedVoice?.lang || resolution.requestedLang;

    return this.startUtterance({
      text: cleanWord,
      voice: targetVoice,
      lang: targetLang,
      rate: options?.rate ?? this.snapshot.speechRate,
      mode: 'word',
      activeWord: cleanWord,
      activePreviewVoiceId: null,
      activeSourceId: options?.sourceId ?? null,
      activeSegmentIndex: null,
      totalSegments: 0,
      timeoutMs: WORD_SAFETY_TIMEOUT_MS,
      resolution,
      voicesLoaded: voices.length > 0,
      availableEnglishVoices,
      availableBanglaVoices,
    });
  }

  speakBangla(
    banglaText: string,
    options?: {
      sourceId?: string;
      rate?: number;
    }
  ): boolean {
    return this.speak(banglaText, {
      sourceId: options?.sourceId,
      langOverride: 'bn-BD',
      rate: options?.rate,
    });
  }

  previewVoice(
    voice: EnglishVoiceDescriptor | null,
    options?: {
      rate?: number;
      accentFallback?: AccentPreference;
      sampleText?: string;
    }
  ): boolean {
    const voices = this.adapter ? this.adapter.getVoices() : [];
    const availableEnglishVoices = buildEnglishVoiceDescriptors(voices);
    const availableBanglaVoices = buildBanglaVoiceDescriptors(voices);
    const accent = options?.accentFallback ?? this.snapshot.preferredAccent;
    const resolution = resolveEnglishVoice(
      voices,
      accent,
      this.supported,
      voice ? voice.id : null,
      voice ? voice.name : null
    );

    const targetVoice = voice ? voice.rawVoice : resolution.selectedVoice;
    const targetLang = voice ? voice.lang : resolution.selectedVoice?.lang || resolution.requestedLang;

    return this.startUtterance({
      text: options?.sampleText ?? VOICE_PREVIEW_SAMPLE_SENTENCE,
      voice: targetVoice,
      lang: targetLang,
      rate: options?.rate ?? this.snapshot.speechRate,
      mode: 'preview',
      activeWord: null,
      activePreviewVoiceId: voice ? voice.id : 'system-default',
      activeSourceId: 'voice-preview',
      activeSegmentIndex: null,
      totalSegments: 0,
      timeoutMs: PREVIEW_SAFETY_TIMEOUT_MS,
      resolution,
      voicesLoaded: voices.length > 0,
      availableEnglishVoices,
      availableBanglaVoices,
    });
  }

  dispose(): void {
    this.stop();
    this.clearRetryTimers();
    this.voicesCleanup?.();
    this.voicesCleanup = null;
    this.lifecycleCleanup?.();
    this.lifecycleCleanup = null;
    this.listeners.clear();
  }
}

export const speechPronunciationController = new SpeechPronunciationController();
