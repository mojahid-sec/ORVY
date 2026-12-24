import {
  AlertCircle,
  BookOpen,
  Calendar,
  Edit3,
  MessageSquarePlus,
  NotebookPen,
  Pin,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { PronunciationButton } from '@/src/components/index.ts';
import type {
  NotebookEntryType,
  NotebookExpressionCategory,
  NotebookNormalizedItem,
  NotebookNoteCategory,
  NotebookSortOrder,
} from '@/src/types/index.ts';
import { NotebookBackupBar } from './components/NotebookBackupBar.tsx';
import { NotebookEditorPanel } from './components/NotebookEditorPanel.tsx';
import { useNotebookWorkspace } from './hooks/useNotebookWorkspace.ts';
import {
  DAILY_LESSON_OPTIONS,
  EXPRESSION_CATEGORIES,
  NOTE_CATEGORIES,
} from './services/notebook.service.ts';

function getCategoryLabel(cat: NotebookNoteCategory, isBn: boolean): string {
  const found = NOTE_CATEGORIES.find((c) => c.id === cat);
  return found ? (isBn ? found.bn : found.en) : cat;
}

function getExprCategoryLabel(
  cat: NotebookExpressionCategory | undefined,
  isBn: boolean
): string | null {
  if (!cat) return null;
  const found = EXPRESSION_CATEGORIES.find((c) => c.id === cat);
  return found ? (isBn ? found.bn : found.en) : cat;
}

function formatDateShort(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function NotebookView() {
  const {
    uiLanguage,
    setUiLanguage,
    allItems,
    filteredItems,
    pinnedItems,
    metrics,
    isLoading,
    queryError,
    filter,
    setSearchQuery,
    setEntryTypeFilter,
    setCategoryFilter,
    setExpressionCategoryFilter,
    setPinnedOnly,
    setLessonDayFilter,
    setSortBy,
    clearAllFilters,
    isEditorOpen,
    draft,
    tagInput,
    setTagInput,
    saveStatus,
    saveError,
    duplicateEntryId,
    lastSavedAt,
    confirmDeleteId,
    setConfirmDeleteId,
    backupNotice,
    setBackupNotice,
    blocker,
    openNewDraft,
    openExistingItem,
    openEntryById,
    closeEditor,
    updateDraft,
    addTag,
    removeTag,
    handleManualSave,
    handleTogglePin,
    handleDeleteEntry,
    handleExportBackup,
    handleImportBackupFile,
  } = useNotebookWorkspace();

  const isBn = uiLanguage === 'bn';

  const hasActiveFilters =
    filter.searchQuery.trim().length > 0 ||
    filter.entryType !== 'all' ||
    filter.category !== 'all' ||
    filter.expressionCategory !== 'all' ||
    filter.pinnedOnly ||
    filter.lessonDay !== 'all';

  const renderEntryBadge = (item: NotebookNormalizedItem) => {
    if (item.entryType === 'vocabulary_note') {
      return (
        <span className="rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-800 dark:border-sky-800/60 dark:bg-sky-950/40 dark:text-sky-200">
          {isBn ? 'শব্দ নোট' : 'Vocabulary'}
        </span>
      );
    }
    if (item.entryType === 'useful_expression') {
      return (
        <span className="rounded-md border border-violet-200 bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-violet-800 dark:border-violet-800/60 dark:bg-violet-950/40 dark:text-violet-200">
          {isBn ? 'অভিব্যক্তি' : 'Expression'}
        </span>
      );
    }
    return (
      <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200">
        {isBn ? 'অধ্যয়ন নোট' : 'Study Note'}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Navigation blocker guard when unsaved changes exist */}
      {blocker.state === 'blocked' ? (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-700 dark:bg-amber-950/50">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-sm text-amber-950 dark:text-amber-100">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-bold">
                  {isBn
                    ? 'আপনার নোটে অসংরক্ষিত পরিবর্তন রয়েছে'
                    : 'You have unsaved notebook changes'}
                </p>
                <p className="text-xs opacity-90">
                  {isBn
                    ? 'অন্য পেজে যাওয়ার আগে নোটটি সেভ করে যাবেন নাকি এখানেই থাকবেন?'
                    : 'Save your changes before leaving, or stay to finish editing.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => blocker.reset?.()}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {isBn ? 'এখানে থাকুন' : 'Stay'}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await handleManualSave();
                  blocker.proceed?.();
                }}
                className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
              >
                {isBn ? 'সেভ করে যান' : 'Save & Leave'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Header & Quick Create Actions */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-200">
              <NotebookPen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isBn ? 'ব্যক্তিগত ইংরেজি নোটবুক' : 'Personal English Study Companion'}
              </span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
              {isBn ? 'আমার ইংরেজি শেখার নোটবুক' : 'My English Learning Notebook'}
            </h1>
            <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              {isBn
                ? 'ব্যক্তিগত নোট, নতুন শব্দের বাংলা অর্থ ও উচ্চারণ, দৈনন্দিন প্রয়োজনীয় ইংরেজি অভিব্যক্তি এবং পাঠভিত্তিক নোট নিরাপদে সংরক্ষণ করুন।'
                : 'Keep study notes, personal vocabulary entries with Bangla pronunciation, useful real-life expressions, pinned items, and lesson-linked notes in one calm space.'}
            </p>
          </div>

          <div
            role="group"
            aria-label="Language toggle"
            className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-900"
          >
            <button
              type="button"
              onClick={() => setUiLanguage('bn')}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                isBn
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              বাংলা
            </button>
            <button
              type="button"
              onClick={() => setUiLanguage('en')}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                !isBn
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              English
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => void openNewDraft('study_note')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{isBn ? 'নতুন নোট লিখুন' : 'New Study Note'}</span>
          </button>

          <button
            type="button"
            onClick={() => void openNewDraft('vocabulary_note')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-600 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-100"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{isBn ? 'নতুন শব্দ নোট' : 'New Vocabulary Note'}</span>
          </button>

          <button
            type="button"
            onClick={() => void openNewDraft('useful_expression')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
            <span>{isBn ? 'প্রয়োজনীয় অভিব্যক্তি যোগ' : 'New Useful Expression'}</span>
          </button>
        </div>

        {/* Summary Metrics */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#0D131A]">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {isBn ? 'মোট নোট' : 'Total Items'}
            </p>
            <p className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
              {metrics.totalCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#0D131A]">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {isBn ? 'অধ্যয়ন নোট' : 'Study Notes'}
            </p>
            <p className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
              {metrics.studyNotesCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#0D131A]">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {isBn ? 'শব্দ নোট' : 'My Vocabulary'}
            </p>
            <p className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
              {metrics.vocabularyNotesCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#0D131A]">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {isBn ? 'অভিব্যক্তি' : 'Expressions'}
            </p>
            <p className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
              {metrics.usefulExpressionsCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#0D131A]">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {isBn ? 'পিন করা' : 'Pinned'}
            </p>
            <p className="mt-0.5 text-lg font-bold text-amber-700 dark:text-amber-300">
              {metrics.pinnedCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#0D131A]">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {isBn ? 'পাঠযুক্ত নোট' : 'Lesson-Linked'}
            </p>
            <p className="mt-0.5 text-lg font-bold text-emerald-700 dark:text-emerald-300">
              {metrics.lessonLinkedCount}
            </p>
          </div>
        </div>
      </section>

      {/* Active Note Editor */}
      {isEditorOpen ? (
        <NotebookEditorPanel
          draft={draft}
          tagInput={tagInput}
          onTagInputChange={setTagInput}
          onAddTag={addTag}
          onRemoveTag={removeTag}
          onUpdateDraft={updateDraft}
          onManualSave={handleManualSave}
          onOpenDuplicate={openEntryById}
          onClose={closeEditor}
          saveStatus={saveStatus}
          saveError={saveError}
          duplicateEntryId={duplicateEntryId}
          lastSavedAt={lastSavedAt}
          uiLanguage={uiLanguage}
        />
      ) : null}

      {/* Pinned Notes & Expressions Quick Access */}
      {pinnedItems.length > 0 ? (
        <section className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/50 p-4 sm:p-5 dark:border-amber-800/50 dark:bg-amber-950/20">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Pin className="h-4 w-4 text-amber-700 dark:text-amber-300" aria-hidden="true" />
              <h2 className="text-sm font-bold text-amber-950 dark:text-amber-100">
                {isBn
                  ? `পিন করা গুরুত্বপূর্ণ নোট ও অভিব্যক্তি (${pinnedItems.length})`
                  : `Pinned Notes & Expressions (${pinnedItems.length})`}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setPinnedOnly(!filter.pinnedOnly)}
              className="text-xs font-semibold text-amber-800 hover:underline dark:text-amber-300"
            >
              {filter.pinnedOnly
                ? isBn
                  ? 'সবগুলো দেখান'
                  : 'Show All Items'
                : isBn
                  ? 'শুধু পিন করা ফিল্টার করুন'
                  : 'Filter Pinned Only'}
            </button>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {pinnedItems.slice(0, 6).map((item) => (
              <div
                key={`pin_${item.id}`}
                className="flex items-start justify-between gap-2 rounded-xl border border-amber-200 bg-white p-3 dark:border-amber-800/40 dark:bg-[#111821]"
              >
                <button
                  type="button"
                  onClick={() => void openExistingItem(item)}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                    {item.entryType === 'vocabulary_note'
                      ? item.englishWord ?? item.title
                      : item.title}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-600 dark:text-slate-300">
                    {item.banglaMeaning ?? item.content}
                  </p>
                </button>
                <div className="flex shrink-0 items-center gap-1">
                  {item.entryType !== 'study_note' ? (
                    <PronunciationButton
                      word={item.englishWord ?? item.title}
                      compact
                      sourceId={`pin_speak_${item.id}`}
                    />
                  ) : null}
                  <button
                    type="button"
                    title={isBn ? 'আনপিন করুন' : 'Unpin'}
                    aria-label={isBn ? 'আনপিন করুন' : 'Unpin'}
                    onClick={() => void handleTogglePin(item.id)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200"
                  >
                    <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Search & Organization Filters */}
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#111821]">
        {/* Type Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', en: 'All Entries', bn: 'সব নোট', count: metrics.totalCount },
                { id: 'study_note', en: 'Study Notes', bn: 'অধ্যয়ন নোট', count: metrics.studyNotesCount },
                { id: 'vocabulary_note', en: 'My Vocabulary', bn: 'আমার শব্দ', count: metrics.vocabularyNotesCount },
                { id: 'useful_expression', en: 'Expressions', bn: 'অভিব্যক্তি', count: metrics.usefulExpressionsCount },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setEntryTypeFilter(tab.id as 'all' | NotebookEntryType)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                  filter.entryType === tab.id
                    ? 'border-emerald-700 bg-emerald-700 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {isBn ? tab.bn : tab.en} ({tab.count})
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPinnedOnly(!filter.pinnedOnly)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              filter.pinnedOnly
                ? 'border-amber-500 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            <Pin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isBn ? 'শুধু পিন করা' : 'Pinned Only'}</span>
          </button>
        </div>

        {/* Search + Dropdowns */}
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={filter.searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isBn
                  ? 'শিরোনাম, ইংরেজি শব্দ, বাংলা অর্থ, পাঠ বা ট্যাগ দিয়ে খুঁজুন...'
                  : 'Search title, English word, Bangla meaning, content, lesson...'
              }
              className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0D131A] dark:text-white"
            />
          </div>

          <div className="md:col-span-2">
            <select
              aria-label={isBn ? 'বিভাগ ফিল্টার' : 'Filter by category'}
              value={filter.category}
              onChange={(e) =>
                setCategoryFilter(e.target.value as 'all' | NotebookNoteCategory)
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0D131A] dark:text-white"
            >
              <option value="all">{isBn ? 'সব বিভাগ' : 'All Categories'}</option>
              {NOTE_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {isBn ? c.bn : c.en}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label={isBn ? 'পাঠ অনুযায়ী ফিল্টার' : 'Filter by Daily Course lesson'}
              value={filter.lessonDay}
              onChange={(e) => {
                const v = e.target.value;
                setLessonDayFilter(v === 'all' ? 'all' : Number(v));
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0D131A] dark:text-white"
            >
              <option value="all">{isBn ? 'সব পাঠ / স্বতন্ত্র' : 'All Lessons & Standalone'}</option>
              {DAILY_LESSON_OPTIONS.map((meta) => (
                <option key={meta.dayNumber} value={meta.dayNumber}>
                  {isBn
                    ? `দিন ${meta.dayNumber}: ${meta.titleBn}`
                    : `Day ${meta.dayNumber}: ${meta.titleEn}`}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label={isBn ? 'সাজানোর ক্রম' : 'Sort order'}
              value={filter.sortBy}
              onChange={(e) => setSortBy(e.target.value as NotebookSortOrder)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0D131A] dark:text-white"
            >
              <option value="updated_desc">
                {isBn ? 'সাম্প্রতিক আপডেট' : 'Recently Updated'}
              </option>
              <option value="newest_desc">
                {isBn ? 'নতুন তৈরি আগে' : 'Newest First'}
              </option>
              <option value="oldest_asc">
                {isBn ? 'পুরনো আগে' : 'Oldest First'}
              </option>
            </select>
          </div>
        </div>

        {/* Expression sub-filter when viewing All or Expressions */}
        {(filter.entryType === 'useful_expression' || filter.entryType === 'all') &&
        metrics.usefulExpressionsCount > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {isBn ? 'অভিব্যক্তির ক্ষেত্র:' : 'Expression Context:'}
            </span>
            <button
              type="button"
              onClick={() => setExpressionCategoryFilter('all')}
              className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                filter.expressionCategory === 'all'
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-200'
                  : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-[#0D131A] dark:text-slate-300'
              }`}
            >
              {isBn ? 'সব' : 'All'}
            </button>
            {EXPRESSION_CATEGORIES.map((ec) => (
              <button
                key={ec.id}
                type="button"
                onClick={() => setExpressionCategoryFilter(ec.id)}
                className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                  filter.expressionCategory === ec.id
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-200'
                    : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-[#0D131A] dark:text-slate-300'
                }`}
              >
                {isBn ? ec.bn : ec.en}
              </button>
            ))}
          </div>
        ) : null}
      </section>

      {/* Database Error */}
      {queryError ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
          {queryError.message}
        </div>
      ) : null}

      {/* Notebook Items List */}
      {isLoading ? (
        <div className="space-y-3">
          <div className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]" />
          <div className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]" />
        </div>
      ) : filteredItems.length === 0 ? (
        <section className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#111821]">
          <NotebookPen className="mx-auto h-9 w-9 text-slate-400" aria-hidden="true" />
          <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
            {allItems.length === 0
              ? isBn
                ? 'আপনার নোটবুক এখনও খালি'
                : 'Your Personal Notebook is Ready'
              : isBn
                ? 'এই অনুসন্ধানে কোনো নোট পাওয়া যায়নি'
                : 'No matching notebook entries found'}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
            {allItems.length === 0
              ? isBn
                ? 'উপরের বাটন থেকে আপনার প্রথম নোট, নতুন শব্দের অর্থ বা প্রয়োজনীয় অভিব্যক্তি সংরক্ষণ করুন।'
                : 'Start writing personal study notes, saving custom vocabulary with Bangla meanings, or collecting useful real-life expressions.'
              : isBn
                ? 'ফিল্টার বা খোঁজার শব্দ পরিবর্তন করে আবার দেখুন।'
                : 'Try clearing your search or resetting filters to see all saved items.'}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={clearAllFilters}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {isBn ? 'সব ফিল্টার মুছুন' : 'Reset Filters'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void openNewDraft('study_note')}
                className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
              >
                {isBn ? 'প্রথম নোট লিখুন' : 'Write Your First Note'}
              </button>
            )}
          </div>
        </section>
      ) : (
        <section className="space-y-3">
          {filteredItems.map((item) => {
            const isConfirmingDelete = confirmDeleteId === item.id;
            const exprLabel = getExprCategoryLabel(item.expressionCategory, isBn);

            return (
              <article
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-[#111821] dark:hover:border-slate-700"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-2">
                    {/* Badges */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {renderEntryBadge(item)}
                      <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {getCategoryLabel(item.category, isBn)}
                      </span>
                      {exprLabel ? (
                        <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {exprLabel}
                        </span>
                      ) : null}
                      {item.partOfSpeech ? (
                        <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] italic text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {item.partOfSpeech}
                        </span>
                      ) : null}
                      {item.linkedLessonDay ? (
                        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200">
                          <BookOpen className="h-3 w-3" aria-hidden="true" />
                          <span>
                            {isBn
                              ? `দিন ${item.linkedLessonDay}`
                              : `Day ${item.linkedLessonDay}`}
                            {item.linkedLessonTitle ? `: ${item.linkedLessonTitle}` : ''}
                          </span>
                        </span>
                      ) : null}
                    </div>

                    {/* Title / Headword / Expression */}
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {item.entryType === 'vocabulary_note'
                          ? item.englishWord ?? item.title
                          : item.title}
                      </h3>
                      {item.banglaPronunciation ? (
                        <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                          ({item.banglaPronunciation})
                        </span>
                      ) : null}
                    </div>

                    {/* Vocabulary structured body */}
                    {item.entryType === 'vocabulary_note' ? (
                      <div className="space-y-1.5 text-sm">
                        {item.banglaMeaning ? (
                          <p className="font-semibold text-slate-800 dark:text-slate-100">
                            {item.banglaMeaning}
                          </p>
                        ) : null}
                        {item.exampleSentence ? (
                          <p className="text-xs text-slate-700 dark:text-slate-300">
                            <span className="font-semibold">
                              {isBn ? 'উদাহরণ: ' : 'Example: '}
                            </span>
                            {item.exampleSentence}
                            {item.exampleBangla ? ` — ${item.exampleBangla}` : ''}
                          </p>
                        ) : null}
                        {item.memoryHint ? (
                          <p className="whitespace-pre-wrap text-xs text-slate-600 dark:text-slate-400">
                            <span className="font-semibold">
                              {isBn ? 'নোট/টিপস: ' : 'Hint: '}
                            </span>
                            {item.memoryHint}
                          </p>
                        ) : null}
                      </div>
                    ) : item.entryType === 'useful_expression' ? (
                      <div className="space-y-1.5 text-sm">
                        {item.banglaMeaning ? (
                          <p className="font-semibold text-slate-800 dark:text-slate-100">
                            {item.banglaMeaning}
                          </p>
                        ) : null}
                        {item.usageContext ? (
                          <p className="text-xs text-slate-600 dark:text-slate-300">
                            <span className="font-semibold">
                              {isBn ? 'ব্যবহারের ক্ষেত্র: ' : 'When to use: '}
                            </span>
                            {item.usageContext}
                          </p>
                        ) : null}
                        {item.exampleSentence ? (
                          <p className="text-xs text-slate-700 dark:text-slate-300">
                            <span className="font-semibold">
                              {isBn ? 'উদাহরণ: ' : 'Example: '}
                            </span>
                            {item.exampleSentence}
                          </p>
                        ) : null}
                        {item.content ? (
                          <p className="whitespace-pre-wrap text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                            {item.content}
                          </p>
                        ) : null}
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                        {item.content}
                      </p>
                    )}

                    {/* Tags & Timestamps */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="h-3 w-3" aria-hidden="true" />
                        {isBn ? 'তৈরি:' : 'Created:'} {formatDateShort(item.createdAt)}
                      </span>
                      <span className="tabular-nums">
                        {isBn ? 'আপডেট:' : 'Updated:'} {formatDateShort(item.updatedAt)}
                      </span>
                      {item.tags.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {item.tags.map((t) => (
                            <span
                              key={`${item.id}_${t}`}
                              className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                            >
                              #{t}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {/* Row Actions */}
                  <div className="flex shrink-0 items-center gap-1.5">
                    {item.entryType !== 'study_note' ? (
                      <PronunciationButton
                        word={item.englishWord ?? item.title}
                        compact
                        sourceId={`nb_speak_${item.id}`}
                      />
                    ) : null}

                    <button
                      type="button"
                      onClick={() => void handleTogglePin(item.id)}
                      title={
                        item.isPinned
                          ? isBn
                            ? 'আনপিন করুন'
                            : 'Unpin'
                          : isBn
                            ? 'পিন করুন'
                            : 'Pin'
                      }
                      aria-label={item.isPinned ? 'Unpin note' : 'Pin note'}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                        item.isPinned
                          ? 'border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200'
                          : 'border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => void openExistingItem(item)}
                      title={isBn ? 'সম্পাদনা করুন' : 'Edit note'}
                      aria-label={isBn ? 'সম্পাদনা করুন' : 'Edit note'}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDeleteId(isConfirmingDelete ? null : item.id)
                      }
                      title={isBn ? 'মুছুন' : 'Delete note'}
                      aria-label={isBn ? 'মুছুন' : 'Delete note'}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400 dark:hover:bg-rose-950/30"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Safe inline delete confirmation */}
                {isConfirmingDelete ? (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs dark:border-rose-900/50 dark:bg-rose-950/30">
                    <span className="font-semibold text-rose-900 dark:text-rose-200">
                      {isBn
                        ? 'আপনি কি নিশ্চিতভাবে এই নোটটি মুছে ফেলতে চান?'
                        : 'Are you sure you want to delete this entry?'}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleDeleteEntry(item.id)}
                        className="rounded-lg bg-rose-700 px-3 py-1 font-bold text-white hover:bg-rose-800"
                      >
                        {isBn ? 'হ্যাঁ, মুছুন' : 'Delete'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1 font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      >
                        {isBn ? 'বাতিল' : 'Cancel'}
                      </button>
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })}
        </section>
      )}

      {/* Local Backup Export & Import */}
      <NotebookBackupBar
        uiLanguage={uiLanguage}
        totalCount={allItems.length}
        notice={backupNotice}
        onDismissNotice={() => setBackupNotice(null)}
        onExport={handleExportBackup}
        onImportFile={handleImportBackupFile}
      />
    </div>
  );
}
