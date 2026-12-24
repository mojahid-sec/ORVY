import type { AccentPreference } from '@/src/types/index.ts';

export type SpeechRecognitionLifecycleState =
  | 'idle'
  | 'requesting_permission'
  | 'listening'
  | 'stopped'
  | 'unsupported'
  | 'permission_denied'
  | 'no_speech'
  | 'error';

export interface SpeechRecognitionResultSnapshot {
  isSupported: boolean;
  lifecycleState: SpeechRecognitionLifecycleState;
  finalTranscript: string;
  interimTranscript: string;
  combinedTranscript: string;
  errorMessageEn: string | null;
  errorMessageBn: string | null;
  lang: string;
}

interface BrowserSpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface BrowserSpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  [index: number]: BrowserSpeechRecognitionAlternative;
}

interface BrowserSpeechRecognitionResultList {
  length: number;
  [index: number]: BrowserSpeechRecognitionResult;
}

interface BrowserSpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: BrowserSpeechRecognitionResultList;
}

interface BrowserSpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: ((ev: Event) => void) | null;
  onresult: ((ev: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((ev: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: ((ev: Event) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type BrowserSpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

const PERMISSION_TIMEOUT_MS = 15000;

function getSpeechRecognitionConstructor(): BrowserSpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const win = window as unknown as {
    SpeechRecognition?: BrowserSpeechRecognitionConstructor;
    webkitSpeechRecognition?: BrowserSpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionConstructor() !== null;
}

export function isSecureContextForMicrophone(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  if (typeof window.isSecureContext === 'boolean') {
    return window.isSecureContext;
  }
  const host = window.location?.hostname ?? '';
  return (
    window.location?.protocol === 'https:' ||
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '[::1]'
  );
}

export function resolveRecognitionLang(
  accent: AccentPreference,
  langOverride?: string
): string {
  const override = langOverride?.trim();
  if (override) {
    return override;
  }
  return accent === 'uk' ? 'en-GB' : 'en-US';
}

function appendUniqueSegment(base: string, addition: string): string {
  const cleanAdd = addition.trim();
  if (!cleanAdd) return base;
  if (!base) return cleanAdd;
  if (base.toLowerCase().endsWith(cleanAdd.toLowerCase())) {
    return base;
  }
  return `${base} ${cleanAdd}`.trim();
}

export function createSpeechRecognitionSession(options: {
  accent?: AccentPreference;
  langOverride?: string;
  continuous?: boolean;
  onUpdate: (snapshot: SpeechRecognitionResultSnapshot) => void;
}): {
  start: () => Promise<void>;
  stop: () => void;
  reset: () => void;
  dispose: () => void;
} {
  const Ctor = getSpeechRecognitionConstructor();
  const lang = resolveRecognitionLang(options.accent ?? 'us', options.langOverride);

  let recognition: BrowserSpeechRecognition | null = null;
  let disposed = false;
  let manualStop = false;
  let finalText = '';
  let interimText = '';
  let permissionTimer: ReturnType<typeof setTimeout> | null = null;

  let snapshot: SpeechRecognitionResultSnapshot = {
    isSupported: Ctor !== null,
    lifecycleState: Ctor !== null ? 'idle' : 'unsupported',
    finalTranscript: '',
    interimTranscript: '',
    combinedTranscript: '',
    errorMessageEn:
      Ctor !== null
        ? null
        : 'Browser speech recognition is not supported in this browser. You can speak aloud and type your answer below.',
    errorMessageBn:
      Ctor !== null
        ? null
        : 'এই ব্রাউজারে মাইক্রোফোন ভয়েস-টু-টেক্সট সমর্থিত নয়। আপনি মুখে উচ্চারণ করে নিচের ঘরে উত্তর লিখে অনুশীলন করতে পারেন।',
    lang,
  };

  const clearPermissionTimer = () => {
    if (permissionTimer !== null) {
      clearTimeout(permissionTimer);
      permissionTimer = null;
    }
  };

  const emit = (patch: Partial<SpeechRecognitionResultSnapshot>) => {
    if (disposed) return;
    snapshot = {
      ...snapshot,
      ...patch,
    };
    options.onUpdate(snapshot);
  };

  const cleanupInstance = () => {
    clearPermissionTimer();
    if (!recognition) return;
    const old = recognition;
    recognition = null;
    old.onstart = null;
    old.onresult = null;
    old.onerror = null;
    old.onend = null;
    try {
      old.abort();
    } catch {
      // Ignore abort failures on closed recognition engines
    }
  };

  // Stop microphone cleanly when app goes to background or screen locks on mobile
  let lifecycleCleanup: (() => void) | null = null;
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const handlePageHide = () => {
      if (recognition) {
        manualStop = true;
        cleanupInstance();
      }
    };
    const handleVisibilityChange = () => {
      if (
        document.hidden &&
        recognition &&
        (snapshot.lifecycleState === 'listening' ||
          snapshot.lifecycleState === 'requesting_permission')
      ) {
        manualStop = true;
        cleanupInstance();
        const combined = `${finalText} ${interimText}`.trim();
        emit({
          lifecycleState: 'stopped',
          finalTranscript: finalText || combined,
          interimTranscript: '',
          combinedTranscript: combined,
        });
      }
    };
    window.addEventListener('pagehide', handlePageHide);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    lifecycleCleanup = () => {
      window.removeEventListener('pagehide', handlePageHide);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }

  // Starts SpeechRecognition synchronously inside the caller's click gesture so iOS Safari
  // and Android Chrome allow microphone permission and activation without dropping the gesture.
  const start = async () => {
    if (!Ctor) {
      emit({
        isSupported: false,
        lifecycleState: 'unsupported',
      });
      return;
    }

    if (!isSecureContextForMicrophone()) {
      emit({
        lifecycleState: 'permission_denied',
        errorMessageEn:
          'Microphone access requires a secure HTTPS connection. Open ORVY over HTTPS or type your answer below.',
        errorMessageBn:
          'মাইক্রোফোন ব্যবহারের জন্য নিরাপদ HTTPS সংযোগ প্রয়োজন। অনুগ্রহ করে HTTPS ঠিকানা ব্যবহার করুন অথবা নিচে টাইপ করে উত্তর দিন।',
      });
      return;
    }

    cleanupInstance();
    manualStop = false;
    finalText = '';
    interimText = '';

    emit({
      lifecycleState: 'requesting_permission',
      finalTranscript: '',
      interimTranscript: '',
      combinedTranscript: '',
      errorMessageEn: null,
      errorMessageBn: null,
    });

    if (disposed) return;

    try {
      const instance = new Ctor();
      instance.lang = lang;
      instance.continuous = options.continuous ?? true;
      instance.interimResults = true;
      instance.maxAlternatives = 1;

      permissionTimer = setTimeout(() => {
        if (disposed || recognition !== instance) return;
        if (snapshot.lifecycleState === 'requesting_permission') {
          manualStop = true;
          cleanupInstance();
          emit({
            lifecycleState: 'error',
            errorMessageEn:
              'Microphone did not respond in time. Check browser permissions and tap Retry Microphone, or type below.',
            errorMessageBn:
              'মাইক্রোফোন সময়মতো সাড়া দেয়নি। ব্রাউজার অনুমতি পরীক্ষা করে আবার চেষ্টা করুন অথবা নিচে টাইপ করুন।',
          });
        }
      }, PERMISSION_TIMEOUT_MS);

      instance.onstart = () => {
        if (disposed || recognition !== instance) return;
        clearPermissionTimer();
        emit({
          lifecycleState: 'listening',
          errorMessageEn: null,
          errorMessageBn: null,
        });
      };

      instance.onresult = (event) => {
        if (disposed || recognition !== instance) return;
        clearPermissionTimer();

        // Scan the full results list cleanly to prevent Android Chrome from duplicating
        // final phrases when it replays earlier results across resultIndex boundaries.
        let rebuiltFinal = '';
        let rebuiltInterim = '';

        for (let i = 0; i < event.results.length; i += 1) {
          const result = event.results[i];
          if (!result || result.length === 0) continue;
          const transcriptChunk = result[0]?.transcript ?? '';
          if (result.isFinal) {
            rebuiltFinal = appendUniqueSegment(rebuiltFinal, transcriptChunk);
          } else {
            rebuiltInterim = `${rebuiltInterim} ${transcriptChunk}`.trim();
          }
        }

        finalText = rebuiltFinal;
        interimText = rebuiltInterim;
        const combined = `${finalText} ${interimText}`.trim();
        emit({
          lifecycleState: 'listening',
          finalTranscript: finalText,
          interimTranscript: interimText,
          combinedTranscript: combined,
        });
      };

      instance.onerror = (event) => {
        if (disposed || recognition !== instance) return;
        clearPermissionTimer();
        const code = event.error || 'unknown';
        if (code === 'aborted') {
          if (manualStop) {
            emit({ lifecycleState: 'stopped' });
            return;
          }
          emit({
            lifecycleState: 'stopped',
            errorMessageEn:
              'Listening was interrupted. Tap Start Speaking to try again or type your answer below.',
            errorMessageBn:
              'ভয়েস শোনা মাঝপথে বন্ধ হয়ে গেছে। আবার চেষ্টা করতে Start Speaking চাপুন বা নিচে টাইপ করুন।',
          });
          return;
        }
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          emit({
            lifecycleState: 'permission_denied',
            errorMessageEn:
              'Microphone permission was denied. Allow microphone access and click Retry Microphone, or type below.',
            errorMessageBn:
              'মাইক্রোফোনের অনুমতি মেলেনি। ব্রাউজারে মাইক্রোফোন চালু করে আবার চেষ্টা করুন, অথবা নিচে লিখে অনুশীলন করুন।',
          });
          return;
        }
        if (code === 'audio-capture') {
          emit({
            lifecycleState: 'error',
            errorMessageEn:
              'No working microphone was detected or another app is using it. Check your mic or type your answer below.',
            errorMessageBn:
              'কার্যকর মাইক্রোফোন পাওয়া যায়নি অথবা অন্য কোনো অ্যাপ এটি ব্যবহার করছে। মাইক্রোফোন পরীক্ষা করুন বা নিচে টাইপ করুন।',
          });
          return;
        }
        if (code === 'language-not-supported') {
          emit({
            lifecycleState: 'error',
            errorMessageEn: `Speech recognition language (${lang}) is not supported by this browser. You can type your answer below.`,
            errorMessageBn: `এই ব্রাউজারে (${lang}) ভয়েস শনাক্তকরণ ভাষা সমর্থিত নয়। আপনি নিচে টাইপ করে অনুশীলন করতে পারেন।`,
          });
          return;
        }
        if (code === 'no-speech') {
          emit({
            lifecycleState: 'no_speech',
            errorMessageEn:
              'No speech was detected. Speak a bit closer to the microphone and try again.',
            errorMessageBn:
              'কোনো কথা শোনা যায়নি। মাইক্রোফোনের আরেকটু কাছ থেকে স্পষ্টভাবে বলে আবার চেষ্টা করুন।',
          });
          return;
        }
        if (code === 'network') {
          emit({
            lifecycleState: 'error',
            errorMessageEn:
              'Browser speech recognition could not connect to the speech engine right now. You can type your spoken answer below.',
            errorMessageBn:
              'ব্রাউজারের স্পিচ-টু-টেক্সট সেবা এই মুহূর্তে কাজ করছে না। আপনি মুখে বলে নিচের ঘরে উত্তর লিখে যাচাই করতে পারেন।',
          });
          return;
        }

        emit({
          lifecycleState: 'error',
          errorMessageEn:
            'Speech recognition stopped unexpectedly. Click Start Speaking to try again or type your answer below.',
          errorMessageBn:
            'ভয়েস শনাক্তকরণ থেমে গেছে। আবার বলতে Start Speaking চাপুন বা নিচে টাইপ করুন।',
        });
      };

      instance.onend = () => {
        if (disposed || recognition !== instance) return;
        clearPermissionTimer();
        recognition = null;
        if (
          snapshot.lifecycleState === 'listening' ||
          snapshot.lifecycleState === 'requesting_permission'
        ) {
          const combined = `${finalText} ${interimText}`.trim();
          emit({
            lifecycleState: 'stopped',
            finalTranscript: finalText || combined,
            interimTranscript: '',
            combinedTranscript: combined,
          });
        }
      };

      recognition = instance;
      instance.start();
    } catch {
      clearPermissionTimer();
      recognition = null;
      emit({
        lifecycleState: 'error',
        errorMessageEn:
          'Could not start microphone recognition. You can still type your response below.',
        errorMessageBn:
          'মাইক্রোফোন চালু করা যায়নি। আপনি নিচে উত্তর লিখে অনুশীলন চালিয়ে যেতে পারেন।',
      });
    }
  };

  const stop = () => {
    manualStop = true;
    clearPermissionTimer();
    const active = recognition;
    recognition = null;
    if (active) {
      active.onstart = null;
      active.onresult = null;
      active.onerror = null;
      active.onend = null;
      try {
        active.stop();
      } catch {
        // Ignore stop error if recognition already ended
      }
    }
    const combined = `${finalText} ${interimText}`.trim();
    emit({
      lifecycleState: snapshot.isSupported ? 'stopped' : 'unsupported',
      finalTranscript: finalText || combined,
      interimTranscript: '',
      combinedTranscript: combined,
    });
  };

  const reset = () => {
    manualStop = true;
    cleanupInstance();
    finalText = '';
    interimText = '';
    emit({
      lifecycleState: Ctor !== null ? 'idle' : 'unsupported',
      finalTranscript: '',
      interimTranscript: '',
      combinedTranscript: '',
      errorMessageEn:
        Ctor !== null
          ? null
          : 'Browser speech recognition is not supported in this browser. You can speak aloud and type your answer below.',
      errorMessageBn:
        Ctor !== null
          ? null
          : 'এই ব্রাউজারে মাইক্রোফোন ভয়েস-টু-টেক্সট সমর্থিত নয়। আপনি মুখে উচ্চারণ করে নিচের ঘরে উত্তর লিখে অনুশীলন করতে পারেন।',
    });
  };

  const dispose = () => {
    disposed = true;
    manualStop = true;
    cleanupInstance();
    lifecycleCleanup?.();
    lifecycleCleanup = null;
  };

  return { start, stop, reset, dispose };
}
