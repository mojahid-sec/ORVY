import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { PronunciationButton } from '@/src/components/index.ts';
import type { GameMatchPair, GameRoundPrompt, GameUiLanguage } from '@/src/types/index.ts';

interface WordMatchBoardProps {
  prompt: GameRoundPrompt;
  uiLanguage: GameUiLanguage;
  onCompleteRound: (accuracySummaryText: string, matchedCount: number, mistakesCount: number) => void;
}

export function WordMatchBoard({
  prompt,
  uiLanguage,
  onCompleteRound,
}: WordMatchBoardProps) {
  const isBn = uiLanguage === 'bn';
  const pairs: readonly GameMatchPair[] = prompt.matchPairs ?? [];

  const shuffledBangla = useMemo(() => {
    const arr = [...pairs];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = (i * 7 + prompt.id.length) % (i + 1);
      const tmp = arr[i];
      arr[i] = arr[j]!;
      arr[j] = tmp!;
    }
    return arr;
  }, [pairs, prompt.id]);

  const [selectedEnglishId, setSelectedEnglishId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongPairKey, setWrongPairKey] = useState<string | null>(null);
  const [mistakesCount, setMistakesCount] = useState(0);
  const [submittedDone, setSubmittedDone] = useState(false);

  useEffect(() => {
    setSelectedEnglishId(null);
    setMatchedIds([]);
    setWrongPairKey(null);
    setMistakesCount(0);
    setSubmittedDone(false);
  }, [prompt.id]);

  const handleSelectBangla = (pair: GameMatchPair) => {
    if (!selectedEnglishId || matchedIds.includes(pair.id) || submittedDone) return;
    if (selectedEnglishId === pair.id) {
      const nextMatched = [...matchedIds, pair.id];
      setMatchedIds(nextMatched);
      setSelectedEnglishId(null);
      setWrongPairKey(null);
      if (nextMatched.length === pairs.length && !submittedDone) {
        setSubmittedDone(true);
        const summary = pairs.map((p) => p.english).join(', ');
        onCompleteRound(summary, pairs.length, mistakesCount);
      }
    } else {
      setMistakesCount((c) => c + 1);
      setWrongPairKey(`${selectedEnglishId}::${pair.id}`);
      window.setTimeout(() => setWrongPairKey(null), 550);
    }
  };

  const resetBoard = () => {
    setSelectedEnglishId(null);
    setMatchedIds([]);
    setWrongPairKey(null);
    setMistakesCount(0);
    setSubmittedDone(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
        <span>
          {isBn
            ? `মিলানো হয়েছে: ${matchedIds.length} / ${pairs.length} • ভুল চেষ্টা: ${mistakesCount}`
            : `Matched: ${matchedIds.length} / ${pairs.length} • Misses: ${mistakesCount}`}
        </span>
        <button
          type="button"
          onClick={resetBoard}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isBn ? 'রিসেট' : 'Reset'}</span>
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {isBn ? '১. ইংরেজি শব্দ নির্বাচন করুন' : '1. Select an English Word'}
          </p>
          {pairs.map((pair) => {
            const isMatched = matchedIds.includes(pair.id);
            const isSelected = selectedEnglishId === pair.id;
            return (
              <div
                key={pair.id}
                className={`flex items-center justify-between gap-2 rounded-xl border p-3 transition-colors ${
                  isMatched
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100'
                    : isSelected
                      ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/20 dark:border-emerald-500 dark:bg-emerald-950/30'
                      : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0D131A] dark:hover:bg-slate-800/70'
                }`}
              >
                <button
                  type="button"
                  disabled={isMatched}
                  onClick={() => setSelectedEnglishId(pair.id)}
                  className="flex flex-1 items-center justify-between text-left"
                >
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {pair.english}
                    </span>
                    {pair.partOfSpeech ? (
                      <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                        ({pair.partOfSpeech})
                      </span>
                    ) : null}
                  </div>
                  {isMatched ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  ) : null}
                </button>
                <PronunciationButton word={pair.english} compact sourceId={`wm_${pair.id}`} />
              </div>
            );
          })}
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {isBn ? '২. সঠিক বাংলা অর্থ স্পর্শ করুন' : '2. Tap Matching Bangla Meaning'}
          </p>
          {shuffledBangla.map((pair) => {
            const isMatched = matchedIds.includes(pair.id);
            const isWrongFlash =
              wrongPairKey !== null && wrongPairKey.endsWith(`::${pair.id}`);
            return (
              <button
                key={`bn_${pair.id}`}
                type="button"
                disabled={isMatched || !selectedEnglishId}
                onClick={() => handleSelectBangla(pair)}
                className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition-colors ${
                  isMatched
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100'
                    : isWrongFlash
                      ? 'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-700 dark:bg-rose-950/50 dark:text-rose-100'
                      : selectedEnglishId
                        ? 'border-slate-200 bg-white hover:border-emerald-500 hover:bg-emerald-50/40 dark:border-slate-700 dark:bg-[#0D131A] dark:hover:border-emerald-500'
                        : 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400'
                }`}
              >
                <span className="font-medium">{pair.bangla}</span>
                {isMatched ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {submittedDone && pairs[0]?.exampleEn ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-3 text-sm dark:border-emerald-800 dark:bg-emerald-950/40">
          <p className="font-semibold text-emerald-900 dark:text-emerald-100">
            {isBn ? 'দারুণ! এবার উদাহরণটি মুখে উচ্চারণ করে শুনুন ও বলুন:' : 'Matched all pairs! Practice saying this example aloud:'}
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-slate-800 dark:text-slate-200">{pairs[0].exampleEn}</span>
            <PronunciationButton word={pairs[0].exampleEn} label={isBn ? 'শুনুন' : 'Listen'} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
