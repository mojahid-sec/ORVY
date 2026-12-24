import type {
  UserDataExportPackage,
  VocabularyDatasetImportItem,
  VocabularyDatasetPackage,
} from '@/src/types/index.ts';
import { isNonEmptyString } from './text.ts';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function validateVocabularyDatasetPackage(
  payload: unknown
): payload is VocabularyDatasetPackage {
  if (!isRecord(payload)) {
    return false;
  }

  return (
    payload.schemaVersion === 1 &&
    isNonEmptyString(payload.datasetId) &&
    isNonEmptyString(payload.name) &&
    isNonEmptyString(payload.version) &&
    Array.isArray(payload.words)
  );
}

export interface VocabularyItemValidationResult {
  valid: boolean;
  reason?: string;
}

/**
 * Enforces strict vocabulary quality rules:
 * 1. Must contain a non-empty English headword.
 * 2. Must contain at least one meaning with partOfSpeech and definition.
 * 3. Every meaning (and thus every word) MUST have at least one non-empty Bangla meaning.
 */
export function inspectVocabularyImportItem(item: unknown): VocabularyItemValidationResult {
  if (!isRecord(item)) {
    return { valid: false, reason: 'Record is not a valid JSON object.' };
  }

  if (!isNonEmptyString(item.headword)) {
    return { valid: false, reason: 'Missing English headword.' };
  }

  if (!Array.isArray(item.meanings) || item.meanings.length === 0) {
    return { valid: false, reason: 'Word must include at least one meaning entry.' };
  }

  for (let i = 0; i < item.meanings.length; i += 1) {
    const meaning = item.meanings[i];
    if (!isRecord(meaning)) {
      return { valid: false, reason: `Meaning #${i + 1} is not a valid object.` };
    }
    if (!isNonEmptyString(meaning.partOfSpeech)) {
      return { valid: false, reason: `Meaning #${i + 1} is missing partOfSpeech.` };
    }
    if (!isNonEmptyString(meaning.definition)) {
      return { valid: false, reason: `Meaning #${i + 1} is missing English definition.` };
    }
    if (
      !Array.isArray(meaning.banglaMeanings) ||
      !meaning.banglaMeanings.some((entry) => isNonEmptyString(entry))
    ) {
      return {
        valid: false,
        reason: `Meaning #${i + 1} is missing a required Bangla meaning.`,
      };
    }
  }

  return { valid: true };
}

export function validateVocabularyImportItem(
  item: unknown
): item is VocabularyDatasetImportItem {
  return inspectVocabularyImportItem(item).valid;
}

function isRecordArrayWithIds(value: unknown): boolean {
  if (!Array.isArray(value)) {
    return false;
  }
  return value.every((entry) => isRecord(entry) && isNonEmptyString(entry.id));
}

export function validateUserDataExportPackage(
  payload: unknown
): payload is UserDataExportPackage {
  if (!isRecord(payload)) {
    return false;
  }

  if (
    payload.schemaVersion !== 1 ||
    !isNonEmptyString(payload.userId) ||
    !isRecordArrayWithIds(payload.favorites) ||
    !isRecordArrayWithIds(payload.userProgress) ||
    !isRecordArrayWithIds(payload.mistakes) ||
    !isRecordArrayWithIds(payload.notebook) ||
    !isRecordArrayWithIds(payload.revision) ||
    !isRecordArrayWithIds(payload.practiceHistory) ||
    !isRecordArrayWithIds(payload.settings)
  ) {
    return false;
  }

  if (payload.dailyActivities !== undefined && !isRecordArrayWithIds(payload.dailyActivities)) {
    return false;
  }
  if (payload.moduleAccess !== undefined && !isRecordArrayWithIds(payload.moduleAccess)) {
    return false;
  }
  if (payload.recentWords !== undefined && !isRecordArrayWithIds(payload.recentWords)) {
    return false;
  }
  if (
    payload.dailyCourseProgress !== undefined &&
    !isRecordArrayWithIds(payload.dailyCourseProgress)
  ) {
    return false;
  }
  if (
    payload.legacyDailyCourseProgress !== undefined &&
    !isRecordArrayWithIds(payload.legacyDailyCourseProgress)
  ) {
    return false;
  }
  if (payload.orvyPreferences !== undefined && !isRecord(payload.orvyPreferences)) {
    return false;
  }

  return true;
}

