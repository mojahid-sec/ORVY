import {
  LISTENING_CATEGORY_BY_SLUG,
  LISTENING_DATASET_CHUNKS,
} from '@/src/data/listening/registry.ts';
import { db, IMPORT_CHUNK_SIZE } from '@/src/database/index.ts';
import type {
  ListeningDatasetPackage,
  ListeningDifficultyLevel,
  ListeningExercise,
  ListeningExerciseImportItem,
  ListeningImportSummary,
  ListeningImportValidationError,
  ListeningPracticeMode,
  ListeningQuestionType,
} from '@/src/types/index.ts';
import { isNonEmptyString, isRecord, normalizeWordKey } from '@/src/utils/index.ts';

const VALID_DIFFICULTIES = new Set<ListeningDifficultyLevel>([
  'beginner',
  'elementary',
  'intermediate',
  'advanced',
]);

const VALID_PRACTICE_MODES = new Set<ListeningPracticeMode>([
  'listen_and_understand',
  'listen_and_choose',
  'listen_and_fill_blank',
  'listen_and_type',
  'listen_and_identify',
]);

const VALID_QUESTION_TYPES = new Set<ListeningQuestionType>([
  'multiple_choice',
  'true_false',
  'fill_blank',
  'short_answer',
  'sentence_transcription',
  'meaning_identification',
]);

const OPTION_REQUIRED_TYPES = new Set<ListeningQuestionType>([
  'multiple_choice',
  'true_false',
  'meaning_identification',
]);

export interface ListeningItemValidationResult {
  valid: boolean;
  reason?: string;
}

export function validateListeningDatasetPackage(
  payload: unknown
): payload is ListeningDatasetPackage {
  if (!isRecord(payload)) {
    return false;
  }

  return (
    payload.schemaVersion === 1 &&
    isNonEmptyString(payload.datasetId) &&
    isNonEmptyString(payload.name) &&
    isNonEmptyString(payload.version) &&
    Array.isArray(payload.exercises)
  );
}

export function inspectListeningExerciseImportItem(
  item: unknown
): ListeningItemValidationResult {
  if (!isRecord(item)) {
    return { valid: false, reason: 'Exercise record is not a valid JSON object.' };
  }

  if (!isNonEmptyString(item.id)) {
    return { valid: false, reason: 'Missing unique exercise id.' };
  }

  if (!isNonEmptyString(item.title)) {
    return { valid: false, reason: 'Missing English exercise title.' };
  }

  if (!isNonEmptyString(item.banglaTitle)) {
    return { valid: false, reason: 'Missing Bangla exercise title.' };
  }

  if (
    typeof item.categorySlug !== 'string' ||
    !(item.categorySlug in LISTENING_CATEGORY_BY_SLUG)
  ) {
    return { valid: false, reason: 'Invalid or unsupported listening categorySlug.' };
  }

  if (
    typeof item.difficulty !== 'string' ||
    !VALID_DIFFICULTIES.has(item.difficulty as ListeningDifficultyLevel)
  ) {
    return { valid: false, reason: 'Invalid listening difficulty level.' };
  }

  if (
    typeof item.primaryMode !== 'string' ||
    !VALID_PRACTICE_MODES.has(item.primaryMode as ListeningPracticeMode)
  ) {
    return { valid: false, reason: 'Invalid listening primaryMode.' };
  }

  if (
    typeof item.estimatedMinutes !== 'number' ||
    !Number.isFinite(item.estimatedMinutes) ||
    item.estimatedMinutes <= 0
  ) {
    return { valid: false, reason: 'estimatedMinutes must be a positive number.' };
  }

  if (!Array.isArray(item.scriptLines) || item.scriptLines.length === 0) {
    return { valid: false, reason: 'Exercise must contain at least one script line.' };
  }

  for (let i = 0; i < item.scriptLines.length; i += 1) {
    const line = item.scriptLines[i];
    if (!isRecord(line)) {
      return { valid: false, reason: `Script line #${i + 1} is not a valid object.` };
    }
    if (!isNonEmptyString(line.english)) {
      return { valid: false, reason: `Script line #${i + 1} is missing English text.` };
    }
    if (!isNonEmptyString(line.bangla)) {
      return {
        valid: false,
        reason: `Script line #${i + 1} is missing Bangla translation.`,
      };
    }
  }

  if (!Array.isArray(item.importantVocabulary)) {
    return { valid: false, reason: 'importantVocabulary must be an array.' };
  }

  for (let i = 0; i < item.importantVocabulary.length; i += 1) {
    const vocab = item.importantVocabulary[i];
    if (!isRecord(vocab)) {
      return { valid: false, reason: `Vocabulary item #${i + 1} is not an object.` };
    }
    if (!isNonEmptyString(vocab.word)) {
      return { valid: false, reason: `Vocabulary item #${i + 1} is missing word.` };
    }
    if (!isNonEmptyString(vocab.banglaMeaning)) {
      return {
        valid: false,
        reason: `Vocabulary item #${i + 1} (${vocab.word}) is missing Bangla meaning.`,
      };
    }
    if (!isNonEmptyString(vocab.banglaPronunciation)) {
      return {
        valid: false,
        reason: `Vocabulary item #${i + 1} (${vocab.word}) is missing Bangla pronunciation.`,
      };
    }
  }

  if (!Array.isArray(item.questions) || item.questions.length === 0) {
    return {
      valid: false,
      reason: 'Exercise must include at least one listening practice question.',
    };
  }

  for (let i = 0; i < item.questions.length; i += 1) {
    const question = item.questions[i];
    if (!isRecord(question)) {
      return { valid: false, reason: `Question #${i + 1} is not a valid object.` };
    }
    if (!isNonEmptyString(question.id)) {
      return { valid: false, reason: `Question #${i + 1} is missing id.` };
    }
    if (
      typeof question.type !== 'string' ||
      !VALID_QUESTION_TYPES.has(question.type as ListeningQuestionType)
    ) {
      return { valid: false, reason: `Question #${i + 1} has unsupported type.` };
    }
    if (
      typeof question.practiceMode !== 'string' ||
      !VALID_PRACTICE_MODES.has(question.practiceMode as ListeningPracticeMode)
    ) {
      return { valid: false, reason: `Question #${i + 1} has unsupported practiceMode.` };
    }
    if (!isNonEmptyString(question.prompt)) {
      return { valid: false, reason: `Question #${i + 1} is missing prompt.` };
    }
    if (!isNonEmptyString(question.correctAnswer)) {
      return { valid: false, reason: `Question #${i + 1} is missing correctAnswer.` };
    }
    if (!isNonEmptyString(question.explanationBangla)) {
      return {
        valid: false,
        reason: `Question #${i + 1} is missing explanationBangla.`,
      };
    }
    if (OPTION_REQUIRED_TYPES.has(question.type as ListeningQuestionType)) {
      if (!Array.isArray(question.options) || question.options.length < 2) {
        return {
          valid: false,
          reason: `Question #${i + 1} requires at least two answer options.`,
        };
      }
    }
  }

  return { valid: true };
}

function clampRecommendedRate(rate: number | undefined): number {
  if (typeof rate !== 'number' || !Number.isFinite(rate)) {
    return 0.9;
  }
  return Math.max(0.6, Math.min(1.3, Number(rate.toFixed(2))));
}

function toListeningExerciseRecord(
  item: ListeningExerciseImportItem,
  datasetId: string,
  now: number
): ListeningExercise {
  return {
    id: item.id.trim(),
    title: item.title.trim(),
    banglaTitle: item.banglaTitle.trim(),
    titleNormalized: normalizeWordKey(item.title),
    categorySlug: item.categorySlug,
    difficulty: item.difficulty,
    cefrLevel: item.cefrLevel,
    primaryMode: item.primaryMode,
    recommendedRate: clampRecommendedRate(item.recommendedRate),
    estimatedMinutes: Math.max(1, Math.round(item.estimatedMinutes)),
    summaryEnglish: item.summaryEnglish?.trim(),
    summaryBangla: item.summaryBangla?.trim(),
    scriptLines: item.scriptLines.map((line, index) => ({
      id: line.id?.trim() || `l${index + 1}`,
      speaker: line.speaker?.trim(),
      english: line.english.trim(),
      bangla: line.bangla.trim(),
    })),
    importantVocabulary: item.importantVocabulary.map((vocab) => ({
      word: vocab.word.trim(),
      partOfSpeech: vocab.partOfSpeech,
      banglaMeaning: vocab.banglaMeaning.trim(),
      banglaPronunciation: vocab.banglaPronunciation.trim(),
      contextNote: vocab.contextNote?.trim(),
    })),
    questions: item.questions.map((question) => ({
      ...question,
      id: question.id.trim(),
      audioText: question.audioText?.trim(),
      prompt: question.prompt.trim(),
      promptBangla: question.promptBangla?.trim(),
      options: question.options?.map((opt) => opt.trim()),
      correctAnswer: question.correctAnswer.trim(),
      acceptableAnswers: question.acceptableAnswers?.map((ans) => ans.trim()),
      keywords: question.keywords?.map((kw) => kw.trim()),
      explanationBangla: question.explanationBangla.trim(),
    })),
    technicalTopic: item.technicalTopic?.trim(),
    tags: Array.from(
      new Set((item.tags ?? []).map((tag) => tag.trim().toLowerCase()).filter(Boolean))
    ),
    sourceDatasetId: datasetId,
    createdAt: now,
    updatedAt: now,
  };
}

export interface ImportListeningDatasetOptions {
  chunkSize?: number;
  onProgress?: (processed: number, total: number) => void;
}

export async function importListeningDataset(
  payload: unknown,
  options: ImportListeningDatasetOptions = {}
): Promise<ListeningImportSummary> {
  if (!validateListeningDatasetPackage(payload)) {
    throw new Error('Invalid listening dataset package format.');
  }

  const chunkSize = Math.max(1, Math.min(IMPORT_CHUNK_SIZE, options.chunkSize ?? 50));
  const now = Date.now();
  const seenPayloadIds = new Set<string>();

  const summary: ListeningImportSummary = {
    datasetId: payload.datasetId.trim(),
    processedExercises: 0,
    insertedExercises: 0,
    skippedDuplicates: 0,
    errors: [],
  };

  const totalExercises = payload.exercises.length;

  for (let start = 0; start < totalExercises; start += chunkSize) {
    const chunk = payload.exercises.slice(start, start + chunkSize);
    const candidateItems: ListeningExerciseImportItem[] = [];

    for (let i = 0; i < chunk.length; i += 1) {
      const globalIndex = start + i;
      const rawItem = chunk[i];
      const check = inspectListeningExerciseImportItem(rawItem);

      if (!check.valid) {
        const error: ListeningImportValidationError = {
          index: globalIndex,
          exerciseId:
            isRecord(rawItem) && typeof rawItem.id === 'string' ? rawItem.id : undefined,
          reason: check.reason ?? 'Invalid listening exercise record.',
        };
        summary.errors.push(error);
        continue;
      }

      const validItem = rawItem as ListeningExerciseImportItem;
      const cleanId = validItem.id.trim();

      if (seenPayloadIds.has(cleanId)) {
        summary.skippedDuplicates += 1;
        continue;
      }
      seenPayloadIds.add(cleanId);
      candidateItems.push(validItem);
    }

    if (candidateItems.length > 0) {
      await db.transaction('rw', db.listeningExercises, async () => {
        const candidateIds = candidateItems.map((item) => item.id.trim());
        const existingRecords = await db.listeningExercises
          .where('id')
          .anyOf(candidateIds)
          .toArray();
        const existingIdSet = new Set(existingRecords.map((record) => record.id));

        const toInsert: ListeningExercise[] = [];
        for (const item of candidateItems) {
          const cleanId = item.id.trim();
          if (existingIdSet.has(cleanId)) {
            summary.skippedDuplicates += 1;
            continue;
          }
          existingIdSet.add(cleanId);
          toInsert.push(toListeningExerciseRecord(item, summary.datasetId, now));
        }

        if (toInsert.length > 0) {
          await db.listeningExercises.bulkAdd(toInsert);
          summary.insertedExercises += toInsert.length;
        }
      });
    }

    summary.processedExercises = Math.min(start + chunk.length, totalExercises);
    options.onProgress?.(summary.processedExercises, totalExercises);
  }

  return summary;
}

export async function exportListeningDatasetAsPackage(): Promise<ListeningDatasetPackage> {
  const exercises = await db.listeningExercises.orderBy('categorySlug').toArray();

  return {
    schemaVersion: 1,
    datasetId: 'orvy-listening-export',
    name: 'ORVY Listening Exercises Export',
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    exercises: exercises.map((exercise) => ({
      id: exercise.id,
      title: exercise.title,
      banglaTitle: exercise.banglaTitle,
      categorySlug: exercise.categorySlug,
      difficulty: exercise.difficulty,
      cefrLevel: exercise.cefrLevel,
      primaryMode: exercise.primaryMode,
      recommendedRate: exercise.recommendedRate,
      estimatedMinutes: exercise.estimatedMinutes,
      summaryEnglish: exercise.summaryEnglish,
      summaryBangla: exercise.summaryBangla,
      scriptLines: exercise.scriptLines,
      importantVocabulary: exercise.importantVocabulary,
      questions: exercise.questions,
      technicalTopic: exercise.technicalTopic,
      tags: exercise.tags,
    })),
  };
}

let activeListeningSeedPromise: Promise<void> | null = null;

export async function ensureListeningLibrarySeeded(): Promise<void> {
  if (activeListeningSeedPromise) {
    return activeListeningSeedPromise;
  }

  activeListeningSeedPromise = (async () => {
    const existingCount = await db.listeningExercises.count();
    if (existingCount >= 21) {
      return;
    }

    for (const descriptor of LISTENING_DATASET_CHUNKS) {
      const chunkPackage = await descriptor.loader();
      await importListeningDataset(chunkPackage);
    }
  })();

  try {
    await activeListeningSeedPromise;
  } finally {
    activeListeningSeedPromise = null;
  }
}
