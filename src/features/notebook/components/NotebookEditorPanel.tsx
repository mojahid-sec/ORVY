import type { FormEvent } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  Pin,
  Plus,
  Save,
  Tag,
  X,
} from 'lucide-react';
import type {
  NotebookDraftInput,
  NotebookEntryType,
  NotebookExpressionCategory,
  NotebookNoteCategory,
  NotebookUiLanguage,
} from '@/src/types/index.ts';
import type { NotebookSaveStatus } from '../hooks/useNotebookWorkspace.ts';
import {
  DAILY_LESSON_OPTIONS,
  EXPRESSION_CATEGORIES,
  NOTE_CATEGORIES,
} from '../services/notebook.service.ts';

interface NotebookEditorPanelProps {
  draft: NotebookDraftInput;
  tagInput: string;
  onTagInputChange: (val: string) => void;
  onAddTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
  onUpdateDraft: (patch: Partial<NotebookDraftInput>) => void;
  onManualSave: () => Promise<void>;
  onOpenDuplicate: (id: string) => Promise<void>;
  onClose: () => Promise<void>;
  saveStatus: NotebookSaveStatus;
  saveError: string | null;
  duplicateEntryId: string | null;
  lastSavedAt: number | null;
  uiLanguage: NotebookUiLanguage;
}

const ENTRY_TYPE_OPTIONS: ReadonlyArray<{
  id: NotebookEntryType;
  en: string;
  bn: string;
}> = [
  { id: 'study_note', en: 'Personal Note', bn: 'ব্যক্তিগত নোট' },
  { id: 'vocabulary_note', en: 'My Vocabulary', bn: 'আমার শব্দ নোট' },
  { id: 'useful_expression', en: 'Useful Expression', bn: 'প্রয়োজনীয় অভিব্যক্তি' },
];

const PART_OF_SPEECH_OPTIONS: readonly string[] = [
  '',
  'noun',
  'verb',
  'adjective',
  'adverb',
  'phrasal verb',
  'phrase / idiom',
  'preposition',
  'conjunction',
];

export function NotebookEditorPanel({
  draft,
  tagInput,
  onTagInputChange,
  onAddTag,
  onRemoveTag,
  onUpdateDraft,
  onManualSave,
  onOpenDuplicate,
  onClose,
  saveStatus,
  saveError,
  duplicateEntryId,
  lastSavedAt,
  uiLanguage,
}: NotebookEditorPanelProps) {
  const isBn = uiLanguage === 'bn';
  const isEditing = Boolean(draft.id);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void onManualSave();
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111821]">
      {/* Header + Save Status */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {isEditing
              ? isBn
                ? 'নোট সম্পাদনা করুন'
                : 'Edit Notebook Entry'
              : isBn
                ? 'নতুন নোট লিখুন'
                : 'Create New Entry'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {saveStatus === 'saving'
              ? isBn
                ? 'সংরক্ষণ হচ্ছে...'
                : 'Saving changes...'
              : saveStatus === 'saved'
                ? isBn
                  ? `স্বয়ংক্রিয়ভাবে সংরক্ষিত হয়েছে${lastSavedAt ? ` (${new Date(lastSavedAt).toLocaleTimeString()})` : ''}`
                  : `Saved safely${lastSavedAt ? ` at ${new Date(lastSavedAt).toLocaleTimeString()}` : ''}`
                : saveStatus === 'unsaved'
                  ? isBn
                    ? 'অসংরক্ষিত পরিবর্তন — স্বয়ংক্রিয়ভাবে সেভ হবে'
                    : 'Unsaved changes — auto-saving shortly...'
                  : isBn
                    ? 'ইংরেজি ও বাংলা উভয় ভাষায় নোট লিখতে পারেন'
                    : 'Supports English and Bangla with automatic local saving'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onUpdateDraft({ isPinned: !draft.isPinned })}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              draft.isPinned
                ? 'border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            <Pin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {draft.isPinned
                ? isBn
                  ? 'পিন করা আছে'
                  : 'Pinned'
                : isBn
                  ? 'পিন করুন'
                  : 'Pin'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void onClose()}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isBn ? 'বন্ধ করুন' : 'Close'}</span>
          </button>
        </div>
      </div>

      {/* Entry Type Switcher (only switchable on new notes or cleanly labeled) */}
      <div className="mt-4 flex flex-wrap gap-2">
        {ENTRY_TYPE_OPTIONS.map((opt) => {
          const active = draft.entryType === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() =>
                onUpdateDraft({
                  entryType: opt.id,
                  category:
                    opt.id === 'vocabulary_note'
                      ? 'vocabulary'
                      : opt.id === 'useful_expression'
                        ? 'expression'
                        : draft.category === 'vocabulary' || draft.category === 'expression'
                          ? 'general'
                          : draft.category,
                  expressionCategory:
                    opt.id === 'useful_expression'
                      ? draft.expressionCategory ?? 'daily_conversation'
                      : undefined,
                })
              }
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                active
                  ? 'border-emerald-700 bg-emerald-700 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {isBn ? opt.bn : opt.en}
            </button>
          );
        })}
      </div>

      {/* Error or Duplicate Alert */}
      {saveError ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{saveError}</span>
          </div>
          {duplicateEntryId ? (
            <button
              type="button"
              onClick={() => void onOpenDuplicate(duplicateEntryId)}
              className="rounded-lg bg-rose-700 px-2.5 py-1 text-xs font-bold text-white hover:bg-rose-800"
            >
              {isBn ? 'বিদ্যমান নোটটি খুলুন' : 'Open Existing Note'}
            </button>
          ) : null}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        {draft.entryType === 'study_note' ? (
          <>
            <div>
              <label
                htmlFor="nb-note-title"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {isBn ? 'নোটের শিরোনাম *' : 'Note Title *'}
              </label>
              <input
                id="nb-note-title"
                type="text"
                required
                value={draft.title}
                onChange={(e) => onUpdateDraft({ title: e.target.value })}
                placeholder={
                  isBn
                    ? 'যেমন: Present Perfect Tense-এর ব্যবহার বা ক্লাসের গুরুত্বপূর্ণ নোট'
                    : 'e.g. Present Perfect rules or common prepositions'
                }
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0D131A] dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="nb-note-content"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {isBn ? 'বিস্তারিত নোট (ইংরেজি ও বাংলা)' : 'Detailed Note Content (English & Bangla)'}
              </label>
              <textarea
                id="nb-note-content"
                rows={7}
                value={draft.content}
                onChange={(e) => onUpdateDraft({ content: e.target.value })}
                placeholder={
                  isBn
                    ? 'আপনার শেখা নিয়ম, উদাহরণ, প্যারাগ্রাফ বা মনে রাখার কৌশল লিখুন...'
                    : 'Write your explanations, sample sentences, grammar reminders, or long study notes...'
                }
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0D131A] dark:text-white"
              />
            </div>
          </>
        ) : null}

        {draft.entryType === 'vocabulary_note' ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="nb-vocab-word"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {isBn ? 'ইংরেজি শব্দ (English Word) *' : 'English Word *'}
                </label>
                <input
                  id="nb-vocab-word"
                  type="text"
                  required
                  value={draft.englishWord ?? ''}
                  onChange={(e) =>
                    onUpdateDraft({
                      englishWord: e.target.value,
                      title: e.target.value,
                    })
                  }
                  placeholder="e.g. consistent"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0D131A] dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="nb-vocab-meaning"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {isBn ? 'বাংলা অর্থ (Bangla Meaning) *' : 'Bangla Meaning *'}
                </label>
                <input
                  id="nb-vocab-meaning"
                  type="text"
                  required
                  value={draft.banglaMeaning ?? ''}
                  onChange={(e) => onUpdateDraft({ banglaMeaning: e.target.value })}
                  placeholder="যেমন: ধারাবাহিক / নিয়মিত"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0D131A] dark:text-white"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="nb-vocab-pron"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {isBn
                    ? 'বাংলা উচ্চারণ (IPA নয়)'
                    : 'Bangla Pronunciation (Plain Bangla)'}
                </label>
                <input
                  id="nb-vocab-pron"
                  type="text"
                  value={draft.banglaPronunciation ?? ''}
                  onChange={(e) =>
                    onUpdateDraft({ banglaPronunciation: e.target.value })
                  }
                  placeholder="যেমন: কন-সিস-ট্যান্ট"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0D131A] dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="nb-vocab-pos"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {isBn ? 'পদ (Part of Speech)' : 'Part of Speech (Optional)'}
                </label>
                <select
                  id="nb-vocab-pos"
                  value={draft.partOfSpeech ?? ''}
                  onChange={(e) => onUpdateDraft({ partOfSpeech: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0D131A] dark:text-white"
                >
                  <option value="">
                    {isBn ? 'জানা থাকলে নির্বাচন করুন...' : 'Select if known...'}
                  </option>
                  {PART_OF_SPEECH_OPTIONS.filter(Boolean).map((pos) => (
                    <option key={pos} value={pos}>
                      {pos}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="nb-vocab-example"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {isBn ? 'নিজের তৈরি ইংরেজি উদাহরণ' : 'Personal Example Sentence'}
                </label>
                <textarea
                  id="nb-vocab-example"
                  rows={2}
                  value={draft.exampleSentence ?? ''}
                  onChange={(e) => onUpdateDraft({ exampleSentence: e.target.value })}
                  placeholder="e.g. Consistent practice helps me speak better."
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0D131A] dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="nb-vocab-example-bn"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {isBn ? 'উদাহরণের বাংলা অনুবাদ' : 'Bangla Translation of Example'}
                </label>
                <textarea
                  id="nb-vocab-example-bn"
                  rows={2}
                  value={draft.exampleBangla ?? ''}
                  onChange={(e) => onUpdateDraft({ exampleBangla: e.target.value })}
                  placeholder="যেমন: নিয়মিত অনুশীলন আমাকে ভালো বলতে সাহায্য করে।"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0D131A] dark:text-white"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="nb-vocab-hint"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {isBn ? 'ব্যক্তিগত ব্যাখ্যা বা মনে রাখার কৌশল' : 'Personal Explanation or Memory Hint'}
              </label>
              <textarea
                id="nb-vocab-hint"
                rows={2}
                value={draft.memoryHint ?? ''}
                onChange={(e) => onUpdateDraft({ memoryHint: e.target.value })}
                placeholder={
                  isBn
                    ? 'শব্দটি কীভাবে ব্যবহার করতে হয় বা মনে রাখার সহজ উপায় লিখুন...'
                    : 'Any personal reminder, collocation, or memory cue...'
                }
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0D131A] dark:text-white"
              />
            </div>
          </>
        ) : null}

        {draft.entryType === 'useful_expression' ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="nb-expr-title"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {isBn ? 'ইংরেজি অভিব্যক্তি / বাক্যাংশ *' : 'English Expression *'}
                </label>
                <input
                  id="nb-expr-title"
                  type="text"
                  required
                  value={draft.title}
                  onChange={(e) => onUpdateDraft({ title: e.target.value })}
                  placeholder="e.g. Could you clarify what you mean by that?"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0D131A] dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="nb-expr-cat"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {isBn ? 'ক্ষেত্র / ধরন' : 'Situation Category'}
                </label>
                <select
                  id="nb-expr-cat"
                  value={draft.expressionCategory ?? 'daily_conversation'}
                  onChange={(e) =>
                    onUpdateDraft({
                      expressionCategory: e.target.value as NotebookExpressionCategory,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0D131A] dark:text-white"
                >
                  {EXPRESSION_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {isBn ? c.bn : c.en}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="nb-expr-bn"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {isBn ? 'বাংলা অর্থ' : 'Bangla Meaning'}
                </label>
                <input
                  id="nb-expr-bn"
                  type="text"
                  value={draft.banglaMeaning ?? ''}
                  onChange={(e) => onUpdateDraft({ banglaMeaning: e.target.value })}
                  placeholder="যেমন: আপনি কী বোঝাতে চেয়েছেন তা কি একটু স্পষ্ট করবেন?"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0D131A] dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="nb-expr-when"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {isBn ? 'কখন ও কোথায় ব্যবহার করবেন' : 'When & Where to Use It'}
                </label>
                <input
                  id="nb-expr-when"
                  type="text"
                  value={draft.usageContext ?? ''}
                  onChange={(e) => onUpdateDraft({ usageContext: e.target.value })}
                  placeholder={
                    isBn
                      ? 'যেমন: মিটিং, ক্লাস বা ইন্টারভিউতে ভদ্রভাবে প্রশ্ন করতে'
                      : 'e.g. Polite follow-up during interviews or team calls'
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0D131A] dark:text-white"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="nb-expr-example"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {isBn ? 'স্বাভাবিক উদাহরণ' : 'Natural Example'}
              </label>
              <textarea
                id="nb-expr-example"
                rows={2}
                value={draft.exampleSentence ?? ''}
                onChange={(e) => onUpdateDraft({ exampleSentence: e.target.value })}
                placeholder="e.g. Before I start the task, could you clarify the deadline?"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0D131A] dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="nb-expr-note"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {isBn ? 'ব্যক্তিগত নোট' : 'Personal Notes'}
              </label>
              <textarea
                id="nb-expr-note"
                rows={3}
                value={draft.content}
                onChange={(e) => onUpdateDraft({ content: e.target.value })}
                placeholder={
                  isBn
                    ? 'উচ্চারণ বা ব্যবহারের বাড়তি কোনো কথা লিখে রাখুন...'
                    : 'Any personal reminder about tone, formality, or variations...'
                }
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0D131A] dark:text-white"
              />
            </div>
          </>
        ) : null}

        {/* Shared Organization: Category, Daily Course Lesson Association & Tags */}
        <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 dark:border-slate-800 dark:bg-[#0D131A]">
          <div>
            <label
              htmlFor="nb-category-select"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {isBn ? 'বিভাগ (Category)' : 'Note Category'}
            </label>
            <select
              id="nb-category-select"
              value={draft.category ?? 'general'}
              onChange={(e) =>
                onUpdateDraft({ category: e.target.value as NotebookNoteCategory })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#111821] dark:text-white"
            >
              {NOTE_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {isBn ? cat.bn : cat.en}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="nb-lesson-link"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              <BookOpen className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span>
                {isBn
                  ? 'দৈনিক কোর্সের পাঠ যুক্ত করুন (ঐচ্ছিক)'
                  : 'Link to Daily Course Lesson (Optional)'}
              </span>
            </label>
            <select
              id="nb-lesson-link"
              value={draft.linkedLessonDay ?? ''}
              onChange={(e) => {
                const raw = e.target.value;
                if (!raw) {
                  onUpdateDraft({
                    linkedLessonDay: undefined,
                    linkedLessonTitle: undefined,
                  });
                  return;
                }
                const dayNum = Number(raw);
                const meta = DAILY_LESSON_OPTIONS.find((d) => d.dayNumber === dayNum);
                onUpdateDraft({
                  linkedLessonDay: dayNum,
                  linkedLessonTitle: meta?.titleEn,
                });
              }}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#111821] dark:text-white"
            >
              <option value="">
                {isBn
                  ? 'স্বতন্ত্র নোট (কোনো পাঠের সাথে যুক্ত নয়)'
                  : 'Standalone note (not linked to a lesson)'}
              </option>
              {DAILY_LESSON_OPTIONS.map((meta) => (
                <option key={meta.dayNumber} value={meta.dayNumber}>
                  {isBn
                    ? `দিন ${meta.dayNumber}: ${meta.titleBn}`
                    : `Day ${meta.dayNumber}: ${meta.titleEn}`}
                </option>
              ))}
            </select>
          </div>

          {/* Tags input */}
          <div className="sm:col-span-2">
            <label
              htmlFor="nb-tag-input"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              <Tag className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span>{isBn ? 'ট্যাগ (খোঁজার সুবিধার্থে)' : 'Tags (Optional)'}</span>
            </label>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <input
                id="nb-tag-input"
                type="text"
                value={tagInput}
                onChange={(e) => onTagInputChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    onAddTag(tagInput);
                  }
                }}
                placeholder={isBn ? 'ট্যাগ লিখে Add চাপুন...' : 'Type a tag and click Add...'}
                className="min-w-44 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#111821] dark:text-white"
              />
              <button
                type="button"
                onClick={() => onAddTag(tagInput)}
                disabled={!tagInput.trim()}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isBn ? 'ট্যাগ যুক্ত করুন' : 'Add Tag'}</span>
              </button>
            </div>

            {draft.tags.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {draft.tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    #{t}
                    <button
                      type="button"
                      onClick={() => onRemoveTag(t)}
                      aria-label={`Remove tag ${t}`}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="submit"
            disabled={saveStatus === 'saving'}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            {saveStatus === 'saved' && !saveError ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {saveStatus === 'saving'
                ? isBn
                  ? 'সংরক্ষণ হচ্ছে...'
                  : 'Saving...'
                : isEditing
                  ? isBn
                    ? 'পরিবর্তন সংরক্ষণ করুন'
                    : 'Save Changes'
                  : isBn
                    ? 'নোটবুকে সংরক্ষণ করুন'
                    : 'Save to Notebook'}
            </span>
          </button>
        </div>
      </form>
    </section>
  );
}
