import { useId } from 'react';
import { Square, Volume2, VolumeX } from 'lucide-react';
import { useSpeechPronunciation } from '@/src/hooks/index.ts';
import { UNSUPPORTED_SPEECH_MESSAGE } from '@/src/services/index.ts';

export interface PronunciationButtonProps {
  word: string;
  compact?: boolean;
  sourceId?: string;
  label?: string;
  stopLabel?: string;
  className?: string;
}

export function PronunciationButton({
  word,
  compact = false,
  sourceId,
  label = 'Listen',
  stopLabel = 'Stop',
  className = '',
}: PronunciationButtonProps) {
  const autoId = useId();
  const resolvedSourceId = sourceId ?? autoId;
  const { isSupported, isSpeaking, activeWord, activeSourceId, speakWord, stopSpeaking } =
    useSpeechPronunciation();

  const trimmedWord = word.trim();
  const isThisWordPlaying =
    isSpeaking &&
    (activeSourceId !== null
      ? activeSourceId === resolvedSourceId
      : activeWord !== null &&
        activeWord.trim().toLowerCase() === trimmedWord.toLowerCase());

  if (!isSupported) {
    return (
      <button
        type="button"
        disabled
        aria-disabled="true"
        title={`${UNSUPPORTED_SPEECH_MESSAGE.en} (${UNSUPPORTED_SPEECH_MESSAGE.bn})`}
        aria-label={`Audio pronunciation is not supported for ${trimmedWord}`}
        className={`inline-flex cursor-not-allowed items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 text-slate-400 opacity-75 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500 whitespace-nowrap shrink-0 ${
          compact ? 'h-8 w-8' : 'min-h-9 px-3 py-1.5 text-xs font-medium'
        } ${className}`}
      >
        <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
        {!compact ? <span>Audio N/A</span> : null}
      </button>
    );
  }

  const handleClick = () => {
    if (!trimmedWord) {
      return;
    }
    if (isThisWordPlaying) {
      stopSpeaking();
      return;
    }
    speakWord(trimmedWord, resolvedSourceId);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={isThisWordPlaying}
      title={isThisWordPlaying ? 'Stop pronunciation' : 'Listen to pronunciation'}
      aria-label={
        isThisWordPlaying
          ? `Stop pronunciation of ${trimmedWord}`
          : `Listen to pronunciation of ${trimmedWord}`
      }
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 whitespace-nowrap shrink-0 ${
        compact ? 'h-8 w-8' : 'min-h-9 px-3 py-1.5 text-xs font-medium'
      } ${
        isThisWordPlaying
          ? 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/20 hover:bg-emerald-100 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-200 dark:hover:bg-emerald-900/60'
          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
      } ${className}`}
    >
      {isThisWordPlaying ? (
        <>
          <Square className="h-3 w-3 fill-current" aria-hidden="true" />
          {!compact ? <span>{stopLabel}</span> : null}
        </>
      ) : (
        <>
          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
          {!compact ? <span>{label}</span> : null}
        </>
      )}
    </button>
  );
}
