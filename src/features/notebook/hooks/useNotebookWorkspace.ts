import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useBlocker } from 'react-router-dom';
import { DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import { useLiveQuery } from '@/src/hooks/index.ts';
import type {
  NotebookDraftInput,
  NotebookEntryType,
  NotebookExpressionCategory,
  NotebookFilterState,
  NotebookImportSummary,
  NotebookNormalizedItem,
  NotebookNoteCategory,
  NotebookSortOrder,
  NotebookUiLanguage,
} from '@/src/types/index.ts';
import {
  computeNotebookMetrics,
  deleteNotebookEntry,
  DuplicateNotebookItemError,
  exportNotebookBackup,
  filterAndSortNotebookItems,
  getAllNotebookItems,
  importNotebookBackup,
  saveNotebookEntry,
  toggleNotebookPin,
} from '../services/notebook.service.ts';

export const NOTEBOOK_UI_LANG_KEY = 'orvy:notebookUiLanguage';

export type NotebookSaveStatus =
  | 'idle'
  | 'unsaved'
  | 'saving'
  | 'saved'
  | 'error'
  | 'duplicate';

function readInitialLanguage(): NotebookUiLanguage {
  if (typeof window === 'undefined') return 'bn';
  try {
    const saved = window.localStorage.getItem(NOTEBOOK_UI_LANG_KEY);
    return saved === 'en' || saved === 'bn' ? saved : 'bn';
  } catch {
    return 'bn';
  }
}

export function createEmptyDraft(
  entryType: NotebookEntryType = 'study_note',
  linkedLessonDay?: number
): NotebookDraftInput {
  return {
    entryType,
    title: '',
    content: '',
    category:
      entryType === 'vocabulary_note'
        ? 'vocabulary'
        : entryType === 'useful_expression'
          ? 'expression'
          : linkedLessonDay
            ? 'daily_course'
            : 'general',
    isPinned: false,
    tags: [],
    englishWord: '',
    banglaMeaning: '',
    banglaPronunciation: '',
    partOfSpeech: '',
    exampleSentence: '',
    exampleBangla: '',
    memoryHint: '',
    expressionCategory:
      entryType === 'useful_expression' ? 'daily_conversation' : undefined,
    usageContext: '',
    linkedLessonDay,
    linkedLessonTitle: undefined,
  };
}

function itemToDraft(item: NotebookNormalizedItem): NotebookDraftInput {
  return {
    id: item.id,
    entryType: item.entryType,
    title: item.title,
    content: item.content,
    category: item.category,
    isPinned: item.isPinned,
    tags: [...item.tags],
    englishWord: item.englishWord ?? '',
    banglaMeaning: item.banglaMeaning ?? '',
    banglaPronunciation: item.banglaPronunciation ?? '',
    partOfSpeech: item.partOfSpeech ?? '',
    exampleSentence: item.exampleSentence ?? '',
    exampleBangla: item.exampleBangla ?? '',
    memoryHint: item.memoryHint ?? '',
    expressionCategory: item.expressionCategory ?? 'daily_conversation',
    usageContext: item.usageContext ?? '',
    linkedLessonDay: item.linkedLessonDay,
    linkedLessonTitle: item.linkedLessonTitle,
  };
}

function draftHasPrimaryInput(draft: NotebookDraftInput): boolean {
  if (draft.entryType === 'vocabulary_note') {
    return Boolean(draft.englishWord?.trim() && draft.banglaMeaning?.trim());
  }
  return Boolean(draft.title.trim());
}

export function useNotebookWorkspace() {
  const [uiLanguage, setUiLanguageState] = useState<NotebookUiLanguage>(
    readInitialLanguage
  );
  const [filter, setFilter] = useState<NotebookFilterState>({
    searchQuery: '',
    entryType: 'all',
    category: 'all',
    expressionCategory: 'all',
    pinnedOnly: false,
    lessonDay: 'all',
    sortBy: 'updated_desc',
  });

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [draft, setDraft] = useState<NotebookDraftInput>(() =>
    createEmptyDraft('study_note')
  );
  const [tagInput, setTagInput] = useState('');
  const [isDirty, setIsDirty] = useState(false);
  const [saveStatus, setSaveStatus] = useState<NotebookSaveStatus>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [duplicateEntryId, setDuplicateEntryId] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [backupNotice, setBackupNotice] = useState<{
    kind: 'success' | 'error';
    textEn: string;
    textBn: string;
  } | null>(null);

  const itemsQuery = useLiveQuery(
    () => getAllNotebookItems(DEFAULT_LOCAL_USER_ID),
    []
  );
  const allItems = useMemo(() => itemsQuery.data ?? [], [itemsQuery.data]);

  const metrics = useMemo(() => computeNotebookMetrics(allItems), [allItems]);
  const filteredItems = useMemo(
    () => filterAndSortNotebookItems(allItems, filter),
    [allItems, filter]
  );
  const pinnedItems = useMemo(
    () => allItems.filter((i) => i.isPinned).sort((a, b) => b.updatedAt - a.updatedAt),
    [allItems]
  );

  const setUiLanguage = useCallback((lang: NotebookUiLanguage) => {
    setUiLanguageState(lang);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(NOTEBOOK_UI_LANG_KEY, lang);
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  const performSave = useCallback(
    async (draftSnapshot: NotebookDraftInput): Promise<NotebookNormalizedItem | null> => {
      if (!draftHasPrimaryInput(draftSnapshot)) {
        return null;
      }
      setSaveStatus('saving');
      setSaveError(null);
      setDuplicateEntryId(null);

      try {
        const saved = await saveNotebookEntry(draftSnapshot, DEFAULT_LOCAL_USER_ID);
        setDraft((prev) =>
          prev.id === draftSnapshot.id || !prev.id ? { ...prev, id: saved.id } : prev
        );
        setIsDirty(false);
        setSaveStatus('saved');
        setLastSavedAt(saved.updatedAt);
        return saved;
      } catch (err) {
        if (err instanceof DuplicateNotebookItemError) {
          setSaveStatus('duplicate');
          setSaveError(uiLanguage === 'bn' ? err.messageBn : err.message);
          setDuplicateEntryId(err.existingEntryId);
          return null;
        }
        setSaveStatus('error');
        setSaveError(
          err instanceof Error
            ? err.message
            : uiLanguage === 'bn'
              ? 'নোট সংরক্ষণ করা যায়নি।'
              : 'Could not save note to local database.'
        );
        return null;
      }
    },
    [uiLanguage]
  );

  // Debounced auto-save for comfortable, reliable editing
  const autoSaveTimerRef = useRef<number | null>(null);
  useEffect(() => {
    if (!isEditorOpen || !isDirty) return;
    if (!draftHasPrimaryInput(draft)) return;

    if (autoSaveTimerRef.current) {
      window.clearTimeout(autoSaveTimerRef.current);
    }
    autoSaveTimerRef.current = window.setTimeout(() => {
      void performSave(draft);
    }, 750);

    return () => {
      if (autoSaveTimerRef.current) {
        window.clearTimeout(autoSaveTimerRef.current);
        autoSaveTimerRef.current = null;
      }
    };
  }, [draft, isDirty, isEditorOpen, performSave]);

  // Browser tab unload protection while unsaved changes exist
  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isDirty]);

  // In-app React Router navigation guard when leaving with unsaved changes
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isEditorOpen && isDirty && currentLocation.pathname !== nextLocation.pathname
  );

  const openNewDraft = useCallback(
    async (entryType: NotebookEntryType = 'study_note', lessonDay?: number) => {
      if (isEditorOpen && isDirty && draftHasPrimaryInput(draft)) {
        await performSave(draft);
      }
      setDraft(createEmptyDraft(entryType, lessonDay));
      setTagInput('');
      setIsDirty(false);
      setSaveStatus('idle');
      setSaveError(null);
      setDuplicateEntryId(null);
      setIsEditorOpen(true);
    },
    [draft, isDirty, isEditorOpen, performSave]
  );

  const openExistingItem = useCallback(
    async (item: NotebookNormalizedItem) => {
      if (isEditorOpen && isDirty && draft.id !== item.id && draftHasPrimaryInput(draft)) {
        await performSave(draft);
      }
      setDraft(itemToDraft(item));
      setTagInput('');
      setIsDirty(false);
      setSaveStatus('idle');
      setSaveError(null);
      setDuplicateEntryId(null);
      setIsEditorOpen(true);
    },
    [draft, isDirty, isEditorOpen, performSave]
  );

  const openEntryById = useCallback(
    async (id: string) => {
      const target = allItems.find((i) => i.id === id);
      if (target) {
        await openExistingItem(target);
      }
    },
    [allItems, openExistingItem]
  );

  const closeEditor = useCallback(async () => {
    if (isDirty && draftHasPrimaryInput(draft)) {
      await performSave(draft);
    }
    setIsEditorOpen(false);
    setIsDirty(false);
    setSaveStatus('idle');
    setSaveError(null);
    setDuplicateEntryId(null);
  }, [draft, isDirty, performSave]);

  const updateDraft = useCallback(
    (patch: Partial<NotebookDraftInput>) => {
      setDraft((prev) => ({ ...prev, ...patch }));
      setIsDirty(true);
      setSaveStatus('unsaved');
      setSaveError(null);
      setDuplicateEntryId(null);
    },
    []
  );

  const addTag = useCallback(
    (rawTag: string) => {
      const cleaned = rawTag.trim();
      if (!cleaned) return;
      setDraft((prev) => {
        if (prev.tags.includes(cleaned)) return prev;
        return { ...prev, tags: [...prev.tags, cleaned] };
      });
      setTagInput('');
      setIsDirty(true);
      setSaveStatus('unsaved');
    },
    []
  );

  const removeTag = useCallback((tagToRemove: string) => {
    setDraft((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tagToRemove),
    }));
    setIsDirty(true);
    setSaveStatus('unsaved');
  }, []);

  const handleManualSave = useCallback(async () => {
    if (autoSaveTimerRef.current) {
      window.clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
    await performSave(draft);
  }, [draft, performSave]);

  const handleTogglePin = useCallback(async (id: string) => {
    try {
      const nextPin = await toggleNotebookPin(id);
      setDraft((prev) => (prev.id === id ? { ...prev, isPinned: nextPin } : prev));
    } catch {
      // Ignore missing entry
    }
  }, []);

  const handleDeleteEntry = useCallback(
    async (id: string) => {
      await deleteNotebookEntry(id);
      setConfirmDeleteId(null);
      if (draft.id === id) {
        setIsEditorOpen(false);
        setIsDirty(false);
        setSaveStatus('idle');
      }
    },
    [draft.id]
  );

  const handleExportBackup = useCallback(async () => {
    try {
      const pkg = await exportNotebookBackup(DEFAULT_LOCAL_USER_ID);
      const blob = new Blob([JSON.stringify(pkg, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const dateStr = new Date().toISOString().slice(0, 10);
      link.download = `orvy-notebook-backup-${dateStr}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setBackupNotice({
        kind: 'success',
        textEn: `Exported ${pkg.entriesCount} notebook item(s) cleanly.`,
        textBn: `নোটবুকের ${pkg.entriesCount}টি তথ্য সফলভাবে ব্যাকআপ ফাইল হিসেবে ডাউনলোড হয়েছে।`,
      });
    } catch (err) {
      setBackupNotice({
        kind: 'error',
        textEn: err instanceof Error ? err.message : 'Failed to export backup.',
        textBn: 'ব্যাকআপ ফাইল তৈরি করা যায়নি।',
      });
    }
  }, []);

  const handleImportBackupFile = useCallback(async (file: File) => {
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const summary: NotebookImportSummary = await importNotebookBackup(
        parsed,
        DEFAULT_LOCAL_USER_ID
      );
      setBackupNotice({
        kind: 'success',
        textEn: `Import complete: ${summary.importedCount} added, ${summary.updatedCount} updated, ${summary.skippedDuplicateCount} duplicate(s) skipped.`,
        textBn: `ইমপোর্ট সম্পন্ন: ${summary.importedCount}টি নতুন যুক্ত, ${summary.updatedCount}টি আপডেট, ${summary.skippedDuplicateCount}টি ডুপ্লিকেট বাদ দেওয়া হয়েছে।`,
      });
    } catch (err) {
      setBackupNotice({
        kind: 'error',
        textEn:
          err instanceof Error
            ? err.message
            : 'Invalid JSON file. Existing data was left untouched.',
        textBn: 'ব্যাকআপ ফাইলটি সঠিক নয়। আপনার আগের কোনো তথ্য পরিবর্তন হয়নি।',
      });
    }
  }, []);

  const setSearchQuery = useCallback((searchQuery: string) => {
    setFilter((prev) => ({ ...prev, searchQuery }));
  }, []);

  const setEntryTypeFilter = useCallback((entryType: 'all' | NotebookEntryType) => {
    setFilter((prev) => ({
      ...prev,
      entryType,
      expressionCategory: entryType === 'useful_expression' ? prev.expressionCategory : 'all',
    }));
  }, []);

  const setCategoryFilter = useCallback(
    (category: 'all' | NotebookNoteCategory) => {
      setFilter((prev) => ({ ...prev, category }));
    },
    []
  );

  const setExpressionCategoryFilter = useCallback(
    (expressionCategory: 'all' | NotebookExpressionCategory) => {
      setFilter((prev) => ({ ...prev, expressionCategory }));
    },
    []
  );

  const setPinnedOnly = useCallback((pinnedOnly: boolean) => {
    setFilter((prev) => ({ ...prev, pinnedOnly }));
  }, []);

  const setLessonDayFilter = useCallback((lessonDay: number | 'all') => {
    setFilter((prev) => ({ ...prev, lessonDay }));
  }, []);

  const setSortBy = useCallback((sortBy: NotebookSortOrder) => {
    setFilter((prev) => ({ ...prev, sortBy }));
  }, []);

  const clearAllFilters = useCallback(() => {
    setFilter({
      searchQuery: '',
      entryType: 'all',
      category: 'all',
      expressionCategory: 'all',
      pinnedOnly: false,
      lessonDay: 'all',
      sortBy: 'updated_desc',
    });
  }, []);

  return {
    uiLanguage,
    setUiLanguage,
    allItems,
    filteredItems,
    pinnedItems,
    metrics,
    isLoading: itemsQuery.isLoading,
    queryError: itemsQuery.error,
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
    isDirty,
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
  };
}
