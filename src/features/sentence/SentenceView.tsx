import { useCallback, useEffect, useState } from 'react';
import {
  getCompletedSentenceIds,
  SENTENCE_DATASET,
  setSentenceCompleted,
} from './services/sentenceChecklist.service.ts';

export function SentenceView() {
  const [completedIds, setCompletedIds] = useState<Set<number>>(() => new Set());
  const [isLoaded, setIsLoaded] = useState(false);
  const [pendingIds, setPendingIds] = useState<Set<number>>(() => new Set());
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void getCompletedSentenceIds()
      .then((ids) => {
        if (!active) return;
        setCompletedIds(ids);
        setIsLoaded(true);
      })
      .catch(() => {
        if (!active) return;
        setErrorMessage('Could not load saved checklist status.');
        setIsLoaded(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleToggle = useCallback(async (sentenceId: number, nextChecked: boolean) => {
    setErrorMessage(null);

    // Optimistic single-item update without touching any other sentence
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (nextChecked) next.add(sentenceId);
      else next.delete(sentenceId);
      return next;
    });
    setPendingIds((prev) => {
      const next = new Set(prev);
      next.add(sentenceId);
      return next;
    });

    try {
      await setSentenceCompleted(sentenceId, nextChecked);
    } catch {
      // Revert only the failed sentence on write error
      setCompletedIds((prev) => {
        const reverted = new Set(prev);
        if (nextChecked) reverted.delete(sentenceId);
        else reverted.add(sentenceId);
        return reverted;
      });
      setErrorMessage('Could not save your change. Please try again.');
    } finally {
      setPendingIds((prev) => {
        const next = new Set(prev);
        next.delete(sentenceId);
        return next;
      });
    }
  }, []);

  return (
    <div className="space-y-6">
      <header className="rounded-xl border border-slate-200 bg-white px-5 py-5 dark:border-slate-800 dark:bg-[#111821] sm:px-6">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {SENTENCE_DATASET.module}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {SENTENCE_DATASET.totalSentences} everyday English sentences with Bangla meanings.
        </p>
      </header>

      {errorMessage ? (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200"
        >
          {errorMessage}
        </p>
      ) : null}

      <div className="space-y-6">
        {SENTENCE_DATASET.categories.map((category) => (
          <section
            key={category.id}
            aria-labelledby={`sentence-category-${category.id}`}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]"
          >
            <div className="border-b border-slate-200 bg-[#F7F5EF]/60 px-5 py-3.5 dark:border-slate-800 dark:bg-[#0D131A]/70 sm:px-6">
              <h2
                id={`sentence-category-${category.id}`}
                className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                {category.name}
              </h2>
              {category.nameBn ? (
                <p className="font-reading-bn mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {category.nameBn}
                </p>
              ) : null}
            </div>

            <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {category.sentences.map((sentence) => {
                const isChecked = completedIds.has(sentence.id);
                const isPending = pendingIds.has(sentence.id);
                const checkboxId = `sentence-checkbox-${sentence.id}`;

                return (
                  <li key={sentence.id}>
                    <label
                      htmlFor={checkboxId}
                      className="flex cursor-pointer items-start gap-3.5 px-5 py-3.5 transition-colors hover:bg-[#F7F5EF]/50 dark:hover:bg-slate-800/40 sm:px-6"
                    >
                      <input
                        id={checkboxId}
                        type="checkbox"
                        checked={isChecked}
                        disabled={!isLoaded || isPending}
                        onChange={(event) => void handleToggle(sentence.id, event.target.checked)}
                        className="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 accent-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed dark:border-slate-600 dark:bg-[#0D131A] dark:accent-emerald-600 dark:focus-visible:ring-offset-[#111821]"
                      />

                      <span className="mt-0.5 w-9 shrink-0 font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500">
                        {sentence.id}.
                      </span>

                      <span className="min-w-0 flex-1">
                        <span
                          className={`font-reading-en block text-[15px] leading-snug ${
                            isChecked
                              ? 'text-slate-500 dark:text-slate-400'
                              : 'font-medium text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {sentence.english}
                        </span>
                        <span
                          lang="bn"
                          className={`font-reading-bn mt-1 block text-sm leading-snug ${
                            isChecked
                              ? 'text-slate-400 dark:text-slate-500'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {sentence.bangla}
                        </span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
