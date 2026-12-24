import { DAILY_COURSE_METADATA } from '@/src/data/daily-course/index.ts';
import { db, DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import type {
  DailyCourseLessonMeta,
  NotebookBackupPackage,
  NotebookDraftInput,
  NotebookEntry,
  NotebookEntryType,
  NotebookExpressionCategory,
  NotebookFilterState,
  NotebookImportSummary,
  NotebookNormalizedItem,
  NotebookNoteCategory,
  NotebookOverviewMetrics,
} from '@/src/types/index.ts';
import { generateId } from '@/src/utils/index.ts';

export const EXPRESSION_CATEGORIES: ReadonlyArray<{
  id: NotebookExpressionCategory;
  en: string;
  bn: string;
}> = [
  { id: 'daily_conversation', en: 'Daily Conversation', bn: 'দৈনন্দিন কথোপকথন' },
  { id: 'college_education', en: 'College & Education', bn: 'কলেজ ও পড়াশোনা' },
  { id: 'social_communication', en: 'Social Communication', bn: 'সামাজিক যোগাযোগ' },
  { id: 'job_interviews', en: 'Job Interviews', bn: 'চাকরির ইন্টারভিউ' },
  { id: 'professional_communication', en: 'Professional Communication', bn: 'পেশাদার যোগাযোগ' },
  { id: 'programming_technology', en: 'Programming & Technology', bn: 'প্রোগ্রামিং ও প্রযুক্তি' },
  { id: 'networking_cybersecurity', en: 'Networking & Cybersecurity', bn: 'নেটওয়ার্কিং ও সাইবার সিকিউরিটি' },
];

export const NOTE_CATEGORIES: ReadonlyArray<{
  id: NotebookNoteCategory;
  en: string;
  bn: string;
}> = [
  { id: 'general', en: 'General Study', bn: 'সাধারণ পড়াশোনা' },
  { id: 'daily_course', en: 'Daily Course', bn: 'দৈনিক কোর্স' },
  { id: 'vocabulary', en: 'Vocabulary', bn: 'শব্দভাণ্ডার' },
  { id: 'expression', en: 'Useful Expression', bn: 'ব্যবহারিক অভিব্যক্তি' },
  { id: 'grammar', en: 'Grammar Rule', bn: 'ব্যাকরণ নিয়ম' },
  { id: 'speaking', en: 'Speaking Practice', bn: 'স্পিকিং অনুশীলন' },
  { id: 'listening_reading', en: 'Reading & Listening', bn: 'পড়া ও শোনা' },
  { id: 'technical', en: 'Technical English', bn: 'টেকনিক্যাল ইংরেজি' },
];

export const DAILY_LESSON_OPTIONS: readonly DailyCourseLessonMeta[] = DAILY_COURSE_METADATA;

export class DuplicateNotebookItemError extends Error {
  existingEntryId: string;
  messageBn: string;

  constructor(existingEntryId: string, messageEn: string, messageBn: string) {
    super(messageEn);
    this.name = 'DuplicateNotebookItemError';
    this.existingEntryId = existingEntryId;
    this.messageBn = messageBn;
  }
}

function normalizeLookup(raw?: string): string {
  return (raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function sanitizeCategory(raw?: string, entryType?: NotebookEntryType, tags?: string[]): NotebookNoteCategory {
  if (
    raw === 'general' ||
    raw === 'grammar' ||
    raw === 'speaking' ||
    raw === 'listening_reading' ||
    raw === 'daily_course' ||
    raw === 'vocabulary' ||
    raw === 'expression' ||
    raw === 'technical'
  ) {
    return raw;
  }
  if (entryType === 'vocabulary_note') return 'vocabulary';
  if (entryType === 'useful_expression') return 'expression';
  if (tags?.includes('technical') || raw === 'technology_cs') return 'technical';
  return 'general';
}

export function normalizeNotebookRecord(row: NotebookEntry): NotebookNormalizedItem {
  let inferredType: NotebookEntryType = row.entryType ?? 'study_note';
  if (!row.entryType) {
    if (row.englishWord && row.banglaMeaning) {
      inferredType = 'vocabulary_note';
    } else if (row.expressionCategory || row.usageContext) {
      inferredType = 'useful_expression';
    } else if (row.linkedModule === 'sentence-building') {
      inferredType = 'useful_expression';
    }
  }

  const tags = Array.isArray(row.tags) ? row.tags.filter((t) => typeof t === 'string') : [];
  const lessonMeta =
    typeof row.linkedLessonDay === 'number'
      ? DAILY_COURSE_METADATA.find((d) => d.dayNumber === row.linkedLessonDay)
      : undefined;

  const title =
    row.title?.trim() ||
    row.englishWord?.trim() ||
    row.englishSentence?.trim() ||
    'Untitled Note';

  const content =
    row.content ??
    row.personalNote ??
    row.banglaMeaning ??
    row.banglaSentence ??
    '';

  return {
    id: row.id,
    userId: row.userId,
    entryType: inferredType,
    title,
    content,
    category: sanitizeCategory(row.category, inferredType, tags),
    tags,
    isPinned: Boolean(row.isPinned),
    englishWord: row.englishWord ?? (inferredType === 'vocabulary_note' ? row.title : undefined),
    banglaMeaning: row.banglaMeaning ?? row.banglaSentence,
    banglaPronunciation: row.banglaPronunciation,
    partOfSpeech: row.partOfSpeech,
    exampleSentence: row.exampleSentence ?? row.englishSentence,
    exampleBangla: row.exampleBangla ?? row.banglaSentence,
    memoryHint: row.memoryHint ?? row.personalNote,
    expressionCategory: row.expressionCategory as NotebookExpressionCategory | undefined,
    usageContext: row.usageContext,
    linkedLessonDay: row.linkedLessonDay,
    linkedLessonTitle: row.linkedLessonTitle ?? lessonMeta?.titleEn,
    linkedModule: row.linkedModule,
    createdAt: row.createdAt || Date.now(),
    updatedAt: row.updatedAt || row.createdAt || Date.now(),
    syncStatus: row.syncStatus ?? 'local',
  };
}

export async function getAllNotebookItems(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<NotebookNormalizedItem[]> {
  const rows = await db.notebook.where('userId').equals(userId).toArray();
  return rows.map(normalizeNotebookRecord);
}

export function filterAndSortNotebookItems(
  items: readonly NotebookNormalizedItem[],
  filter: NotebookFilterState
): NotebookNormalizedItem[] {
  const query = normalizeLookup(filter.searchQuery);

  const filtered = items.filter((item) => {
    if (filter.entryType !== 'all' && item.entryType !== filter.entryType) {
      return false;
    }
    if (filter.category !== 'all' && item.category !== filter.category) {
      return false;
    }
    if (
      filter.expressionCategory !== 'all' &&
      item.expressionCategory !== filter.expressionCategory
    ) {
      return false;
    }
    if (filter.pinnedOnly && !item.isPinned) {
      return false;
    }
    if (filter.lessonDay !== 'all' && item.linkedLessonDay !== filter.lessonDay) {
      return false;
    }

    if (!query) return true;

    const haystack = [
      item.title,
      item.content,
      item.englishWord ?? '',
      item.banglaMeaning ?? '',
      item.banglaPronunciation ?? '',
      item.partOfSpeech ?? '',
      item.exampleSentence ?? '',
      item.exampleBangla ?? '',
      item.memoryHint ?? '',
      item.usageContext ?? '',
      item.linkedLessonTitle ?? '',
      item.linkedLessonDay ? `day ${item.linkedLessonDay}` : '',
      item.linkedLessonDay ? `দিন ${item.linkedLessonDay}` : '',
      ...item.tags,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(query);
  });

  return [...filtered].sort((a, b) => {
    if (filter.sortBy === 'newest_desc') {
      return b.createdAt - a.createdAt;
    }
    if (filter.sortBy === 'oldest_asc') {
      return a.createdAt - b.createdAt;
    }
    return b.updatedAt - a.updatedAt;
  });
}

export function computeNotebookMetrics(
  items: readonly NotebookNormalizedItem[]
): NotebookOverviewMetrics {
  return {
    totalCount: items.length,
    studyNotesCount: items.filter((i) => i.entryType === 'study_note').length,
    vocabularyNotesCount: items.filter((i) => i.entryType === 'vocabulary_note').length,
    usefulExpressionsCount: items.filter((i) => i.entryType === 'useful_expression').length,
    pinnedCount: items.filter((i) => i.isPinned).length,
    lessonLinkedCount: items.filter((i) => typeof i.linkedLessonDay === 'number').length,
  };
}

export async function saveNotebookEntry(
  draft: NotebookDraftInput,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<NotebookNormalizedItem> {
  const now = Date.now();
  const existing = draft.id ? await db.notebook.get(draft.id) : undefined;

  const trimmedWord = draft.englishWord?.trim() ?? '';
  const trimmedTitle =
    draft.entryType === 'vocabulary_note'
      ? trimmedWord || draft.title.trim()
      : draft.title.trim();

  if (!trimmedTitle) {
    throw new Error('Title or English word/expression is required.');
  }

  // Prevent duplicate vocabulary entries & duplicate expressions
  const userRows = await db.notebook.where('userId').equals(userId).toArray();
  if (draft.entryType === 'vocabulary_note' && trimmedWord) {
    const normWord = normalizeLookup(trimmedWord);
    const duplicate = userRows.find((r) => {
      if (r.id === existing?.id) return false;
      const normExisting = normalizeLookup(
        r.entryType === 'vocabulary_note' ? r.englishWord ?? r.title : ''
      );
      return normExisting === normWord;
    });
    if (duplicate) {
      throw new DuplicateNotebookItemError(
        duplicate.id,
        `Vocabulary note for "${trimmedWord}" already exists in your Notebook.`,
        `আপনার নোটবুকে "${trimmedWord}" শব্দটি ইতিমধ্যেই সংরক্ষিত আছে।`
      );
    }
  } else if (draft.entryType === 'useful_expression') {
    const normExpr = normalizeLookup(trimmedTitle);
    const duplicate = userRows.find((r) => {
      if (r.id === existing?.id) return false;
      const itemType = r.entryType ?? (r.expressionCategory ? 'useful_expression' : 'study_note');
      if (itemType !== 'useful_expression') return false;
      return normalizeLookup(r.title) === normExpr;
    });
    if (duplicate) {
      throw new DuplicateNotebookItemError(
        duplicate.id,
        `Expression "${trimmedTitle}" is already saved in your Notebook.`,
        `"${trimmedTitle}" অভিব্যক্তিটি ইতিমধ্যেই আপনার নোটবুকে আছে।`
      );
    }
  }

  const lessonMeta =
    typeof draft.linkedLessonDay === 'number'
      ? DAILY_COURSE_METADATA.find((d) => d.dayNumber === draft.linkedLessonDay)
      : undefined;

  const cleanTags = Array.from(
    new Set(
      draft.tags
        .map((t) => t.trim())
        .filter(Boolean)
    )
  );

  // Build readable fallback content for compatibility with existing DB fields
  const derivedContent =
    draft.entryType === 'vocabulary_note'
      ? [
          draft.banglaMeaning?.trim(),
          draft.exampleSentence?.trim(),
          draft.memoryHint?.trim(),
        ]
          .filter(Boolean)
          .join('\n') || draft.content.trim()
      : draft.content;

  const id = existing?.id ?? generateId('nb');
  const nextCategory = sanitizeCategory(draft.category, draft.entryType, cleanTags);

  const record: NotebookEntry = {
    id,
    userId,
    entryType: draft.entryType,
    title: trimmedTitle,
    content: derivedContent,
    banglaSentence:
      draft.exampleBangla?.trim() ||
      draft.banglaMeaning?.trim() ||
      existing?.banglaSentence,
    englishSentence:
      draft.exampleSentence?.trim() ||
      (draft.entryType === 'useful_expression' ? trimmedTitle : existing?.englishSentence),
    personalNote:
      draft.memoryHint?.trim() ||
      (draft.entryType === 'useful_expression' ? draft.content.trim() : existing?.personalNote),
    category: existing?.linkedModule === 'sentence-building' ? existing.category : nextCategory,
    englishWord:
      draft.entryType === 'vocabulary_note'
        ? trimmedWord || trimmedTitle
        : draft.englishWord?.trim() || undefined,
    banglaMeaning: draft.banglaMeaning?.trim() || undefined,
    banglaPronunciation: draft.banglaPronunciation?.trim() || undefined,
    partOfSpeech: draft.partOfSpeech?.trim() || undefined,
    exampleSentence: draft.exampleSentence?.trim() || undefined,
    exampleBangla: draft.exampleBangla?.trim() || undefined,
    memoryHint: draft.memoryHint?.trim() || undefined,
    expressionCategory:
      draft.entryType === 'useful_expression'
        ? draft.expressionCategory ?? 'daily_conversation'
        : undefined,
    usageContext: draft.usageContext?.trim() || undefined,
    linkedLessonDay: lessonMeta ? lessonMeta.dayNumber : undefined,
    linkedLessonTitle: lessonMeta ? lessonMeta.titleEn : undefined,
    linkedWordId: existing?.linkedWordId,
    linkedModule: existing?.linkedModule,
    tags: cleanTags,
    isPinned: draft.isPinned ?? existing?.isPinned ?? false,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    syncStatus: 'local',
  };

  await db.notebook.put(record);
  return normalizeNotebookRecord(record);
}

export async function toggleNotebookPin(id: string): Promise<boolean> {
  const existing = await db.notebook.get(id);
  if (!existing) {
    throw new Error('Note not found.');
  }
  const nextPinned = !existing.isPinned;
  await db.notebook.update(id, {
    isPinned: nextPinned,
    updatedAt: Date.now(),
    syncStatus: 'local',
  });
  return nextPinned;
}

export async function deleteNotebookEntry(id: string): Promise<void> {
  await db.notebook.delete(id);
}

export async function exportNotebookBackup(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<NotebookBackupPackage> {
  const entries = await db.notebook.where('userId').equals(userId).toArray();
  return {
    format: 'orvy-notebook-backup',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    userId,
    entriesCount: entries.length,
    entries: entries.map((e) => ({ ...e })),
  };
}

function sanitizeImportedRecord(
  raw: unknown,
  targetUserId: string
): NotebookEntry | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const rawTitle = typeof obj.title === 'string' ? obj.title.trim() : '';
  const rawEnglishWord =
    typeof obj.englishWord === 'string' ? obj.englishWord.trim() : undefined;
  const title = rawTitle || rawEnglishWord || '';
  if (!title) return null;

  const content = typeof obj.content === 'string' ? obj.content : '';
  const entryType =
    obj.entryType === 'study_note' ||
    obj.entryType === 'vocabulary_note' ||
    obj.entryType === 'useful_expression'
      ? obj.entryType
      : rawEnglishWord
        ? 'vocabulary_note'
        : typeof obj.expressionCategory === 'string'
          ? 'useful_expression'
          : 'study_note';

  const now = Date.now();
  const createdAt =
    typeof obj.createdAt === 'number' && Number.isFinite(obj.createdAt)
      ? obj.createdAt
      : now;
  const updatedAt =
    typeof obj.updatedAt === 'number' && Number.isFinite(obj.updatedAt)
      ? obj.updatedAt
      : createdAt;

  const lessonDay =
    typeof obj.linkedLessonDay === 'number' &&
    DAILY_COURSE_METADATA.some((d) => d.dayNumber === obj.linkedLessonDay)
      ? obj.linkedLessonDay
      : undefined;
  const lessonMeta = lessonDay
    ? DAILY_COURSE_METADATA.find((d) => d.dayNumber === lessonDay)
    : undefined;

  return {
    id:
      typeof obj.id === 'string' && obj.id.trim().length > 0
        ? obj.id.trim()
        : generateId('nb'),
    userId: targetUserId,
    entryType,
    title,
    content,
    banglaSentence:
      typeof obj.banglaSentence === 'string' ? obj.banglaSentence : undefined,
    englishSentence:
      typeof obj.englishSentence === 'string' ? obj.englishSentence : undefined,
    personalNote:
      typeof obj.personalNote === 'string' ? obj.personalNote : undefined,
    category: typeof obj.category === 'string' ? obj.category : undefined,
    englishWord: rawEnglishWord,
    banglaMeaning:
      typeof obj.banglaMeaning === 'string' ? obj.banglaMeaning : undefined,
    banglaPronunciation:
      typeof obj.banglaPronunciation === 'string'
        ? obj.banglaPronunciation
        : undefined,
    partOfSpeech:
      typeof obj.partOfSpeech === 'string' ? obj.partOfSpeech : undefined,
    exampleSentence:
      typeof obj.exampleSentence === 'string' ? obj.exampleSentence : undefined,
    exampleBangla:
      typeof obj.exampleBangla === 'string' ? obj.exampleBangla : undefined,
    memoryHint: typeof obj.memoryHint === 'string' ? obj.memoryHint : undefined,
    expressionCategory:
      typeof obj.expressionCategory === 'string'
        ? obj.expressionCategory
        : undefined,
    usageContext:
      typeof obj.usageContext === 'string' ? obj.usageContext : undefined,
    linkedLessonDay: lessonDay,
    linkedLessonTitle:
      typeof obj.linkedLessonTitle === 'string'
        ? obj.linkedLessonTitle
        : lessonMeta?.titleEn,
    linkedWordId:
      typeof obj.linkedWordId === 'string' ? obj.linkedWordId : undefined,
    linkedModule:
      typeof obj.linkedModule === 'string'
        ? (obj.linkedModule as NotebookEntry['linkedModule'])
        : undefined,
    tags: Array.isArray(obj.tags)
      ? obj.tags.filter((t): t is string => typeof t === 'string')
      : [],
    isPinned: Boolean(obj.isPinned),
    createdAt,
    updatedAt,
    syncStatus: 'local',
  };
}

export async function importNotebookBackup(
  payload: unknown,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<NotebookImportSummary> {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('Backup file must contain a valid ORVY Notebook JSON object.');
  }
  const pkg = payload as Record<string, unknown>;
  let rawList: unknown[] | null = null;

  if (
    pkg.format === 'orvy-notebook-backup' &&
    pkg.schemaVersion === 1 &&
    Array.isArray(pkg.entries)
  ) {
    rawList = pkg.entries;
  } else if (pkg.schemaVersion === 1 && Array.isArray(pkg.notebook)) {
    // Also safely accept full ORVY export JSON without touching other tables
    rawList = pkg.notebook;
  }

  if (!rawList) {
    throw new Error(
      'Invalid Notebook backup format. Expected an ORVY Notebook backup JSON file.'
    );
  }

  let importedCount = 0;
  let updatedCount = 0;
  let skippedDuplicateCount = 0;
  let invalidCount = 0;

  await db.transaction('rw', [db.notebook], async () => {
    const existingRows = await db.notebook.where('userId').equals(userId).toArray();
    const byId = new Map<string, NotebookEntry>(existingRows.map((r) => [r.id, r]));
    const existingVocabWords = new Map<string, string>();
    for (const r of existingRows) {
      if (r.entryType === 'vocabulary_note' || r.englishWord) {
        const key = normalizeLookup(r.englishWord ?? r.title);
        if (key) existingVocabWords.set(key, r.id);
      }
    }

    const toPut: NotebookEntry[] = [];

    for (const rawItem of rawList) {
      const sanitized = sanitizeImportedRecord(rawItem, userId);
      if (!sanitized) {
        invalidCount += 1;
        continue;
      }

      const sameId = byId.get(sanitized.id);
      if (sameId) {
        if (sanitized.updatedAt > sameId.updatedAt) {
          toPut.push(sanitized);
          byId.set(sanitized.id, sanitized);
          updatedCount += 1;
        } else {
          skippedDuplicateCount += 1;
        }
        continue;
      }

      // Skip duplicate vocabulary words across different IDs
      if (sanitized.entryType === 'vocabulary_note' && sanitized.englishWord) {
        const wordKey = normalizeLookup(sanitized.englishWord);
        if (wordKey && existingVocabWords.has(wordKey)) {
          skippedDuplicateCount += 1;
          continue;
        }
        if (wordKey) existingVocabWords.set(wordKey, sanitized.id);
      }

      toPut.push(sanitized);
      byId.set(sanitized.id, sanitized);
      importedCount += 1;
    }

    if (toPut.length > 0) {
      await db.notebook.bulkPut(toPut);
    }
  });

  return {
    importedCount,
    updatedCount,
    skippedDuplicateCount,
    invalidCount,
  };
}
