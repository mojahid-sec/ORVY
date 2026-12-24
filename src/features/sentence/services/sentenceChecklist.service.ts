import { db, DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import sentenceDatasetJson from '@/src/data/sentence/sentences.json';

export interface SentenceItem {
  readonly id: number;
  readonly english: string;
  readonly bangla: string;
  readonly completed: boolean;
}

export interface SentenceCategory {
  readonly id: number;
  readonly name: string;
  readonly nameBn?: string;
  readonly sentences: readonly SentenceItem[];
}

export interface SentenceDataset {
  readonly module: string;
  readonly totalSentences: number;
  readonly categories: readonly SentenceCategory[];
}

export const SENTENCE_DATASET: SentenceDataset = sentenceDatasetJson;

const SENTENCE_CHECKLIST_ITEM_TYPE = 'sentence_checklist' as const;
const ITEM_ID_PREFIX = 'bonus_sentence_';

function toChecklistItemId(sentenceId: number): string {
  return `${ITEM_ID_PREFIX}${sentenceId}`;
}

function toChecklistRecordId(userId: string, sentenceId: number): string {
  return `sentence_checklist_${userId}_${sentenceId}`;
}

function parseSentenceId(itemId: string): number | null {
  if (!itemId.startsWith(ITEM_ID_PREFIX)) {
    return null;
  }
  const num = Number(itemId.slice(ITEM_ID_PREFIX.length));
  return Number.isInteger(num) && num > 0 ? num : null;
}

/**
 * Loads persisted completion states for the Bonus Sentence checklist.
 * Reuses the existing `db.favorites` table with dedicated `itemType: 'sentence_checklist'`
 * so no new IndexedDB table or schema migration is required and no other module is affected.
 */
export async function getCompletedSentenceIds(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<Set<number>> {
  const rows = await db.favorites
    .where('[userId+itemType]')
    .equals([userId, SENTENCE_CHECKLIST_ITEM_TYPE])
    .toArray();

  const completedIds = new Set<number>();
  for (const row of rows) {
    const id = parseSentenceId(row.itemId);
    if (id !== null) {
      completedIds.add(id);
    }
  }
  return completedIds;
}

/**
 * Atomically persists or removes the completion state of a single sentence.
 * Never mutates the original dataset and never affects any other sentence.
 */
export async function setSentenceCompleted(
  sentenceId: number,
  completed: boolean,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<void> {
  if (!Number.isInteger(sentenceId) || sentenceId < 1) {
    throw new Error(`Invalid sentence id: ${sentenceId}`);
  }

  const itemId = toChecklistItemId(sentenceId);

  await db.transaction('rw', db.favorites, async () => {
    const existing = await db.favorites
      .where('[userId+itemType+itemId]')
      .equals([userId, SENTENCE_CHECKLIST_ITEM_TYPE, itemId])
      .toArray();

    if (completed) {
      if (existing.length > 0) {
        return;
      }
      await db.favorites.put({
        id: toChecklistRecordId(userId, sentenceId),
        userId,
        itemType: SENTENCE_CHECKLIST_ITEM_TYPE,
        itemId,
        createdAt: Date.now(),
        syncStatus: 'local',
      });
    } else if (existing.length > 0) {
      await db.favorites.bulkDelete(existing.map((row) => row.id));
    }
  });
}
