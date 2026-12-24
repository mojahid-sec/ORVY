import type Dexie from 'dexie';
import { extractEnglishSearchTokens } from '@/src/utils/text.ts';

export interface DatabaseMigrationInfo {
  version: number;
  description: string;
}

export const MIGRATION_HISTORY: readonly DatabaseMigrationInfo[] = [
  {
    version: 1,
    description:
      'Initial normalized schema for vocabulary content, categories, and personal learning state.',
  },
  {
    version: 2,
    description:
      'Add dailyActivities and moduleAccess tables for Dashboard daily plan tracking and recent module history.',
  },
  {
    version: 3,
    description:
      'Add Bangla search indexes, partsOfSpeech/difficulty/verification indexes, category groupName, and recentWords history table.',
  },
  {
    version: 4,
    description:
      'Add multi-CEFR *cefrLevels index on words and per-meaning cefrLevel index to support Oxford 3000 multi-level words.',
  },
  {
    version: 5,
    description:
      'Add readingPassages, readingProgress, and readingWritingEntries tables for the English Reading Practice module.',
  },
  {
    version: 6,
    description:
      'Add listeningExercises and listeningProgress tables for the English Listening Practice module.',
  },
  {
    version: 7,
    description:
      'Add sentenceExercises table for indexed Sentence Building queries, pagination, and expandable imports.',
  },
  {
    version: 8,
    description:
      'Add *searchTokens on words and [userId+itemType] / [userId+linkedWordId] compound indexes for fast vocabulary pagination and user state queries.',
  },
  {
    version: 9,
    description:
      'Add dailyCourseProgress table for Daily English Course day-by-day unlocks, partial exercise state, and completion tracking.',
  },
  {
    version: 10,
    description:
      'Add legacyDailyCourseProgress archive table and safely map previous 32-day course progress into the expanded 90-day curriculum.',
  },
];

export const LEGACY_32_TO_90_DAY_MAP: Readonly<Record<number, number>> = {
  1: 1,
  2: 4,
  3: 3,
  4: 6,
  5: 7,
  6: 14,
  7: 9,
  8: 16,
  9: 18,
  10: 20,
  11: 21,
  12: 24,
  13: 25,
  14: 23,
  15: 13,
  16: 28,
  17: 62,
  18: 30,
  19: 31,
  20: 33,
  21: 35,
  22: 37,
  23: 39,
  24: 45,
  25: 64,
  26: 67,
  27: 70,
  28: 88,
  29: 46,
  30: 48,
  31: 53,
  32: 84,
};

export const SCHEMA_STORES_V1: Record<string, string> = {
  words:
    'id, &normalizedHeadword, headword, cefrLevel, frequencyRank, *categoryIds, *tags, sourceDatasetId, updatedAt',
  meanings: 'id, wordId, partOfSpeech, [wordId+order], updatedAt',
  examples: 'id, wordId, meaningId, [wordId+order], createdAt',
  wordForms: 'id, wordId, normalizedForm, formType, [wordId+formType]',
  categories: 'id, &slug, domain, parentId, order',
  favorites: 'id, &[userId+itemType+itemId], userId, itemType, itemId, createdAt, syncStatus',
  userProgress:
    'id, &[userId+itemType+itemId], userId, itemType, itemId, masteryLevel, nextReviewAt, syncStatus, updatedAt',
  mistakes:
    'id, userId, module, itemType, itemId, [userId+itemType+itemId], resolved, lastOccurredAt, syncStatus',
  notebook: 'id, userId, linkedWordId, linkedModule, isPinned, *tags, updatedAt, syncStatus',
  revision:
    'id, &[userId+itemType+itemId], userId, itemType, itemId, status, dueAt, [userId+status+dueAt], syncStatus',
  practiceHistory: 'id, userId, module, sessionStartedAt, sessionEndedAt, syncStatus',
  settings: 'id, &userId, updatedAt',
};

export const SCHEMA_STORES_V2: Record<string, string> = {
  ...SCHEMA_STORES_V1,
  dailyActivities:
    'id, &[userId+dateKey+activityId], userId, [userId+dateKey], dateKey, completed, updatedAt, syncStatus',
  moduleAccess:
    'id, &[userId+moduleId], userId, [userId+lastAccessedAt], moduleId, lastAccessedAt, syncStatus',
};

export const SCHEMA_STORES_V3: Record<string, string> = {
  ...SCHEMA_STORES_V2,
  words:
    'id, &normalizedHeadword, headword, primaryBanglaMeaning, *banglaTokens, *partsOfSpeech, difficulty, cefrLevel, verificationStatus, frequencyRank, *categoryIds, *tags, sourceDatasetId, updatedAt',
  meanings: 'id, wordId, partOfSpeech, verificationStatus, [wordId+order], updatedAt',
  categories: 'id, &slug, domain, groupName, parentId, order',
  recentWords: 'id, &[userId+wordId], userId, [userId+viewedAt], wordId, viewedAt, syncStatus',
};

export const SCHEMA_STORES_V4: Record<string, string> = {
  ...SCHEMA_STORES_V3,
  words:
    'id, &normalizedHeadword, headword, primaryBanglaMeaning, *banglaTokens, *partsOfSpeech, difficulty, cefrLevel, *cefrLevels, verificationStatus, frequencyRank, *categoryIds, *tags, sourceDatasetId, updatedAt',
  meanings: 'id, wordId, partOfSpeech, cefrLevel, verificationStatus, [wordId+order], updatedAt',
};

export const SCHEMA_STORES_V5: Record<string, string> = {
  ...SCHEMA_STORES_V4,
  readingPassages:
    'id, categorySlug, difficulty, [categorySlug+difficulty], titleNormalized, *tags, sourceDatasetId, updatedAt',
  readingProgress:
    'id, &[userId+passageId], userId, passageId, status, isBookmarked, [userId+status], [userId+isBookmarked], updatedAt, syncStatus',
  readingWritingEntries:
    'id, &[userId+passageId], userId, passageId, updatedAt, syncStatus',
};

export const SCHEMA_STORES_V6: Record<string, string> = {
  ...SCHEMA_STORES_V5,
  listeningExercises:
    'id, categorySlug, difficulty, primaryMode, [categorySlug+difficulty], titleNormalized, *tags, sourceDatasetId, updatedAt',
  listeningProgress:
    'id, &[userId+exerciseId], userId, exerciseId, status, isDifficult, repeatCount, [userId+status], [userId+isDifficult], updatedAt, syncStatus',
};

export const SCHEMA_STORES_V7: Record<string, string> = {
  ...SCHEMA_STORES_V6,
  sentenceExercises:
    'id, categoryId, difficulty, grammarTopic, [categoryId+difficulty], verificationStatus, sourceDatasetId, *modes, *searchTokens, updatedAt',
};

export const SCHEMA_STORES_V8: Record<string, string> = {
  ...SCHEMA_STORES_V7,
  words:
    'id, &normalizedHeadword, headword, primaryBanglaMeaning, *searchTokens, *banglaTokens, *partsOfSpeech, difficulty, cefrLevel, *cefrLevels, verificationStatus, frequencyRank, *categoryIds, *tags, sourceDatasetId, updatedAt',
  favorites:
    'id, &[userId+itemType+itemId], [userId+itemType], userId, itemType, itemId, createdAt, syncStatus',
  userProgress:
    'id, &[userId+itemType+itemId], [userId+itemType], userId, itemType, itemId, masteryLevel, nextReviewAt, syncStatus, updatedAt',
  revision:
    'id, &[userId+itemType+itemId], [userId+itemType], userId, itemType, itemId, status, dueAt, [userId+status+dueAt], syncStatus',
  notebook:
    'id, userId, [userId+linkedWordId], linkedWordId, linkedModule, isPinned, *tags, updatedAt, syncStatus',
};

export const SCHEMA_STORES_V9: Record<string, string> = {
  ...SCHEMA_STORES_V8,
  dailyCourseProgress: 'id, &[userId+dayNumber], userId, dayNumber, status, updatedAt, syncStatus',
};

export const SCHEMA_STORES_V10: Record<string, string> = {
  ...SCHEMA_STORES_V9,
  legacyDailyCourseProgress: 'id, &[userId+legacyDayNumber], userId, legacyDayNumber, status, archivedAt',
};

export function registerDatabaseMigrations(db: Dexie): void {
  db.version(1).stores(SCHEMA_STORES_V1);
  db.version(2).stores(SCHEMA_STORES_V2);
  db.version(3).stores(SCHEMA_STORES_V3);
  db.version(4)
    .stores(SCHEMA_STORES_V4)
    .upgrade(async (tx) => {
      await tx
        .table('words')
        .toCollection()
        .modify((word: { cefrLevel?: string; cefrLevels?: string[] }) => {
          if (!Array.isArray(word.cefrLevels) || word.cefrLevels.length === 0) {
            word.cefrLevels = word.cefrLevel ? [word.cefrLevel] : [];
          }
        });
    });
  db.version(5).stores(SCHEMA_STORES_V5);
  db.version(6).stores(SCHEMA_STORES_V6);
  db.version(7).stores(SCHEMA_STORES_V7);
  db.version(8)
    .stores(SCHEMA_STORES_V8)
    .upgrade(async (tx) => {
      await tx
        .table('words')
        .toCollection()
        .modify((word: { headword?: string; tags?: string[]; searchTokens?: string[] }) => {
          if (!Array.isArray(word.searchTokens) || word.searchTokens.length === 0) {
            word.searchTokens = extractEnglishSearchTokens(
              word.headword ?? '',
              Array.isArray(word.tags) ? word.tags : []
            );
          }
        });
    });
  db.version(9).stores(SCHEMA_STORES_V9);
  db.version(10)
    .stores(SCHEMA_STORES_V10)
    .upgrade(async (tx) => {
      const existingProgress = (await tx
        .table('dailyCourseProgress')
        .toArray()) as Array<{
        id: string;
        userId: string;
        dayNumber: number;
        status: 'locked' | 'unlocked' | 'in_progress' | 'completed';
        exerciseStates: Record<string, unknown>;
        challengeState?: unknown;
        startedAt?: number;
        completedAt?: number;
        updatedAt: number;
        syncStatus: 'local' | 'pending' | 'synced';
      }>;

      if (existingProgress.length === 0) {
        return;
      }

      const now = Date.now();
      const legacyArchiveRows = existingProgress.map((row) => ({
        id: `legacy32_${row.userId}_day_${row.dayNumber}`,
        userId: row.userId,
        legacyDayNumber: row.dayNumber,
        mappedToNewDay: LEGACY_32_TO_90_DAY_MAP[row.dayNumber] ?? null,
        status: row.status,
        exerciseStates: row.exerciseStates ?? {},
        challengeState: row.challengeState,
        startedAt: row.startedAt,
        completedAt: row.completedAt,
        archivedAt: now,
      }));

      await tx.table('legacyDailyCourseProgress').bulkPut(legacyArchiveRows);

      // Rebuild dailyCourseProgress with mapped records only for days the user actually touched
      const remappedRows: typeof existingProgress = [];
      const usersSeen = new Set<string>();

      for (const row of existingProgress) {
        usersSeen.add(row.userId);
        const hasActivity =
          row.status === 'completed' ||
          row.status === 'in_progress' ||
          Object.keys(row.exerciseStates ?? {}).length > 0 ||
          Boolean(row.challengeState);

        if (!hasActivity) {
          continue;
        }

        const mappedDay = LEGACY_32_TO_90_DAY_MAP[row.dayNumber];
        if (!mappedDay) {
          continue;
        }

        remappedRows.push({
          id: `daily_course_${row.userId}_day_${mappedDay}`,
          userId: row.userId,
          dayNumber: mappedDay,
          status: row.status,
          exerciseStates: row.exerciseStates ?? {},
          challengeState: row.challengeState,
          startedAt: row.startedAt,
          completedAt: row.completedAt,
          migratedFromLegacyDay: row.dayNumber,
          updatedAt: now,
          syncStatus: 'local',
        } as (typeof existingProgress)[number]);
      }

      await tx.table('dailyCourseProgress').clear();
      if (remappedRows.length > 0) {
        await tx.table('dailyCourseProgress').bulkPut(remappedRows);
      }

      // Ensure Day 1 and any day immediately following a mapped completed day are unlocked
      const afterClear = await tx.table('dailyCourseProgress').toArray();
      const byUserAndDay = new Set(
        afterClear.map((r: { userId: string; dayNumber: number }) => `${r.userId}:${r.dayNumber}`)
      );

      const extraUnlocks: typeof existingProgress = [];
      for (const userId of usersSeen) {
        if (!byUserAndDay.has(`${userId}:1`)) {
          extraUnlocks.push({
            id: `daily_course_${userId}_day_1`,
            userId,
            dayNumber: 1,
            status: 'unlocked',
            exerciseStates: {},
            updatedAt: now,
            syncStatus: 'local',
          });
          byUserAndDay.add(`${userId}:1`);
        }
        for (const row of remappedRows) {
          if (row.userId === userId && row.status === 'completed' && row.dayNumber < 90) {
            const nextDay = row.dayNumber + 1;
            if (!byUserAndDay.has(`${userId}:${nextDay}`)) {
              extraUnlocks.push({
                id: `daily_course_${userId}_day_${nextDay}`,
                userId,
                dayNumber: nextDay,
                status: 'unlocked',
                exerciseStates: {},
                updatedAt: now,
                syncStatus: 'local',
              });
              byUserAndDay.add(`${userId}:${nextDay}`);
            }
          }
        }
      }

      if (extraUnlocks.length > 0) {
        await tx.table('dailyCourseProgress').bulkPut(extraUnlocks);
      }
    });
}
