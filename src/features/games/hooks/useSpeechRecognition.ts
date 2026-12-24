import { useCallback, useEffect, useRef, useState } from 'react';
import { useSpeechPronunciation } from '@/src/hooks/index.ts';
import { speechPronunciationController } from '@/src/services/index.ts';
import {
  createSpeechRecognitionSession,
  isSpeechRecognitionSupported,
  resolveRecognitionLang,
  type SpeechRecognitionResultSnapshot,
} from '../services/speechRecognition.service.ts';

export function useSpeechRecognition(options?: { langOverride?: string }) {
  const langOverride = options?.langOverride;
  const { preferredAccent } = useSpeechPronunciation();
  const [snapshot, setSnapshot] = useState<SpeechRecognitionResultSnapshot>(() => {
    const supported = isSpeechRecognitionSupported();
    return {
      isSupported: supported,
      lifecycleState: supported ? 'idle' : 'unsupported',
      finalTranscript: '',
      interimTranscript: '',
      combinedTranscript: '',
      errorMessageEn: supported
        ? null
        : 'Browser speech recognition is not supported in this browser. You can speak aloud and type your answer below.',
      errorMessageBn: supported
        ? null
        : 'এই ব্রাউজারে মাইক্রোফোন ভয়েস-টু-টেক্সট সমর্থিত নয়। আপনি মুখে উচ্চারণ করে নিচের ঘরে উত্তর লিখে অনুশীলন করতে পারেন।',
      lang: resolveRecognitionLang(preferredAccent, langOverride),
    };
  });

  const controllerRef = useRef<ReturnType<typeof createSpeechRecognitionSession> | null>(null);

  useEffect(() => {
    const session = createSpeechRecognitionSession({
      accent: preferredAccent,
      langOverride,
      continuous: true,
      onUpdate: (next) => {
        setSnapshot(next);
      },
    });
    controllerRef.current = session;
    return () => {
      session.dispose();
      controllerRef.current = null;
    };
  }, [langOverride, preferredAccent]);

  const startListening = useCallback(async () => {
    // Stop active TTS first so mobile audio sessions don't conflict with mic capture
    speechPronunciationController.stop();
    await controllerRef.current?.start();
  }, []);

  const stopListening = useCallback(() => {
    controllerRef.current?.stop();
  }, []);

  const resetTranscript = useCallback(() => {
    controllerRef.current?.reset();
  }, []);

  return {
    ...snapshot,
    startListening,
    stopListening,
    resetTranscript,
  };
}
