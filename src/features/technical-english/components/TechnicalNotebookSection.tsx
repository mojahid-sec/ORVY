import { useState } from 'react';
import { BookMarked, Edit3, Plus, Search, Trash2, X } from 'lucide-react';
import { PronunciationButton } from '@/src/components/index.ts';
import { db, DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import { useLiveQuery } from '@/src/hooks/index.ts';
import { generateId } from '@/src/utils/index.ts';
import type { TechnicalUiLanguage } from '../hooks/useTechnicalWorkspace.ts';

interface TechnicalNotebookSectionProps {
  uiLanguage: TechnicalUiLanguage;
}

export function TechnicalNotebookSection({ uiLanguage }: TechnicalNotebookSectionProps) {
  const isBn = uiLanguage === 'bn';
  const notebookState = useLiveQuery(
    () => db.notebook.where('userId').equals(DEFAULT_LOCAL_USER_ID).toArray(),
    []
  );
  const entries = notebookState.data ?? [];

  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [wordInput, setWordInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredEntries = entries.filter((e) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      e.title.toLowerCase().includes(q) ||
      e.content.toLowerCase().includes(q)
    );
  });

  const resetForm = () => {
    setEditingId(null);
    setWordInput('');
    setNoteInput('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wordInput.trim() || !noteInput.trim() || isSaving) return;
    setIsSaving(true);
    try {
      if (editingId) {
        await db.notebook.update(editingId, {
          title: wordInput.trim(),
          content: noteInput.trim(),
          updatedAt: Date.now(),
          syncStatus: 'local',
        });
      } else {
        await db.notebook.put({
          id: generateId('nb'),
          userId: DEFAULT_LOCAL_USER_ID,
          title: wordInput.trim(),
          content: noteInput.trim(),
          tags: ['technical'],
          isPinned: false,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          syncStatus: 'local',
        });
      }
      resetForm();
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await db.notebook.delete(id);
    setConfirmDeleteId(null);
    if (editingId === id) resetForm();
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Form */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookMarked className="h-5 w-5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              {editingId
                ? isBn
                  ? 'টেকনিক্যাল নোট সম্পাদনা'
                  : 'Edit Technical Note'
                : isBn
                  ? 'ব্যক্তিগত টেকনিক্যাল নোটবুক'
                  : 'Personal Technical Notebook'}
            </h2>
          </div>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isBn ? 'বাতিল' : 'Cancel'}</span>
            </button>
          ) : null}
        </div>

        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {isBn
            ? 'গুরুত্বপূর্ণ কোডিং স্নিপেট, কমান্ড, সিনট্যাক্স বা টেকনিক্যাল নোট সংরক্ষণ করুন।'
            : 'Record custom IT terms, Linux command reminders, and programming tips.'}
        </p>

        <form onSubmit={(e) => void handleSave(e)} className="mt-4 space-y-3.5">
          <div>
            <label
              htmlFor="tech-nb-word"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {isBn ? 'টেকনিক্যাল শব্দ বা কমান্ড' : 'Technical Term or Command'}
            </label>
            <input
              id="tech-nb-word"
              type="text"
              required
              value={wordInput}
              onChange={(e) => setWordInput(e.target.value)}
              placeholder="e.g. chmod +x / git rebase"
              className="font-reading-en mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="tech-nb-note"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {isBn ? 'ব্যক্তিগত নোট বা বিবরণ' : 'Personal Note / Explanation'}
            </label>
            <textarea
              id="tech-nb-note"
              rows={3}
              required
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder={isBn ? 'নোট বা ব্যবহারের নিয়ম লিখুন...' : 'Enter your note or usage rule...'}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <button
            type="submit"
            disabled={isSaving || !wordInput.trim() || !noteInput.trim()}
            className="inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 dark:bg-emerald-600"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>
              {isSaving
                ? isBn
                  ? 'সংরক্ষণ হচ্ছে...'
                  : 'Saving...'
                : editingId
                  ? isBn
                    ? 'নোট আপডেট করুন'
                    : 'Update Note'
                  : isBn
                    ? 'নোটবুকে যুক্ত করুন'
                    : 'Save to Notebook'}
            </span>
          </button>
        </form>
      </section>

      {/* Entries List */}
      <section className="space-y-4 lg:col-span-7">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111821]">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              {isBn ? `সংরক্ষিত নোট (${filteredEntries.length})` : `Saved Notes (${filteredEntries.length})`}
            </h3>
          </div>

          <div className="mt-3 relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isBn ? 'নোটবুকে খুঁজুন...' : 'Search notebook notes...'}
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#111821] dark:text-slate-400">
            {isBn ? 'কোনো টেকনিক্যাল নোট সংরক্ষিত নেই।' : 'No technical notebook entries saved yet.'}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredEntries.map((entry) => {
              const isConfirming = confirmDeleteId === entry.id;
              return (
                <article
                  key={entry.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                          {entry.title}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {new Date(entry.updatedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        {entry.content}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <PronunciationButton word={entry.title} compact />
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(entry.id);
                          setWordInput(entry.title);
                          setNoteInput(entry.content);
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(isConfirming ? null : entry.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {isConfirming ? (
                    <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs dark:border-rose-900/50 dark:bg-rose-950/30">
                      <span className="font-medium text-rose-900 dark:text-rose-200">
                        {isBn ? 'নোটটি মুছে ফেলবেন?' : 'Delete this note?'}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleDelete(entry.id)}
                          className="rounded bg-rose-700 px-2.5 py-1 font-semibold text-white hover:bg-rose-800"
                        >
                          {isBn ? 'মুছুন' : 'Delete'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded border border-slate-300 bg-white px-2.5 py-1 font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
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
