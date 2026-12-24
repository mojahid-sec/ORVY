import { useMemo, useState } from 'react';
import { BookMarked, Edit3, Plus, Search, Trash2, X } from 'lucide-react';
import { PronunciationButton } from '@/src/components/index.ts';
import {
  SENTENCE_CATEGORIES,
  SENTENCE_CATEGORY_MAP,
} from '@/src/data/sentence-building/index.ts';
import type {
  SentenceCategoryId,
  SentenceNotebookPair,
  SentenceUiLanguage,
} from '@/src/types/index.ts';

interface SentenceNotebookSectionProps {
  uiLanguage: SentenceUiLanguage;
  pairs: readonly SentenceNotebookPair[];
  onSavePair: (input: {
    id?: string;
    category: SentenceCategoryId;
    banglaSentence: string;
    englishSentence: string;
    personalNote: string;
  }) => Promise<SentenceNotebookPair>;
  onDeletePair: (id: string) => Promise<void>;
}

export function SentenceNotebookSection({
  uiLanguage,
  pairs,
  onSavePair,
  onDeletePair,
}: SentenceNotebookSectionProps) {
  const isBn = uiLanguage === 'bn';

  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [category, setCategory] = useState<SentenceCategoryId>('daily_life');
  const [banglaSentence, setBanglaSentence] = useState('');
  const [englishSentence, setEnglishSentence] = useState('');
  const [personalNote, setPersonalNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<SentenceCategoryId | 'all'>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredPairs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return pairs.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.banglaSentence.toLowerCase().includes(q) ||
        item.englishSentence.toLowerCase().includes(q) ||
        item.personalNote.toLowerCase().includes(q)
      );
    });
  }, [pairs, searchQuery, categoryFilter]);

  const resetForm = () => {
    setEditingId(undefined);
    setCategory('daily_life');
    setBanglaSentence('');
    setEnglishSentence('');
    setPersonalNote('');
  };

  const startEdit = (item: SentenceNotebookPair) => {
    setEditingId(item.id);
    setCategory(item.category);
    setBanglaSentence(item.banglaSentence);
    setEnglishSentence(item.englishSentence);
    setPersonalNote(item.personalNote);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!banglaSentence.trim() || !englishSentence.trim() || isSaving) return;
    setIsSaving(true);
    try {
      await onSavePair({
        id: editingId,
        category,
        banglaSentence: banglaSentence.trim(),
        englishSentence: englishSentence.trim(),
        personalNote: personalNote.trim(),
      });
      resetForm();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Add / Edit Form */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookMarked className="h-5 w-5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              {editingId
                ? isBn
                  ? 'বাক্য নোট সম্পাদনা করুন'
                  : 'Edit Sentence Note'
                : isBn
                  ? 'ব্যক্তিগত বাক্য নোটবুক'
                  : 'Personal Sentence Notebook'}
            </h2>
          </div>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isBn ? 'বাতিল' : 'Cancel'}</span>
            </button>
          ) : null}
        </div>

        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {isBn
            ? 'আপনার নিজের তৈরি বাংলা-ইংরেজি বাক্য, গুরুত্বপূর্ণ কাঠামো এবং ব্যক্তিগত নোট সংরক্ষণ করুন।'
            : 'Save your own Bangla-English sentence pairs, key expressions, and personal grammar notes.'}
        </p>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-3.5">
          <div>
            <label
              htmlFor="sb-nb-cat"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {isBn ? 'বিভাগ' : 'Category'}
            </label>
            <select
              id="sb-nb-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as SentenceCategoryId)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {SENTENCE_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {isBn ? cat.titleBn : cat.titleEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="sb-nb-bn"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {isBn ? 'বাংলা বাক্য' : 'Bangla Sentence'}
            </label>
            <textarea
              id="sb-nb-bn"
              rows={2}
              required
              value={banglaSentence}
              onChange={(e) => setBanglaSentence(e.target.value)}
              placeholder={isBn ? 'যেমন: আমি প্রতিদিন ভোরে হাঁটি।' : 'Enter Bangla sentence...'}
              className="font-reading-bn mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="sb-nb-en"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {isBn ? 'ইংরেজি বাক্য' : 'English Sentence'}
            </label>
            <textarea
              id="sb-nb-en"
              rows={2}
              required
              value={englishSentence}
              onChange={(e) => setEnglishSentence(e.target.value)}
              placeholder={
                isBn ? 'e.g. I walk every morning.' : 'Enter English translation...'
              }
              className="font-reading-en mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="sb-nb-note"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {isBn ? 'ব্যক্তিগত নোট (ঐচ্ছিক)' : 'Personal Note (Optional)'}
            </label>
            <input
              id="sb-nb-note"
              type="text"
              value={personalNote}
              onChange={(e) => setPersonalNote(e.target.value)}
              placeholder={
                isBn
                  ? 'নিয়ম, ব্যবহার বা মনে রাখার সূত্র লিখুন...'
                  : 'Rule reminder, collocation, or context note...'
              }
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <button
            type="submit"
            disabled={isSaving || !banglaSentence.trim() || !englishSentence.trim()}
            className="inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>
              {isSaving
                ? isBn
                  ? 'সংরক্ষণ হচ্ছে...'
                  : 'Saving...'
                : editingId
                  ? isBn
                    ? 'পরিবর্তন সংরক্ষণ করুন'
                    : 'Update Notebook Entry'
                  : isBn
                    ? 'নোটবুকে যোগ করুন'
                    : 'Save to Notebook'}
            </span>
          </button>
        </form>
      </section>

      {/* Saved Pairs List */}
      <section className="space-y-4 lg:col-span-7">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111821]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              {isBn
                ? `সংরক্ষিত বাক্য নোট (${filteredPairs.length})`
                : `Saved Sentence Notes (${filteredPairs.length})`}
            </h3>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isBn ? 'নোটবুকে খুঁজুন...' : 'Search notebook...'}
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as SentenceCategoryId | 'all')
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="all">{isBn ? 'সব বিভাগ' : 'All Categories'}</option>
              {SENTENCE_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {isBn ? cat.titleBn : cat.titleEn}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredPairs.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#111821] dark:text-slate-400">
            {isBn
              ? 'নোটবুকে এখনো কোনো বাক্য সংরক্ষণ করা হয়নি।'
              : 'No sentence pairs saved in your notebook yet.'}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredPairs.map((pair) => {
              const cat = SENTENCE_CATEGORY_MAP[pair.category];
              const isConfirmingDelete = confirmDeleteId === pair.id;
              return (
                <article
                  key={pair.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-emerald-700 dark:text-emerald-400">
                          {isBn ? cat.titleBn : cat.titleEn}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {new Date(pair.updatedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="font-reading-bn text-base font-bold text-slate-900 dark:text-slate-100">
                        {pair.banglaSentence}
                      </p>
                      <p className="font-reading-en text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                        {pair.englishSentence}
                      </p>
                      {pair.personalNote ? (
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {pair.personalNote}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <PronunciationButton word={pair.englishSentence} compact />
                      <button
                        type="button"
                        onClick={() => startEdit(pair)}
                        title={isBn ? 'সম্পাদনা' : 'Edit'}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDeleteId(isConfirmingDelete ? null : pair.id)
                        }
                        title={isBn ? 'মুছে ফেলুন' : 'Delete'}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400 dark:hover:bg-rose-950/30"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {isConfirmingDelete ? (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs dark:border-rose-900/50 dark:bg-rose-950/30">
                      <span className="font-medium text-rose-900 dark:text-rose-200">
                        {isBn ? 'এই নোটটি মুছে ফেলবেন?' : 'Delete this notebook entry?'}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await onDeletePair(pair.id);
                            setConfirmDeleteId(null);
                            if (editingId === pair.id) resetForm();
                          }}
                          className="rounded-md bg-rose-700 px-2.5 py-1 font-semibold text-white hover:bg-rose-800"
                        >
                          {isBn ? 'মুছুন' : 'Delete'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-md border border-slate-300 bg-white px-2.5 py-1 font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                        >
                          {isBn ? 'বাতিল' : 'Cancel'}
                        </button>
                      </div>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
