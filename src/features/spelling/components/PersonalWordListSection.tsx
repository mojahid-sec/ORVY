import { useEffect, useState } from 'react';
import { Bookmark, Play, Plus, Search, Trash2 } from 'lucide-react';
import { PronunciationButton } from '@/src/components/index.ts';
import type {
  SavedSpellingWordItem,
  SpellingSearchWordSuggestion,
  SpellingUiLanguage,
} from '@/src/types/index.ts';
import {
  getSpellingDifficultyLabel,
  searchVocabularyForPersonalList,
} from '../services/spelling.service.ts';

export interface PersonalWordListSectionProps {
  savedWords: readonly SavedSpellingWordItem[];
  isLoading: boolean;
  uiLanguage: SpellingUiLanguage;
  onToggleSaveWord: (wordId: string) => Promise<boolean>;
  onPracticeSavedWords: (specificWordIds?: readonly string[]) => void;
}

export function PersonalWordListSection({
  savedWords,
  isLoading,
  uiLanguage,
  onToggleSaveWord,
  onPracticeSavedWords,
}: PersonalWordListSectionProps) {
  const isBn = uiLanguage === 'bn';
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState<SpellingSearchWordSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const trimmed = searchTerm.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setIsSearching(false);
      return;
    }

    let active = true;
    setIsSearching(true);
    const timer = window.setTimeout(() => {
      void searchVocabularyForPersonalList(trimmed, 8).then((results) => {
        if (active) {
          setSuggestions(results);
          setIsSearching(false);
        }
      });
    }, 180);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [searchTerm, savedWords.length]);

  const handleToggleSuggestion = async (wordId: string) => {
    const nextSaved = await onToggleSaveWord(wordId);
    setSuggestions((prev) =>
      prev.map((item) => (item.wordId === wordId ? { ...item, isSaved: nextSaved } : item))
    );
  };

  return (
    <section
      aria-label="Personal spelling word list"
      className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111821]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            {isBn
              ? 'ব্যক্তিগত বানান শব্দ তালিকা (Personal Word List)'
              : 'Personal Spelling Word List'}
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {isBn
              ? 'আপনার জন্য কঠিন শব্দগুলো এখানে সংরক্ষণ করুন এবং যেকোনো সময় শুধুমাত্র সংরক্ষিত শব্দগুলো অনুশীলন করুন।'
              : 'Save difficult English or technical words here, listen to their pronunciation, and practice strictly from your saved list anytime.'}
          </p>
        </div>

        <button
          type="button"
          disabled={isLoading || savedWords.length === 0}
          onClick={() => onPracticeSavedWords()}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-emerald-600 dark:hover:bg-emerald-500 whitespace-nowrap"
        >
          <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          <span>
            {isBn
              ? `সংরক্ষিত শব্দ অনুশীলন (${savedWords.length})`
              : `Practice Saved Words (${savedWords.length})`}
          </span>
        </button>
      </div>

      {/* Add Word Search Box */}
      <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/40">
        <label
          htmlFor="personal-word-search-input"
          className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          {isBn
            ? 'অক্সফোর্ড ৩০০০ বা টেকনিক্যাল শব্দভান্ডার থেকে নতুন শব্দ যোগ করুন:'
            : 'Add a word from Oxford 3000 or OrvyDB vocabulary:'}
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="personal-word-search-input"
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={
              isBn
                ? 'কমপক্ষে ২টি অক্ষর লিখুন (যেমন: algorithm, receive, বাংলা অর্থ)...'
                : 'Type at least 2 characters (e.g. algorithm, receive, or Bangla meaning)...'
            }
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        {isSearching ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isBn ? 'শব্দ খোঁজা হচ্ছে...' : 'Searching vocabulary database...'}
          </p>
        ) : suggestions.length > 0 ? (
          <ul className="divide-y divide-slate-200/80 rounded-lg border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#111821]">
            {suggestions.map((item) => (
              <li
                key={item.wordId}
                className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-reading-en text-sm font-bold text-slate-900 dark:text-slate-100">
                      {item.headword}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {getSpellingDifficultyLabel(item.difficulty)}
                    </span>
                  </div>
                  <p
                    className="truncate font-reading-bn text-slate-600 dark:text-slate-300"
                    lang="bn"
                  >
                    {item.primaryBanglaMeaning}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <PronunciationButton
                    compact
                    word={item.headword}
                    sourceId={`personal-search-${item.wordId}`}
                  />
                  <button
                    type="button"
                    onClick={() => void handleToggleSuggestion(item.wordId)}
                    className={`inline-flex min-h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                      item.isSaved
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {item.isSaved ? (
                      <>
                        <Bookmark className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        <span>{isBn ? 'সংরক্ষিত' : 'Saved'}</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isBn ? 'যোগ করুন' : 'Save Word'}</span>
                      </>
                    )}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : searchTerm.trim().length >= 2 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isBn ? 'কোনো মিল পাওয়া যায়নি।' : 'No matching words found.'}
          </p>
        ) : null}
      </div>

      {/* Saved Words Grid */}
      {isLoading ? (
        <div className="space-y-2.5">
          <div className="h-16 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60" />
          <div className="h-16 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60" />
        </div>
      ) : savedWords.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-6 text-center text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-300">
          <p className="font-medium text-slate-800 dark:text-slate-200">
            {isBn
              ? 'আপনার ব্যক্তিগত বানান তালিকায় এখনো কোনো শব্দ নেই।'
              : 'Your Personal Spelling Word List is empty.'}
          </p>
          <p className="mt-1 text-slate-500 dark:text-slate-400">
            {isBn
              ? 'উপরে সার্চ করে অথবা অনুশীলন চলাকালীন বুকমার্ক আইকনে ক্লিক করে কঠিন শব্দ সংরক্ষণ করুন।'
              : 'Search above or click the bookmark button during any spelling session or Wrong Answers card to save difficult words.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {savedWords.map((item) => {
            const accuracy =
              item.attemptsCount > 0
                ? Math.round((item.correctCount / item.attemptsCount) * 100)
                : null;
            return (
              <div
                key={item.wordId}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-reading-en text-base font-bold text-slate-900 dark:text-slate-100">
                        {item.headword}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {getSpellingDifficultyLabel(item.difficulty)}
                      </span>
                    </div>
                    <p
                      className="mt-1 font-reading-bn text-sm text-slate-700 dark:text-slate-300"
                      lang="bn"
                    >
                      {item.primaryBanglaMeaning}
                    </p>
                    {item.banglaPronunciation ? (
                      <p
                        className="mt-0.5 font-reading-bn text-xs text-slate-500 dark:text-slate-400"
                        lang="bn"
                      >
                        উচ্চারণ: {item.banglaPronunciation}
                      </p>
                    ) : null}
                    <p className="mt-1.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {accuracy !== null
                        ? isBn
                          ? `নির্ভুলতা: ${accuracy}% (${item.correctCount}/${item.attemptsCount})`
                          : `Accuracy: ${accuracy}% (${item.correctCount}/${item.attemptsCount})`
                        : isBn
                          ? 'এখনো অনুশীলন করা হয়নি'
                          : 'Not practiced yet'}
                    </p>
                  </div>

                  <PronunciationButton
                    compact
                    word={item.headword}
                    sourceId={`saved-word-${item.wordId}`}
                  />
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onPracticeSavedWords([item.wordId])}
                    className="inline-flex min-h-8 items-center rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {isBn ? 'অনুশীলন' : 'Practice'}
                  </button>

                  <button
                    type="button"
                    onClick={() => void onToggleSaveWord(item.wordId)}
                    className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isBn ? 'তালিকা থেকে সরান' : 'Remove'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
