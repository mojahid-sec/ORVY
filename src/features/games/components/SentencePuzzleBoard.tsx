import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { GameRoundPrompt, GameUiLanguage } from '@/src/types/index.ts';

interface SentencePuzzleBoardProps {
  prompt: GameRoundPrompt;
  uiLanguage: GameUiLanguage;
  disabled?: boolean;
  onSentenceChange: (assembledSentence: string) => void;
}

export function SentencePuzzleBoard({
  prompt,
  uiLanguage,
  disabled = false,
  onSentenceChange,
}: SentencePuzzleBoardProps) {
  const isBn = uiLanguage === 'bn';
  const tokens = prompt.puzzleTokens ?? [];
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);

  useEffect(() => {
    setSelectedIndices([]);
  }, [prompt.id]);

  useEffect(() => {
    const built = selectedIndices.map((idx) => tokens[idx] ?? '').filter(Boolean).join(' ');
    onSentenceChange(built);
  }, [onSentenceChange, selectedIndices, tokens]);

  const handlePickToken = (idx: number) => {
    if (disabled || selectedIndices.includes(idx)) return;
    setSelectedIndices((prev) => [...prev, idx]);
  };

  const handleRemovePicked = (position: number) => {
    if (disabled) return;
    setSelectedIndices((prev) => prev.filter((_, idx) => idx !== position));
  };

  const handleReset = () => {
    if (disabled) return;
    setSelectedIndices([]);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-[#0D131A]">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {isBn ? 'আপনার সাজানো বাক্য' : 'Your Assembled Sentence'}
          </span>
          <button
            type="button"
            disabled={disabled || selectedIndices.length === 0}
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isBn ? 'পরিষ্কার করুন' : 'Clear'}</span>
          </button>
        </div>

        <div className="flex min-h-14 flex-wrap gap-2">
          {selectedIndices.length === 0 ? (
            <span className="self-center text-sm text-slate-400 dark:text-slate-500">
              {isBn
                ? 'নিচের শব্দগুলোতে ক্লিক করে সঠিক বাক্য তৈরি করুন...'
                : 'Tap the word tiles below in order to build the sentence...'}
            </span>
          ) : (
            selectedIndices.map((tokenIdx, pos) => (
              <button
                key={`picked_${pos}_${tokenIdx}`}
                type="button"
                disabled={disabled}
                onClick={() => handleRemovePicked(pos)}
                className="rounded-lg border border-emerald-500 bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-900 hover:bg-emerald-100 dark:border-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-100"
              >
                {tokens[tokenIdx]}
              </button>
            ))
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {tokens.map((token, idx) => {
          const isUsed = selectedIndices.includes(idx);
          return (
            <button
              key={`pool_${idx}_${token}`}
              type="button"
              disabled={disabled || isUsed}
              onClick={() => handlePickToken(idx)}
              className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                isUsed
                  ? 'border-slate-200 bg-slate-100 text-slate-400 opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-600'
                  : 'border-slate-300 bg-white text-slate-800 hover:border-emerald-500 hover:bg-emerald-50/40 dark:border-slate-700 dark:bg-[#111821] dark:text-slate-100 dark:hover:border-emerald-500'
              }`}
            >
              {token}
            </button>
          );
        })}
      </div>
    </div>
  );
}
