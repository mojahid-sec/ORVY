import { loadDailyLessonByNumber } from '@/src/data/daily-course/index.ts';
import {
  GRAMMAR_LESSON_MAP,
  GRAMMAR_QUESTION_MAP,
} from '@/src/data/grammar/index.ts';
import { db, DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import { getLocalDateKey } from '@/src/features/dashboard/services/dashboard.service.ts';
import { generateRealisticMisspelling } from '@/src/features/spelling/services/spelling.service.ts';
import type {
  Category,
  DailyCourseDayProgress,
  DailyCourseLesson,
  DailyLessonWordItem,
  GrammarLesson,
  GrammarQuestion,
  Mistake,
  RevisionEvaluationResult,
  RevisionLearningState,
  RevisionMethod,
  RevisionOverviewMetrics,
  RevisionPromptCard,
  RevisionQueueFilter,
  RevisionQueueItem,
  RevisionRating,
  RevisionRecord,
  RevisionSourceModule,
  SentenceExercise,
  UserProgress,
  Word,
  WordExample,
  WordMeaning,
} from '@/src/types/index.ts';
import { generateId } from '@/src/utils/index.ts';
import {
  computeNextRevisionSchedule,
  evaluateRevisionAnswer,
  formatIntervalGuidance,
  normalizeRevisionAnswer,
} from './revisionScheduler.ts';

interface CourseWordEntry {
  normalized: string;
  wordItem: DailyLessonWordItem;
  dayNumbers: number[];
  lessonTitles: string[];
}

interface CourseFormulaEntry {
  key: string;
  dayNumber: number;
  lessonTitle: string;
  formula: string;
  meaningBn: string;
  usageNoteBn: string;
  sampleEnglish: string;
  sampleBangla: string;
  acceptedAnswers: string[];
}

interface CourseExerciseEntry {
  id: string;
  dayNumber: number;
  lessonTitle: string;
  instructionEn: string;
  instructionBn: string;
  promptEn?: string;
  promptBn?: string;
  incorrectSentence?: string;
  expectedAnswer: string;
  acceptedAnswers: string[];
  hintBn: string;
  explanationBn: string;
  isMistakeOrigin: boolean;
  previousWrongAnswer?: string;
}

interface CourseCommonMistakeEntry {
  id: string;
  dayNumber: number;
  lessonTitle: string;
  wrongSentence: string;
  correctSentence: string;
  explanationBn: string;
}

interface LoadedRevisionContext {
  userId: string;
  now: number;
  revisionRows: RevisionRecord[];
  userProgressRows: UserProgress[];
  favoriteWordIds: Set<string>;
  mistakesRows: Mistake[];
  technicalCategoryIds: Set<string>;
  wordsById: Map<string, Word>;
  meaningsByWordId: Map<string, WordMeaning[]>;
  examplesByWordId: Map<string, WordExample[]>;
  sentenceById: Map<string, SentenceExercise>;
  completedCourseDays: DailyCourseDayProgress[];
  lessonsByDay: Map<number, DailyCourseLesson>;
  courseWordsByNorm: Map<string, CourseWordEntry>;
  courseFormulasById: Map<string, CourseFormulaEntry>;
  courseExercisesById: Map<string, CourseExerciseEntry>;
  courseMistakesById: Map<string, CourseCommonMistakeEntry>;
  extraBanglaDistractors?: string[];
}

const syncInFlight = new Map<string, Promise<number>>();

function getWordDistractorPool(
  ctx: LoadedRevisionContext,
  excludeWord: string,
  excludeMeaning: string
): string[] {
  const seen = new Set<string>([normalizeRevisionAnswer(excludeMeaning)]);
  const distractors: string[] = [];

  for (const w of ctx.wordsById.values()) {
    const candidate = w.primaryBanglaMeaning?.trim();
    if (!candidate) continue;
    const norm = normalizeRevisionAnswer(candidate);
    if (!norm || seen.has(norm) || normalizeRevisionAnswer(w.headword) === normalizeRevisionAnswer(excludeWord)) {
      continue;
    }
    seen.add(norm);
    distractors.push(candidate);
    if (distractors.length >= 12) break;
  }

  for (const entry of ctx.courseWordsByNorm.values()) {
    const candidate = entry.wordItem.banglaMeaning?.trim();
    if (!candidate) continue;
    const norm = normalizeRevisionAnswer(candidate);
    if (!norm || seen.has(norm) || entry.normalized === normalizeRevisionAnswer(excludeWord)) {
      continue;
    }
    seen.add(norm);
    distractors.push(candidate);
    if (distractors.length >= 16) break;
  }

  for (const candidate of ctx.extraBanglaDistractors ?? []) {
    const clean = candidate.trim();
    if (!clean) continue;
    const norm = normalizeRevisionAnswer(clean);
    if (!norm || seen.has(norm)) {
      continue;
    }
    seen.add(norm);
    distractors.push(clean);
    if (distractors.length >= 16) break;
  }

  return distractors;
}

function deterministicShuffle<T>(items: readonly T[], seedText: string): T[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedText.length; i += 1) {
    seed = (seed * 31 + seedText.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = arr[i]!;
    arr[i] = arr[j]!;
    arr[j] = tmp;
  }
  return arr;
}

async function resolveTechnicalCategoryIds(): Promise<Set<string>> {
  const categories = await db.categories.toArray();
  const ids = new Set<string>();
  for (const cat of categories as Category[]) {
    if (cat.groupName === 'Technical English' || cat.domain === 'technical-english') {
      ids.add(cat.id);
    }
  }
  return ids;
}

function isTechnicalWord(word: Word, technicalCategoryIds: Set<string>): boolean {
  if (word.tags.includes('technical-english')) {
    return true;
  }
  return word.categoryIds.some((id) => technicalCategoryIds.has(id));
}

function resolveWordLearningState(
  progress: UserProgress | undefined,
  rev: RevisionRecord | undefined,
  isFav: boolean,
  hasMistake: boolean
): RevisionLearningState {
  if (hasMistake || (rev && rev.status === 'due' && rev.lapses > 0) || progress?.isDifficult) {
    return 'needs_review';
  }
  if (progress?.masteryLevel === 'mastered' || rev?.status === 'graduated') {
    return 'mastered';
  }
  if (progress?.lessonCompleted) {
    return 'completed';
  }
  if (progress && (progress.attemptsCount > 0 || progress.masteryLevel !== 'new')) {
    return 'practiced';
  }
  if (isFav) {
    return 'practiced';
  }
  return 'viewed';
}

function isWordProgressEligible(progress: UserProgress): boolean {
  return (
    progress.masteryLevel !== 'new' ||
    progress.isDifficult ||
    progress.attemptsCount > 0 ||
    Boolean(progress.lessonCompleted)
  );
}

function isGrammarProgressEligible(progress: UserProgress): boolean {
  return (
    Boolean(progress.lessonCompleted) ||
    Boolean(progress.savedLesson) ||
    Boolean(progress.isDifficult) ||
    progress.attemptsCount > 0
  );
}

function isSpellingProgressEligible(progress: UserProgress): boolean {
  return (
    progress.attemptsCount > 0 ||
    Boolean(progress.savedForSpelling) ||
    Boolean(progress.isDifficult)
  );
}

function isSentenceProgressEligible(progress: UserProgress): boolean {
  return (
    progress.attemptsCount > 0 ||
    Boolean(progress.savedLesson) ||
    Boolean(progress.lessonCompleted) ||
    Boolean(progress.isDifficult)
  );
}

/**
 * Registers newly completed Daily Course day material into `db.revision` idempotently.
 * Safe to invoke right after `completeDayAndUnlockNext` and during full sync.
 */
export async function syncCompletedDailyCourseDayToRevision(
  dayNumber: number,
  lessonArg?: DailyCourseLesson,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<number> {
  const lesson = lessonArg ?? (await loadDailyLessonByNumber(dayNumber));
  if (!lesson) {
    return 0;
  }

  const now = Date.now();
  const normalizedWords = Array.from(
    new Set(
      lesson.words
        .map((w) => w.word.trim().toLowerCase())
        .filter((w) => w.length > 0)
    )
  );

  const [existingRevisions, matchingDbWords] = await Promise.all([
    db.revision.where('userId').equals(userId).toArray(),
    normalizedWords.length > 0
      ? db.words.where('normalizedHeadword').anyOf(normalizedWords).toArray()
      : Promise.resolve([] as Word[]),
  ]);

  const existingPairSet = new Set(existingRevisions.map((r) => `${r.itemType}::${r.itemId}`));
  const dbWordByNorm = new Map<string, Word>(
    matchingDbWords.map((w) => [w.normalizedHeadword, w])
  );

  const toInsert: RevisionRecord[] = [];
  const plannedPairSet = new Set(existingPairSet);

  const queueInsert = (
    itemType: RevisionRecord['itemType'],
    itemId: string,
    dueAt: number
  ) => {
    const key = `${itemType}::${itemId}`;
    if (plannedPairSet.has(key)) return;
    plannedPairSet.add(key);
    toInsert.push({
      id: generateId('crev'),
      userId,
      itemType,
      itemId,
      intervalDays: 1,
      easeFactor: 2.5,
      repetitions: 0,
      lapses: 0,
      status: 'due',
      dueAt,
      updatedAt: now,
      syncStatus: 'local',
    });
  };

  // 1. Key vocabulary words (deduplicated against db.words if already learned in Vocabulary)
  for (const wordItem of lesson.words) {
    const norm = wordItem.word.trim().toLowerCase();
    if (!norm || !wordItem.banglaMeaning.trim()) continue;
    const matchedDbWord = dbWordByNorm.get(norm);
    if (matchedDbWord && plannedPairSet.has(`word::${matchedDbWord.id}`)) {
      continue;
    }
    queueInsert('course_day', `cw_${norm}`, now);
  }

  // 2. Sentence formulas (only if a matching example exists for real sentence recall)
  lesson.formulas.forEach((formula, idx) => {
    if (!formula.formula.trim() || !formula.meaningBn.trim()) return;
    const matchingExample = lesson.examples[idx] ?? lesson.examples[0];
    if (!matchingExample) return;
    queueInsert('course_day', `cf_day_${dayNumber}_${idx}`, now);
  });

  // 3. Common mistakes from the lesson
  lesson.commonMistakes.forEach((mistake, idx) => {
    if (!mistake.wrongSentence.trim() || !mistake.correctSentence.trim()) return;
    queueInsert('course_day', `cm_day_${dayNumber}_${idx}`, now);
  });

  // 4. Concrete lesson exercises (exclude open-ended write_own without concrete expected answer)
  for (const ex of lesson.exercises) {
    if (ex.type === 'write_own' || !ex.expectedAnswer.trim()) continue;
    queueInsert('course_day', `ce_day_${dayNumber}_${ex.id}`, now);
  }

  if (toInsert.length === 0) {
    return 0;
  }

  await db.transaction('rw', db.revision, async () => {
    const freshExisting = await db.revision.where('userId').equals(userId).toArray();
    const freshSet = new Set(freshExisting.map((r) => `${r.itemType}::${r.itemId}`));
    const safeRows = toInsert.filter((row) => !freshSet.has(`${row.itemType}::${row.itemId}`));
    if (safeRows.length > 0) {
      await db.revision.bulkPut(safeRows);
    }
  });

  return toInsert.length;
}

/**
 * Idempotently scans all 6 learning modules for genuinely learned/practiced/saved/mistake
 * material and registers any missing entries in `db.revision` without overwriting existing schedules.
 */
export async function syncRevisionQueue(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<number> {
  const existingRun = syncInFlight.get(userId);
  if (existingRun) {
    return existingRun;
  }

  const run = (async () => {
    const now = Date.now();
    const [existingRevisions, progressRows, favoriteRows, mistakeRows, courseRows] =
      await Promise.all([
        db.revision.where('userId').equals(userId).toArray(),
        db.userProgress.where('userId').equals(userId).toArray(),
        db.favorites.where('[userId+itemType]').equals([userId, 'word']).toArray(),
        db.mistakes.where('userId').equals(userId).toArray(),
        db.dailyCourseProgress.where('userId').equals(userId).toArray(),
      ]);

    const plannedPairSet = new Set(
      existingRevisions.map((r) => `${r.itemType}::${r.itemId}`)
    );
    const toInsert: RevisionRecord[] = [];

    const queueInsert = (
      itemType: RevisionRecord['itemType'],
      itemId: string,
      dueAt: number,
      lapses: number = 0
    ) => {
      const key = `${itemType}::${itemId}`;
      if (plannedPairSet.has(key)) return;
      plannedPairSet.add(key);
      toInsert.push({
        id: generateId('rev'),
        userId,
        itemType,
        itemId,
        intervalDays: lapses > 0 ? 0 : 1,
        easeFactor: lapses > 0 ? 2.3 : 2.5,
        repetitions: 0,
        lapses,
        status: 'due',
        dueAt,
        updatedAt: now,
        syncStatus: 'local',
      });
    };

    // 1. Vocabulary & Technical English words (favorites + practiced/learned progress)
    const candidateWordIds = new Set<string>();
    for (const fav of favoriteRows) {
      candidateWordIds.add(fav.itemId);
    }
    for (const prog of progressRows) {
      if (prog.itemType === 'word' && isWordProgressEligible(prog)) {
        candidateWordIds.add(prog.itemId);
      } else if (prog.itemType === 'spelling' && isSpellingProgressEligible(prog)) {
        queueInsert('spelling', prog.itemId, now, prog.incorrectCount > 0 ? 1 : 0);
      } else if (prog.itemType === 'grammar' && isGrammarProgressEligible(prog)) {
        queueInsert('grammar', prog.itemId, now, prog.incorrectCount > 0 ? 1 : 0);
      } else if (prog.itemType === 'sentence' && isSentenceProgressEligible(prog)) {
        queueInsert('sentence', prog.itemId, now, prog.incorrectCount > 0 ? 1 : 0);
      }
    }

    // Verify candidate wordIds actually exist in db.words (prevent orphaned entries)
    if (candidateWordIds.size > 0) {
      const existingWords = await db.words.bulkGet(Array.from(candidateWordIds));
      for (const word of existingWords) {
        if (word) {
          queueInsert('word', word.id, now, 0);
        }
      }
    }

    // 2. Unresolved & recent mistakes across Grammar, Spelling, Sentence Building
    for (const m of mistakeRows) {
      if (m.resolved) continue;
      if (m.itemType === 'grammar') {
        const lessonId =
          m.topicId ?? GRAMMAR_QUESTION_MAP.get(m.questionId ?? m.itemId)?.lessonId;
        if (lessonId && GRAMMAR_LESSON_MAP.has(lessonId)) {
          queueInsert('grammar', lessonId, now, Math.max(1, m.errorCount));
        }
      } else if (m.itemType === 'spelling') {
        queueInsert('spelling', m.itemId, now, Math.max(1, m.errorCount));
      } else if (m.itemType === 'sentence') {
        queueInsert('sentence', m.itemId, now, Math.max(1, m.errorCount));
      }
    }

    // Track already-covered normalized word headwords in db.words so Daily Course doesn't duplicate them
    const trackedWordIds = Array.from(plannedPairSet)
      .filter((key) => key.startsWith('word::'))
      .map((key) => key.slice('word::'.length));
    const trackedWords =
      trackedWordIds.length > 0 ? await db.words.bulkGet(trackedWordIds) : [];
    const trackedNormHeadwords = new Set(
      trackedWords.filter((w): w is Word => Boolean(w)).map((w) => w.normalizedHeadword)
    );

    // 3. Daily Course completed days & attempted mistakes in in-progress days
    const activeCourseDays = courseRows.filter(
      (d) =>
        d.status === 'completed' ||
        (d.status === 'in_progress' &&
          Object.values(d.exerciseStates ?? {}).some(
            (ex) => ex.isSubmitted && (!ex.isCorrect || ex.answerRevealed)
          ))
    );

    if (activeCourseDays.length > 0) {
      const loadedLessons = await Promise.all(
        activeCourseDays.map(async (row) => ({
          row,
          lesson: await loadDailyLessonByNumber(row.dayNumber),
        }))
      );

      for (const { row, lesson } of loadedLessons) {
        if (!lesson) continue;
        if (row.status === 'completed') {
          for (const wordItem of lesson.words) {
            const norm = wordItem.word.trim().toLowerCase();
            if (!norm || !wordItem.banglaMeaning.trim() || trackedNormHeadwords.has(norm)) {
              continue;
            }
            trackedNormHeadwords.add(norm);
            queueInsert('course_day', `cw_${norm}`, row.completedAt ?? now);
          }

          lesson.formulas.forEach((formula, idx) => {
            if (!formula.formula.trim() || !formula.meaningBn.trim()) return;
            const matchingExample = lesson.examples[idx] ?? lesson.examples[0];
            if (!matchingExample) return;
            queueInsert('course_day', `cf_day_${row.dayNumber}_${idx}`, row.completedAt ?? now);
          });

          lesson.commonMistakes.forEach((mistake, idx) => {
            if (!mistake.wrongSentence.trim() || !mistake.correctSentence.trim()) return;
            queueInsert('course_day', `cm_day_${row.dayNumber}_${idx}`, row.completedAt ?? now);
          });

          for (const ex of lesson.exercises) {
            if (ex.type === 'write_own' || !ex.expectedAnswer.trim()) continue;
            const exState = row.exerciseStates?.[ex.id];
            const hadWrong = Boolean(exState && exState.isSubmitted && !exState.isCorrect);
            queueInsert(
              'course_day',
              `ce_day_${row.dayNumber}_${ex.id}`,
              row.completedAt ?? now,
              hadWrong ? 1 : 0
            );
          }
        } else {
          // In-progress: ONLY add exercises the user attempted incorrectly or revealed
          for (const ex of lesson.exercises) {
            if (ex.type === 'write_own' || !ex.expectedAnswer.trim()) continue;
            const exState = row.exerciseStates?.[ex.id];
            if (exState && exState.isSubmitted && (!exState.isCorrect || exState.answerRevealed)) {
              queueInsert('course_day', `ce_day_${row.dayNumber}_${ex.id}`, now, 1);
            }
          }
        }
      }
    }

    if (toInsert.length > 0) {
      await db.transaction('rw', db.revision, async () => {
        const freshExisting = await db.revision.where('userId').equals(userId).toArray();
        const freshSet = new Set(freshExisting.map((r) => `${r.itemType}::${r.itemId}`));
        const safeRows = toInsert.filter(
          (row) => !freshSet.has(`${row.itemType}::${row.itemId}`)
        );
        if (safeRows.length > 0) {
          await db.revision.bulkPut(safeRows);
        }
      });
    }

    return toInsert.length;
  })();

  syncInFlight.set(userId, run);
  try {
    return await run;
  } finally {
    syncInFlight.delete(userId);
  }
}

async function loadRevisionContext(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<LoadedRevisionContext> {
  const now = Date.now();
  const [
    revisionRows,
    userProgressRows,
    favoriteRows,
    mistakesRows,
    courseRows,
    technicalCategoryIds,
  ] = await Promise.all([
    db.revision.where('userId').equals(userId).toArray(),
    db.userProgress.where('userId').equals(userId).toArray(),
    db.favorites.where('[userId+itemType]').equals([userId, 'word']).toArray(),
    db.mistakes.where('userId').equals(userId).toArray(),
    db.dailyCourseProgress.where('userId').equals(userId).toArray(),
    resolveTechnicalCategoryIds(),
  ]);

  const favoriteWordIds = new Set(favoriteRows.map((f) => f.itemId));

  const neededWordIds = new Set<string>();
  const neededSentenceIds = new Set<string>();

  for (const rev of revisionRows) {
    if (rev.itemType === 'word' || rev.itemType === 'spelling' || rev.itemType === 'technical') {
      neededWordIds.add(rev.itemId);
    } else if (rev.itemType === 'sentence') {
      neededSentenceIds.add(rev.itemId);
    }
  }
  for (const m of mistakesRows) {
    if (m.itemType === 'spelling') neededWordIds.add(m.itemId);
    if (m.itemType === 'sentence') neededSentenceIds.add(m.itemId);
  }

  const wordIdsArr = Array.from(neededWordIds);
  const sentenceIdsArr = Array.from(neededSentenceIds);

  const [wordsRaw, meaningsRaw, examplesRaw, sentencesRaw] = await Promise.all([
    wordIdsArr.length > 0 ? db.words.bulkGet(wordIdsArr) : Promise.resolve([]),
    wordIdsArr.length > 0
      ? db.meanings.where('wordId').anyOf(wordIdsArr).toArray()
      : Promise.resolve([]),
    wordIdsArr.length > 0
      ? db.examples.where('wordId').anyOf(wordIdsArr).toArray()
      : Promise.resolve([]),
    sentenceIdsArr.length > 0
      ? db.sentenceExercises.bulkGet(sentenceIdsArr)
      : Promise.resolve([]),
  ]);

  const wordsById = new Map<string, Word>();
  for (const w of wordsRaw) {
    if (w) wordsById.set(w.id, w);
  }

  const meaningsByWordId = new Map<string, WordMeaning[]>();
  for (const m of meaningsRaw) {
    const arr = meaningsByWordId.get(m.wordId) ?? [];
    arr.push(m);
    meaningsByWordId.set(m.wordId, arr);
  }
  for (const arr of meaningsByWordId.values()) {
    arr.sort((a, b) => a.order - b.order);
  }

  const examplesByWordId = new Map<string, WordExample[]>();
  for (const ex of examplesRaw) {
    const arr = examplesByWordId.get(ex.wordId) ?? [];
    arr.push(ex);
    examplesByWordId.set(ex.wordId, arr);
  }
  for (const arr of examplesByWordId.values()) {
    arr.sort((a, b) => a.order - b.order);
  }

  const sentenceById = new Map<string, SentenceExercise>();
  for (const s of sentencesRaw) {
    if (s) sentenceById.set(s.id, s);
  }

  // Load ONLY completed or in-progress Daily Course lessons
  const activeCourseDays = courseRows.filter(
    (d) => d.status === 'completed' || d.status === 'in_progress'
  );
  const lessonsByDay = new Map<number, DailyCourseLesson>();
  if (activeCourseDays.length > 0) {
    const loaded = await Promise.all(
      activeCourseDays.map((d) => loadDailyLessonByNumber(d.dayNumber))
    );
    for (const lesson of loaded) {
      if (lesson) lessonsByDay.set(lesson.dayNumber, lesson);
    }
  }

  const courseWordsByNorm = new Map<string, CourseWordEntry>();
  const courseFormulasById = new Map<string, CourseFormulaEntry>();
  const courseExercisesById = new Map<string, CourseExerciseEntry>();
  const courseMistakesById = new Map<string, CourseCommonMistakeEntry>();

  for (const dayRow of activeCourseDays) {
    const lesson = lessonsByDay.get(dayRow.dayNumber);
    if (!lesson) continue;
    const lessonTitle = `Day ${lesson.dayNumber}: ${lesson.titleEn}`;

    if (dayRow.status === 'completed') {
      for (const wordItem of lesson.words) {
        const norm = wordItem.word.trim().toLowerCase();
        if (!norm) continue;
        const existing = courseWordsByNorm.get(norm);
        if (existing) {
          if (!existing.dayNumbers.includes(lesson.dayNumber)) {
            existing.dayNumbers.push(lesson.dayNumber);
            existing.lessonTitles.push(lessonTitle);
          }
        } else {
          courseWordsByNorm.set(norm, {
            normalized: norm,
            wordItem,
            dayNumbers: [lesson.dayNumber],
            lessonTitles: [lessonTitle],
          });
        }
      }

      lesson.formulas.forEach((formula, idx) => {
        const matchingExample = lesson.examples[idx] ?? lesson.examples[0];
        if (!matchingExample) return;
        const id = `cf_day_${lesson.dayNumber}_${idx}`;
        courseFormulasById.set(id, {
          key: id,
          dayNumber: lesson.dayNumber,
          lessonTitle,
          formula: formula.formula,
          meaningBn: formula.meaningBn,
          usageNoteBn: formula.usageNoteBn,
          sampleEnglish: matchingExample.english,
          sampleBangla: matchingExample.bangla,
          acceptedAnswers: [matchingExample.english],
        });
      });

      lesson.commonMistakes.forEach((m, idx) => {
        const id = `cm_day_${lesson.dayNumber}_${idx}`;
        courseMistakesById.set(id, {
          id,
          dayNumber: lesson.dayNumber,
          lessonTitle,
          wrongSentence: m.wrongSentence,
          correctSentence: m.correctSentence,
          explanationBn: m.explanationBn,
        });
      });
    }

    for (const ex of lesson.exercises) {
      const id = `ce_day_${lesson.dayNumber}_${ex.id}`;
      const exState = dayRow.exerciseStates?.[ex.id];
      courseExercisesById.set(id, {
        id,
        dayNumber: lesson.dayNumber,
        lessonTitle,
        instructionEn: ex.instructionEn,
        instructionBn: ex.instructionBn,
        promptEn: ex.promptEn,
        promptBn: ex.promptBn,
        incorrectSentence: ex.incorrectSentence,
        expectedAnswer: ex.expectedAnswer,
        acceptedAnswers: [...ex.acceptedAnswers],
        hintBn: ex.hintBn,
        explanationBn: ex.explanationBn,
        isMistakeOrigin: Boolean(exState && exState.isSubmitted && !exState.isCorrect),
        previousWrongAnswer: exState?.isSubmitted && !exState.isCorrect ? exState.userAnswer : undefined,
      });
    }
  }

  return {
    userId,
    now,
    revisionRows,
    userProgressRows,
    favoriteWordIds,
    mistakesRows,
    technicalCategoryIds,
    wordsById,
    meaningsByWordId,
    examplesByWordId,
    sentenceById,
    completedCourseDays: activeCourseDays.filter((d) => d.status === 'completed'),
    lessonsByDay,
    courseWordsByNorm,
    courseFormulasById,
    courseExercisesById,
    courseMistakesById,
  };
}

function buildQueueItems(ctx: LoadedRevisionContext): RevisionQueueItem[] {
  const progressByKey = new Map<string, UserProgress>(
    ctx.userProgressRows.map((p) => [`${p.itemType}::${p.itemId}`, p])
  );

  const unresolvedMistakesByGrammarLesson = new Map<string, Mistake[]>();
  const unresolvedMistakesBySpellingWord = new Map<string, Mistake[]>();
  const unresolvedMistakesBySentence = new Map<string, Mistake[]>();

  for (const m of ctx.mistakesRows) {
    if (m.resolved) continue;
    if (m.itemType === 'grammar') {
      const lessonId =
        m.topicId ?? GRAMMAR_QUESTION_MAP.get(m.questionId ?? m.itemId)?.lessonId;
      if (lessonId) {
        const arr = unresolvedMistakesByGrammarLesson.get(lessonId) ?? [];
        arr.push(m);
        unresolvedMistakesByGrammarLesson.set(lessonId, arr);
      }
    } else if (m.itemType === 'spelling') {
      const arr = unresolvedMistakesBySpellingWord.get(m.itemId) ?? [];
      arr.push(m);
      unresolvedMistakesBySpellingWord.set(m.itemId, arr);
    } else if (m.itemType === 'sentence') {
      const arr = unresolvedMistakesBySentence.get(m.itemId) ?? [];
      arr.push(m);
      unresolvedMistakesBySentence.set(m.itemId, arr);
    }
  }

  const items: RevisionQueueItem[] = [];
  const seenNormalizedWords = new Set<string>();

  // Always process canonical 'word' entries before 'course_day' ('cw_*') entries so overlaps merge cleanly
  const orderedRows = [
    ...ctx.revisionRows.filter((r) => r.itemType === 'word'),
    ...ctx.revisionRows.filter((r) => r.itemType !== 'word'),
  ];

  for (const rev of orderedRows) {
    if (rev.status === 'suspended') continue;
    const isDueNow = rev.status === 'due' || rev.dueAt <= ctx.now;

    if (rev.itemType === 'word') {
      const word = ctx.wordsById.get(rev.itemId);
      if (!word) continue;
      if (seenNormalizedWords.has(word.normalizedHeadword)) continue;
      const prog = progressByKey.get(`word::${word.id}`);
      const isFav = ctx.favoriteWordIds.has(word.id);
      const isTech = isTechnicalWord(word, ctx.technicalCategoryIds);
      const primarySource: RevisionSourceModule = isTech ? 'technical-english' : 'vocabulary';
      const sourceModules: RevisionSourceModule[] = [primarySource];
      const sourceContexts: string[] = [
        isTech ? 'Technical English' : 'Vocabulary Explorer',
      ];

      const courseMatch = ctx.courseWordsByNorm.get(word.normalizedHeadword);
      if (courseMatch) {
        sourceModules.push('daily-course');
        sourceContexts.push(courseMatch.lessonTitles[0] ?? `Day ${courseMatch.dayNumbers[0]}`);
      }

      const examples = ctx.examplesByWordId.get(word.id) ?? [];
      const methods: RevisionMethod[] = isTech
        ? examples.length > 0
          ? ['technical_usage', 'bn_to_word', 'word_to_bn']
          : ['bn_to_word', 'word_to_bn']
        : examples.length > 0
          ? ['bn_to_word', 'word_to_bn', 'word_sentence_use']
          : ['bn_to_word', 'word_to_bn'];

      const learningState = resolveWordLearningState(
        prog,
        rev,
        isFav,
        rev.lapses > 0
      );

      let priorityScore = isDueNow ? 100 : 15;
      priorityScore += rev.lapses * 40;
      if (learningState === 'needs_review') priorityScore += 35;
      if (learningState === 'mastered') priorityScore -= 20;

      seenNormalizedWords.add(word.normalizedHeadword);
      items.push({
        revisionId: rev.id,
        itemType: rev.itemType,
        itemId: rev.itemId,
        normalizedKey: `word:${word.normalizedHeadword}`,
        primarySource,
        sourceModules,
        sourceContexts,
        learningState,
        title: word.headword,
        subtitleBn: word.primaryBanglaMeaning,
        partOfSpeech: word.partsOfSpeech[0],
        status: rev.status,
        intervalDays: rev.intervalDays,
        easeFactor: rev.easeFactor,
        repetitions: rev.repetitions,
        lapses: rev.lapses,
        dueAt: rev.dueAt,
        lastReviewedAt: rev.lastReviewedAt,
        unresolvedMistakesCount: 0,
        priorityScore,
        isDueNow,
        availableMethods: methods,
      });
    } else if (rev.itemType === 'spelling') {
      const word = ctx.wordsById.get(rev.itemId);
      if (!word) continue;
      const prog = progressByKey.get(`spelling::${word.id}`);
      const mistakes = unresolvedMistakesBySpellingWord.get(word.id) ?? [];
      const hasWordDuplicate = seenNormalizedWords.has(word.normalizedHeadword);

      // Avoid showing a duplicate word card unless spelling actually has a mistake / active lapse
      if (hasWordDuplicate && mistakes.length === 0 && rev.lapses === 0 && !prog?.savedForSpelling) {
        continue;
      }

      const learningState: RevisionLearningState =
        mistakes.length > 0 || rev.lapses > 0 || prog?.isDifficult
          ? 'needs_review'
          : prog?.masteryLevel === 'mastered' || rev.status === 'graduated'
            ? 'mastered'
            : 'practiced';

      let priorityScore = isDueNow ? 110 : 15;
      priorityScore += mistakes.length * 60 + rev.lapses * 35;

      items.push({
        revisionId: rev.id,
        itemType: 'spelling',
        itemId: word.id,
        normalizedKey: `spelling:${word.normalizedHeadword}`,
        primarySource: 'spelling',
        sourceModules: ['spelling'],
        sourceContexts: [
          mistakes.length > 0 ? 'Spelling Mistake Review' : 'Spelling Practice',
        ],
        learningState,
        title: word.headword,
        subtitleBn: word.primaryBanglaMeaning,
        partOfSpeech: word.partsOfSpeech[0],
        status: rev.status,
        intervalDays: rev.intervalDays,
        easeFactor: rev.easeFactor,
        repetitions: rev.repetitions,
        lapses: rev.lapses,
        dueAt: rev.dueAt,
        lastReviewedAt: rev.lastReviewedAt,
        unresolvedMistakesCount: mistakes.length,
        priorityScore,
        isDueNow,
        availableMethods:
          mistakes.length > 0
            ? ['fix_previous_mistake', 'spelling_review']
            : ['spelling_review'],
      });
    } else if (rev.itemType === 'grammar') {
      const lesson: GrammarLesson | undefined = GRAMMAR_LESSON_MAP.get(rev.itemId);
      if (!lesson || lesson.questions.length === 0) continue;
      const prog = progressByKey.get(`grammar::${lesson.id}`);
      const mistakes = unresolvedMistakesByGrammarLesson.get(lesson.id) ?? [];

      const learningState: RevisionLearningState =
        mistakes.length > 0 || rev.lapses > 0 || prog?.isDifficult
          ? 'needs_review'
          : prog?.masteryLevel === 'mastered' || rev.status === 'graduated'
            ? 'mastered'
            : prog?.lessonCompleted
              ? 'completed'
              : 'practiced';

      let priorityScore = isDueNow ? 105 : 20;
      priorityScore += mistakes.length * 55 + rev.lapses * 35;
      if (prog?.isDifficult) priorityScore += 25;

      items.push({
        revisionId: rev.id,
        itemType: 'grammar',
        itemId: lesson.id,
        normalizedKey: `grammar:${lesson.id}`,
        primarySource: 'grammar',
        sourceModules: ['grammar'],
        sourceContexts: [`Grammar: ${lesson.titleEn}`],
        learningState,
        title: lesson.titleEn,
        subtitleBn: lesson.titleBn,
        status: rev.status,
        intervalDays: rev.intervalDays,
        easeFactor: rev.easeFactor,
        repetitions: rev.repetitions,
        lapses: rev.lapses,
        dueAt: rev.dueAt,
        lastReviewedAt: rev.lastReviewedAt,
        unresolvedMistakesCount: mistakes.length,
        priorityScore,
        isDueNow,
        availableMethods:
          mistakes.length > 0 ? ['fix_previous_mistake', 'grammar_question'] : ['grammar_question'],
      });
    } else if (rev.itemType === 'sentence') {
      const ex = ctx.sentenceById.get(rev.itemId);
      if (!ex) continue;
      const prog = progressByKey.get(`sentence::${ex.id}`);
      const mistakes = unresolvedMistakesBySentence.get(ex.id) ?? [];

      const learningState: RevisionLearningState =
        mistakes.length > 0 || rev.lapses > 0 || prog?.isDifficult
          ? 'needs_review'
          : prog?.masteryLevel === 'mastered' || rev.status === 'graduated'
            ? 'mastered'
            : prog?.lessonCompleted
              ? 'completed'
              : 'practiced';

      let priorityScore = isDueNow ? 105 : 20;
      priorityScore += mistakes.length * 55 + rev.lapses * 35;

      items.push({
        revisionId: rev.id,
        itemType: 'sentence',
        itemId: ex.id,
        normalizedKey: `sentence:${ex.id}`,
        primarySource: 'sentence-building',
        sourceModules: ['sentence-building'],
        sourceContexts: [`Sentence Building · ${ex.grammarTopic}`],
        learningState,
        title: ex.english,
        subtitleBn: ex.bangla,
        status: rev.status,
        intervalDays: rev.intervalDays,
        easeFactor: rev.easeFactor,
        repetitions: rev.repetitions,
        lapses: rev.lapses,
        dueAt: rev.dueAt,
        lastReviewedAt: rev.lastReviewedAt,
        unresolvedMistakesCount: mistakes.length,
        priorityScore,
        isDueNow,
        availableMethods:
          mistakes.length > 0
            ? ['fix_previous_mistake', 'formula_recall']
            : ['formula_recall'],
      });
    } else if (rev.itemType === 'course_day') {
      if (rev.itemId.startsWith('cw_')) {
        const norm = rev.itemId.slice(3);
        if (seenNormalizedWords.has(norm)) continue;
        const entry = ctx.courseWordsByNorm.get(norm);
        if (!entry) continue;
        seenNormalizedWords.add(norm);

        const learningState: RevisionLearningState =
          rev.lapses > 0
            ? 'needs_review'
            : rev.status === 'graduated'
              ? 'mastered'
              : 'completed';

        const methods: RevisionMethod[] =
          entry.wordItem.examples.length > 0
            ? ['bn_to_word', 'word_to_bn', 'word_sentence_use']
            : ['bn_to_word', 'word_to_bn'];

        items.push({
          revisionId: rev.id,
          itemType: 'course_day',
          itemId: rev.itemId,
          normalizedKey: `word:${norm}`,
          primarySource: 'daily-course',
          sourceModules: ['daily-course'],
          sourceContexts: entry.lessonTitles,
          learningState,
          title: entry.wordItem.word,
          subtitleBn: entry.wordItem.banglaMeaning,
          partOfSpeech: entry.wordItem.partOfSpeech,
          status: rev.status,
          intervalDays: rev.intervalDays,
          easeFactor: rev.easeFactor,
          repetitions: rev.repetitions,
          lapses: rev.lapses,
          dueAt: rev.dueAt,
          lastReviewedAt: rev.lastReviewedAt,
          unresolvedMistakesCount: 0,
          priorityScore: (isDueNow ? 100 : 15) + rev.lapses * 35,
          isDueNow,
          availableMethods: methods,
        });
      } else if (rev.itemId.startsWith('cf_day_')) {
        const entry = ctx.courseFormulasById.get(rev.itemId);
        if (!entry) continue;
        items.push({
          revisionId: rev.id,
          itemType: 'course_day',
          itemId: rev.itemId,
          normalizedKey: `formula:${entry.formula.toLowerCase()}`,
          primarySource: 'daily-course',
          sourceModules: ['daily-course'],
          sourceContexts: [entry.lessonTitle],
          learningState:
            rev.lapses > 0 ? 'needs_review' : rev.status === 'graduated' ? 'mastered' : 'completed',
          title: entry.formula,
          subtitleBn: entry.meaningBn,
          status: rev.status,
          intervalDays: rev.intervalDays,
          easeFactor: rev.easeFactor,
          repetitions: rev.repetitions,
          lapses: rev.lapses,
          dueAt: rev.dueAt,
          lastReviewedAt: rev.lastReviewedAt,
          unresolvedMistakesCount: 0,
          priorityScore: (isDueNow ? 95 : 15) + rev.lapses * 35,
          isDueNow,
          availableMethods: ['formula_recall'],
        });
      } else if (rev.itemId.startsWith('cm_day_')) {
        const entry = ctx.courseMistakesById.get(rev.itemId);
        if (!entry) continue;
        items.push({
          revisionId: rev.id,
          itemType: 'course_day',
          itemId: rev.itemId,
          normalizedKey: `course_mistake:${rev.itemId}`,
          primarySource: 'daily-course',
          sourceModules: ['daily-course'],
          sourceContexts: [entry.lessonTitle],
          learningState: rev.lapses > 0 ? 'needs_review' : 'completed',
          title: entry.correctSentence,
          subtitleBn: entry.explanationBn,
          status: rev.status,
          intervalDays: rev.intervalDays,
          easeFactor: rev.easeFactor,
          repetitions: rev.repetitions,
          lapses: rev.lapses,
          dueAt: rev.dueAt,
          lastReviewedAt: rev.lastReviewedAt,
          unresolvedMistakesCount: rev.status === 'due' ? 1 : 0,
          priorityScore: (isDueNow ? 105 : 20) + rev.lapses * 40,
          isDueNow,
          availableMethods: ['fix_previous_mistake'],
        });
      } else if (rev.itemId.startsWith('ce_day_')) {
        const entry = ctx.courseExercisesById.get(rev.itemId);
        if (!entry) continue;
        const hasMistake = entry.isMistakeOrigin || rev.lapses > 0;
        items.push({
          revisionId: rev.id,
          itemType: 'course_day',
          itemId: rev.itemId,
          normalizedKey: `course_ex:${rev.itemId}`,
          primarySource: 'daily-course',
          sourceModules: ['daily-course'],
          sourceContexts: [entry.lessonTitle],
          learningState: hasMistake
            ? 'needs_review'
            : rev.status === 'graduated'
              ? 'mastered'
              : 'completed',
          title: entry.expectedAnswer,
          subtitleBn: entry.promptBn ?? entry.instructionBn,
          status: rev.status,
          intervalDays: rev.intervalDays,
          easeFactor: rev.easeFactor,
          repetitions: rev.repetitions,
          lapses: rev.lapses,
          dueAt: rev.dueAt,
          lastReviewedAt: rev.lastReviewedAt,
          unresolvedMistakesCount: hasMistake && rev.status === 'due' ? 1 : 0,
          priorityScore: (isDueNow ? 98 : 18) + (hasMistake ? 45 : 0) + rev.lapses * 35,
          isDueNow,
          availableMethods: entry.incorrectSentence
            ? ['fix_previous_mistake']
            : ['formula_recall'],
        });
      }
    }
  }

  items.sort((a, b) => {
    if (b.priorityScore !== a.priorityScore) {
      return b.priorityScore - a.priorityScore;
    }
    return a.dueAt - b.dueAt;
  });

  return items;
}

export async function getRevisionOverview(
  filter: RevisionQueueFilter,
  page: number = 1,
  pageSize: number = 12,
  userId: string = DEFAULT_LOCAL_USER_ID,
  options?: { skipSync?: boolean }
): Promise<{
  metrics: RevisionOverviewMetrics;
  items: RevisionQueueItem[];
  total: number;
  page: number;
  totalPages: number;
}> {
  if (!options?.skipSync) {
    await syncRevisionQueue(userId);
  }
  const ctx = await loadRevisionContext(userId);
  const allItems = buildQueueItems(ctx);

  const bySource: Record<RevisionSourceModule, number> = {
    'daily-course': 0,
    vocabulary: 0,
    grammar: 0,
    spelling: 0,
    'sentence-building': 0,
    'technical-english': 0,
  };

  let dueNowCount = 0;
  let scheduledCount = 0;
  let masteredCount = 0;
  let needsReviewCount = 0;

  for (const item of allItems) {
    for (const src of item.sourceModules) {
      bySource[src] += 1;
    }
    if (item.isDueNow) dueNowCount += 1;
    else scheduledCount += 1;

    if (item.learningState === 'mastered') masteredCount += 1;
    if (item.learningState === 'needs_review') needsReviewCount += 1;
  }

  const query = filter.searchQuery.trim().toLowerCase();
  const filtered = allItems.filter((item) => {
    if (filter.dueScope === 'due_now' && !item.isDueNow) {
      return false;
    }
    if (
      filter.sourceModule !== 'all' &&
      !item.sourceModules.includes(filter.sourceModule)
    ) {
      return false;
    }
    if (query) {
      const matchesTitle = item.title.toLowerCase().includes(query);
      const matchesSub = (item.subtitleBn ?? '').toLowerCase().includes(query);
      const matchesSrc = item.sourceContexts.some((c) => c.toLowerCase().includes(query));
      if (!matchesTitle && !matchesSub && !matchesSrc) {
        return false;
      }
    }
    return true;
  });

  const safeSize = Math.max(1, pageSize);
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / safeSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const offset = (safePage - 1) * safeSize;

  return {
    metrics: {
      totalCollectedCount: allItems.length,
      dueNowCount,
      scheduledCount,
      masteredCount,
      needsReviewCount,
      bySource,
    },
    items: filtered.slice(offset, offset + safeSize),
    total,
    page: safePage,
    totalPages,
  };
}

function buildWordCard(
  item: RevisionQueueItem,
  preferredMethod: RevisionMethod,
  ctx: LoadedRevisionContext
): RevisionPromptCard | null {
  const isDbWord = item.itemType === 'word';
  const dbWord = isDbWord ? ctx.wordsById.get(item.itemId) : undefined;
  const courseEntry = isDbWord
    ? ctx.courseWordsByNorm.get(dbWord?.normalizedHeadword ?? '')
    : ctx.courseWordsByNorm.get(item.itemId.slice(3));

  const headword = dbWord?.headword ?? courseEntry?.wordItem.word;
  const banglaMeaning =
    dbWord?.primaryBanglaMeaning ?? courseEntry?.wordItem.banglaMeaning;
  if (!headword || !banglaMeaning) {
    return null;
  }

  const meanings = dbWord ? ctx.meaningsByWordId.get(dbWord.id) ?? [] : [];
  const primaryMeaning = meanings[0];
  const examples = dbWord ? ctx.examplesByWordId.get(dbWord.id) ?? [] : [];
  const firstExampleEn =
    examples[0]?.sentence ?? courseEntry?.wordItem.examples[0]?.en;
  const firstExampleBn =
    examples[0]?.banglaTranslation ?? courseEntry?.wordItem.examples[0]?.bn;

  const explanationEn =
    primaryMeaning?.simpleDefinition ??
    primaryMeaning?.definition ??
    courseEntry?.wordItem.usageContextBn;
  const explanationBn =
    courseEntry?.wordItem.explanationBn ??
    (primaryMeaning
      ? `${primaryMeaning.partOfSpeech}: ${primaryMeaning.banglaMeanings.join(', ')}`
      : banglaMeaning);

  const sourceReference = item.sourceContexts.join(' · ');

  // Technical English term & real usage
  if (
    preferredMethod === 'technical_usage' &&
    item.primarySource === 'technical-english' &&
    firstExampleEn &&
    firstExampleEn.toLowerCase().includes(headword.toLowerCase())
  ) {
    const blanked = firstExampleEn.replace(
      new RegExp(`\\b${headword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'),
      '______'
    );
    return {
      cardId: `${item.revisionId}::technical_usage`,
      queueItem: item,
      method: 'technical_usage',
      methodLabelEn: 'Technical English Usage',
      methodLabelBn: 'টেকনিক্যাল ইংরেজি প্রয়োগ',
      instructionEn: 'Write the technical English term that completes this real usage context.',
      instructionBn: 'সংজ্ঞা ও বাস্তব বাক্যের শূন্যস্থান অনুযায়ী সঠিক টেকনিক্যাল ইংরেজি শব্দটি লিখুন।',
      promptEn: `${blanked}${primaryMeaning?.definition ? `\nDefinition: ${primaryMeaning.definition}` : ''}`,
      promptBn: `বাংলা অর্থ: ${banglaMeaning}`,
      contextNoteEn: sourceReference,
      audioText: headword,
      targetWord: headword,
      expectedAnswer: headword,
      acceptedAnswers: [headword],
      hintEn: `Starts with "${headword.slice(0, 2)}" (${headword.length} letters)`,
      hintBn: `শব্দটি "${headword.slice(0, 2)}" দিয়ে শুরু (${headword.length} অক্ষর)।`,
      explanationEn,
      explanationBn,
      exampleSentence: firstExampleEn,
      exampleBangla: firstExampleBn,
    };
  }

  // Method 2: Word -> Bangla meaning (real 4-choice quiz when authentic distractors exist)
  if (preferredMethod === 'word_to_bn') {
    const distractors = getWordDistractorPool(ctx, headword, banglaMeaning);
    if (distractors.length >= 3) {
      const choices = deterministicShuffle(
        [banglaMeaning, ...distractors.slice(0, 3)],
        `${item.revisionId}:w2b:${item.repetitions}`
      );
      return {
        cardId: `${item.revisionId}::word_to_bn`,
        queueItem: item,
        method: 'word_to_bn',
        methodLabelEn: 'English → Bangla Meaning',
        methodLabelBn: 'ইংরেজি থেকে বাংলা অর্থ',
        instructionEn: 'Choose the accurate Bangla meaning for this learned word.',
        instructionBn: 'এই শেখা শব্দটির সঠিক বাংলা অর্থ নির্বাচন করুন।',
        promptEn: headword,
        promptBn: item.partOfSpeech ? `Part of speech: ${item.partOfSpeech}` : undefined,
        contextNoteEn: sourceReference,
        audioText: headword,
        choices,
        targetWord: headword,
        expectedAnswer: banglaMeaning,
        acceptedAnswers: [banglaMeaning, ...(primaryMeaning?.banglaMeanings ?? [])],
        explanationEn,
        explanationBn,
        exampleSentence: firstExampleEn,
        exampleBangla: firstExampleBn,
      };
    }
  }

  // Method 3: Write a sentence using the learned word (when a real example sentence exists)
  if (preferredMethod === 'word_sentence_use' && firstExampleEn) {
    return {
      cardId: `${item.revisionId}::word_sentence_use`,
      queueItem: item,
      method: 'word_sentence_use',
      methodLabelEn: 'Write a Sentence',
      methodLabelBn: 'শেখা শব্দে বাক্য তৈরি',
      instructionEn: `Write a natural English sentence using "${headword}".`,
      instructionBn: `"${headword}" শব্দটি ব্যবহার করে একটি সঠিক ইংরেজি বাক্য লিখুন।`,
      promptEn: `Target word: ${headword}${item.partOfSpeech ? ` (${item.partOfSpeech})` : ''}`,
      promptBn: `অর্থ: ${banglaMeaning}`,
      contextNoteEn: sourceReference,
      audioText: headword,
      targetWord: headword,
      expectedAnswer: firstExampleEn,
      acceptedAnswers: [firstExampleEn],
      hintEn: `Use "${headword}" in a complete sentence with a subject and verb.`,
      hintBn: `Subject ও Verb-সহ একটি পূর্ণ বাক্যে "${headword}" প্রয়োগ করুন।`,
      explanationEn,
      explanationBn,
      exampleSentence: firstExampleEn,
      exampleBangla: firstExampleBn,
      allowSelfReview: true,
    };
  }

  // Method 1 (Default): Bangla meaning -> Write English word
  return {
    cardId: `${item.revisionId}::bn_to_word`,
    queueItem: item,
    method: 'bn_to_word',
    methodLabelEn: 'Bangla Meaning → English Word',
    methodLabelBn: 'বাংলা অর্থ থেকে ইংরেজি শব্দ',
    instructionEn: 'Write the English word that matches this Bangla meaning.',
    instructionBn: 'এই বাংলা অর্থের সাথে মিল রেখে সঠিক ইংরেজি শব্দটি লিখুন।',
    promptEn: item.partOfSpeech ? `Part of speech: ${item.partOfSpeech}` : undefined,
    promptBn: banglaMeaning,
    contextNoteEn: sourceReference,
    audioText: headword,
    targetWord: headword,
    expectedAnswer: headword,
    acceptedAnswers: [headword],
    hintEn: `Starts with "${headword[0] ?? ''}" · ${headword.length} letters`,
    hintBn: `"${headword[0] ?? ''}" দিয়ে শুরু · ${headword.length} অক্ষর`,
    explanationEn,
    explanationBn,
    exampleSentence: firstExampleEn,
    exampleBangla: firstExampleBn,
  };
}

function buildSpellingCard(
  item: RevisionQueueItem,
  ctx: LoadedRevisionContext
): RevisionPromptCard | null {
  const word = ctx.wordsById.get(item.itemId);
  if (!word) return null;
  const examples = ctx.examplesByWordId.get(word.id) ?? [];
  const unresolved = ctx.mistakesRows.filter(
    (m) => !m.resolved && m.itemType === 'spelling' && m.itemId === word.id
  );
  const latestMistake = unresolved.sort((a, b) => b.lastOccurredAt - a.lastOccurredAt)[0];
  const mistakeIds = unresolved.map((m) => m.id);

  if (latestMistake) {
    const wrongSample =
      latestMistake.userAnswer || generateRealisticMisspelling(word.headword).misspelled;
    return {
      cardId: `${item.revisionId}::spelling_mistake`,
      queueItem: item,
      method: 'fix_previous_mistake',
      methodLabelEn: 'Spelling Mistake Correction',
      methodLabelBn: 'বানান ভুল সংশোধন',
      instructionEn: 'Fix your previous spelling mistake and type the correct English word.',
      instructionBn: 'আগের ভুল বানানটি সংশোধন করে সঠিক ইংরেজি বানানটি লিখুন।',
      promptEn: `Previous attempt: "${wrongSample}"`,
      promptBn: `অর্থ: ${word.primaryBanglaMeaning}`,
      contextNoteEn: item.sourceContexts.join(' · '),
      audioText: word.headword,
      targetWord: word.headword,
      previousWrongAnswer: wrongSample,
      expectedAnswer: word.headword,
      acceptedAnswers: [word.headword],
      hintEn: `${word.headword.length} letters · starts with "${word.headword.slice(0, 2)}"`,
      hintBn: `${word.headword.length} অক্ষরের শব্দ, "${word.headword.slice(0, 2)}" দিয়ে শুরু।`,
      explanationEn: `Correct spelling is "${word.headword}".`,
      explanationBn: `সঠিক বানান হলো "${word.headword}" (${word.primaryBanglaMeaning})।`,
      exampleSentence: examples[0]?.sentence,
      exampleBangla: examples[0]?.banglaTranslation,
      mistakeIds,
    };
  }

  return {
    cardId: `${item.revisionId}::spelling_review`,
    queueItem: item,
    method: 'spelling_review',
    methodLabelEn: 'Spelling & Dictation Review',
    methodLabelBn: 'বানান ও উচ্চারণ অনুশীলন',
    instructionEn: 'Listen to the pronunciation or read the Bangla meaning, then spell the word accurately.',
    instructionBn: 'উচ্চারণ শুনে বা বাংলা অর্থ দেখে সঠিক ইংরেজি বানানটি লিখুন।',
    promptBn: word.primaryBanglaMeaning,
    contextNoteEn: item.sourceContexts.join(' · '),
    audioText: word.headword,
    targetWord: word.headword,
    expectedAnswer: word.headword,
    acceptedAnswers: [word.headword],
    hintEn: `${word.headword.length} letters · starts with "${word.headword[0] ?? ''}"`,
    hintBn: `"${word.headword[0] ?? ''}" দিয়ে শুরু, মোট ${word.headword.length} অক্ষর।`,
    explanationEn: `Exact spelling: ${word.headword}`,
    explanationBn: `সঠিক বানান: ${word.headword} (${word.primaryBanglaMeaning})`,
    exampleSentence: examples[0]?.sentence,
    exampleBangla: examples[0]?.banglaTranslation,
  };
}

function buildGrammarCard(
  item: RevisionQueueItem,
  ctx: LoadedRevisionContext
): RevisionPromptCard | null {
  const lesson = GRAMMAR_LESSON_MAP.get(item.itemId);
  if (!lesson || lesson.questions.length === 0) return null;

  const unresolvedMistakes = ctx.mistakesRows
    .filter((m) => {
      if (m.resolved || m.itemType !== 'grammar') return false;
      const qId = m.questionId ?? m.itemId;
      return m.topicId === lesson.id || GRAMMAR_QUESTION_MAP.get(qId)?.lessonId === lesson.id;
    })
    .sort((a, b) => b.lastOccurredAt - a.lastOccurredAt);

  const primaryMistake = unresolvedMistakes[0];
  let question: GrammarQuestion | undefined = primaryMistake
    ? GRAMMAR_QUESTION_MAP.get(primaryMistake.questionId ?? primaryMistake.itemId)
    : undefined;

  if (!question) {
    const idx = item.repetitions % lesson.questions.length;
    question = lesson.questions[idx] ?? lesson.questions[0];
  }
  if (!question) return null;

  const isCorrectionMode =
    Boolean(primaryMistake) ||
    question.mode === 'sentence_correction' ||
    question.mode === 'correct_mistake';

  const instructionEn = primaryMistake
    ? 'Review your previous mistake and write or choose the grammatically accurate answer.'
    : isCorrectionMode
      ? 'Identify and fix the grammatical mistake in this sentence.'
      : 'Apply the grammar rule you learned to answer this question.';

  const instructionBn = primaryMistake
    ? 'আগের ভুলটি সংশোধন করে ব্যাকরণ অনুযায়ী সঠিক উত্তর লিখুন বা নির্বাচন করুন।'
    : isCorrectionMode
      ? 'বাক্যটির ব্যাকরণগত ভুলটি খুঁজে বের করে সঠিক রূপ লিখুন।'
      : 'শেখা ব্যাকরণের নিয়ম প্রয়োগ করে নিচের প্রশ্নটির উত্তর দিন।';

  const combinedPromptEn = question.contextSentence
    ? `${question.promptEn}\nSentence: ${question.contextSentence}`
    : question.promptEn;

  return {
    cardId: `${item.revisionId}::${question.id}`,
    queueItem: item,
    method: primaryMistake ? 'fix_previous_mistake' : 'grammar_question',
    methodLabelEn: primaryMistake ? 'Grammar Mistake Review' : 'Grammar Rule Practice',
    methodLabelBn: primaryMistake ? 'ব্যাকরণ ভুল সংশোধন' : 'ব্যাকরণ নিয়ম অনুশীলন',
    instructionEn,
    instructionBn,
    promptEn: combinedPromptEn,
    promptBn: question.promptBn,
    contextNoteEn: isCorrectionMode && primaryMistake?.userAnswer
      ? `${lesson.titleEn} · Previous answer: "${primaryMistake.userAnswer}"`
      : lesson.titleEn,
    contextNoteBn: lesson.titleBn,
    audioText: question.correctAnswer,
    choices: question.options && question.options.length > 0 ? question.options : undefined,
    previousWrongAnswer: primaryMistake?.userAnswer,
    expectedAnswer: question.correctAnswer,
    acceptedAnswers: [question.correctAnswer, ...(question.acceptedAnswers ?? [])],
    hintEn: question.hintEn,
    hintBn: question.hintBn,
    explanationEn: question.explanationEn,
    explanationBn: question.explanationBn,
    exampleSentence: question.extraExample?.en ?? lesson.examples[0]?.en,
    exampleBangla: question.extraExample?.bn ?? lesson.examples[0]?.bn,
    mistakeIds: unresolvedMistakes
      .filter((m) => (m.questionId ?? m.itemId) === question.id)
      .map((m) => m.id),
    grammarQuestionId: question.id,
  };
}

function buildSentenceCard(
  item: RevisionQueueItem,
  ctx: LoadedRevisionContext
): RevisionPromptCard | null {
  const ex = ctx.sentenceById.get(item.itemId);
  if (!ex) return null;

  const unresolved = ctx.mistakesRows
    .filter((m) => !m.resolved && m.itemType === 'sentence' && m.itemId === ex.id)
    .sort((a, b) => b.lastOccurredAt - a.lastOccurredAt);
  const latestMistake = unresolved[0];

  return {
    cardId: `${item.revisionId}::sentence`,
    queueItem: item,
    method: latestMistake ? 'fix_previous_mistake' : 'formula_recall',
    methodLabelEn: latestMistake ? 'Correct Sentence Mistake' : 'Sentence Formula & Translation',
    methodLabelBn: latestMistake ? 'বাক্যের ভুল সংশোধন' : 'বাক্য গঠন ও ফর্মুলা অনুশীলন',
    instructionEn: latestMistake
      ? 'Revise this sentence accurately using the structure below.'
      : 'Write the natural English sentence using the learned structure.',
    instructionBn: latestMistake
      ? 'পূর্বের ভুল সংশোধন করে সঠিক ইংরেজি বাক্যটি লিখুন।'
      : 'শেখা বাক্যের গঠন অনুযায়ী সঠিক ইংরেজি বাক্যটি লিখুন।',
    promptEn: latestMistake?.userAnswer
      ? `Previous attempt: "${latestMistake.userAnswer}"\nStructure: ${ex.structure}`
      : `Structure: ${ex.structure}`,
    promptBn: ex.bangla,
    contextNoteEn: `${ex.grammarTopic} · ${item.sourceContexts.join(' · ')}`,
    audioText: ex.english,
    previousWrongAnswer: latestMistake?.userAnswer,
    expectedAnswer: ex.english,
    acceptedAnswers: [ex.english, ...ex.acceptedEnglish],
    hintBn: ex.hintBn,
    explanationEn: ex.explanationEn,
    explanationBn: ex.explanationBn,
    exampleSentence: ex.english,
    exampleBangla: ex.bangla,
    mistakeIds: unresolved.map((m) => m.id),
  };
}

function buildCourseDayCard(
  item: RevisionQueueItem,
  preferredMethod: RevisionMethod,
  ctx: LoadedRevisionContext
): RevisionPromptCard | null {
  if (item.itemId.startsWith('cw_')) {
    return buildWordCard(item, preferredMethod, ctx);
  }

  if (item.itemId.startsWith('cf_day_')) {
    const entry = ctx.courseFormulasById.get(item.itemId);
    if (!entry) return null;
    return {
      cardId: `${item.revisionId}::formula`,
      queueItem: item,
      method: 'formula_recall',
      methodLabelEn: 'Sentence Formula Recall',
      methodLabelBn: 'বাক্যের ফর্মুলা ও গঠন অনুশীলন',
      instructionEn: 'Apply this sentence formula to translate the Bangla sentence into English.',
      instructionBn: 'এই বাক্যের ফর্মুলা প্রয়োগ করে নিচের বাংলা বাক্যটির সঠিক ইংরেজি লিখুন।',
      promptEn: `Formula: ${entry.formula}`,
      promptBn: `${entry.sampleBangla}`,
      contextNoteEn: `${entry.lessonTitle} · ${entry.meaningBn}`,
      audioText: entry.sampleEnglish,
      expectedAnswer: entry.sampleEnglish,
      acceptedAnswers: entry.acceptedAnswers,
      hintBn: entry.usageNoteBn,
      explanationBn: `${entry.formula} — ${entry.usageNoteBn}`,
      exampleSentence: entry.sampleEnglish,
      exampleBangla: entry.sampleBangla,
      courseDayNumber: entry.dayNumber,
    };
  }

  if (item.itemId.startsWith('cm_day_')) {
    const entry = ctx.courseMistakesById.get(item.itemId);
    if (!entry) return null;
    return {
      cardId: `${item.revisionId}::cm`,
      queueItem: item,
      method: 'fix_previous_mistake',
      methodLabelEn: 'Correct Common Mistake',
      methodLabelBn: 'সাধারণ ভুল সংশোধন',
      instructionEn: 'Correct the broken English sentence from this lesson.',
      instructionBn: 'অধ্যায়টির এই ভুল বাক্যটি সংশোধন করে সঠিক ইংরেজি বাক্য লিখুন।',
      promptEn: `Incorrect: "${entry.wrongSentence}"`,
      contextNoteEn: entry.lessonTitle,
      audioText: entry.correctSentence,
      previousWrongAnswer: entry.wrongSentence,
      expectedAnswer: entry.correctSentence,
      acceptedAnswers: [entry.correctSentence],
      explanationBn: entry.explanationBn,
      exampleSentence: entry.correctSentence,
      courseDayNumber: entry.dayNumber,
    };
  }

  if (item.itemId.startsWith('ce_day_')) {
    const entry = ctx.courseExercisesById.get(item.itemId);
    if (!entry) return null;
    return {
      cardId: `${item.revisionId}::ce`,
      queueItem: item,
      method: entry.incorrectSentence || entry.isMistakeOrigin
        ? 'fix_previous_mistake'
        : 'formula_recall',
      methodLabelEn: entry.isMistakeOrigin ? 'Course Mistake Review' : 'Daily Course Practice Review',
      methodLabelBn: entry.isMistakeOrigin ? 'কোর্সের ভুল পুনরায় অনুশীলন' : 'দৈনিক কোর্স অনুশীলন',
      instructionEn: entry.instructionEn,
      instructionBn: entry.instructionBn,
      promptEn: entry.incorrectSentence
        ? `Incorrect: "${entry.incorrectSentence}"`
        : entry.previousWrongAnswer
          ? `${entry.promptEn ?? ''}\nPrevious attempt: "${entry.previousWrongAnswer}"`.trim()
          : entry.promptEn,
      promptBn: entry.promptBn,
      contextNoteEn: entry.lessonTitle,
      audioText: entry.expectedAnswer,
      previousWrongAnswer: entry.previousWrongAnswer ?? entry.incorrectSentence,
      expectedAnswer: entry.expectedAnswer,
      acceptedAnswers: [entry.expectedAnswer, ...entry.acceptedAnswers],
      hintBn: entry.hintBn,
      explanationBn: entry.explanationBn,
      exampleSentence: entry.expectedAnswer,
      courseDayNumber: entry.dayNumber,
      courseExerciseId: entry.id,
    };
  }

  return null;
}

export async function buildRevisionSession(
  options: {
    sourceModule?: RevisionSourceModule | 'all';
    dueScope?: 'due_now' | 'all_learned';
    sessionSize?: number;
    focusRevisionId?: string;
  } = {},
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<RevisionPromptCard[]> {
  await syncRevisionQueue(userId);
  const ctx = await loadRevisionContext(userId);
  const allItems = buildQueueItems(ctx);

  const dueScope = options.dueScope ?? 'due_now';
  const sourceModule = options.sourceModule ?? 'all';
  const limit = Math.max(1, Math.min(30, options.sessionSize ?? 10));

  let candidates = allItems.filter((item) => {
    if (options.focusRevisionId) {
      return item.revisionId === options.focusRevisionId;
    }
    if (dueScope === 'due_now' && !item.isDueNow) {
      return false;
    }
    if (sourceModule !== 'all' && !item.sourceModules.includes(sourceModule)) {
      return false;
    }
    return true;
  });

  // Fallback for manual study: if user selected due_now and everything is caught up, return empty (UI shows "Practice All Learned Material" button cleanly)
  if (candidates.length === 0) {
    return [];
  }

  // Ensure authentic Bangla distractors are available for word_to_bn MCQ even if user has learned only 1-2 words
  const learnedWordCount = ctx.wordsById.size + ctx.courseWordsByNorm.size;
  if (learnedWordCount > 0 && learnedWordCount < 4) {
    const sampleWords = await db.words.limit(12).toArray();
    ctx.extraBanglaDistractors = sampleWords
      .map((w) => w.primaryBanglaMeaning?.trim())
      .filter((m): m is string => Boolean(m));
  }

  // Keep variety across modules & methods in a session
  const cards: RevisionPromptCard[] = [];
  let wordMethodIndex = 0;
  const wordCycle: RevisionMethod[] = ['bn_to_word', 'word_to_bn', 'word_sentence_use'];

  for (const item of candidates) {
    if (cards.length >= limit) break;

    let card: RevisionPromptCard | null = null;
    if (item.itemType === 'word' || (item.itemType === 'course_day' && item.itemId.startsWith('cw_'))) {
      let preferred: RevisionMethod;
      if (item.primarySource === 'technical-english' && item.availableMethods.includes('technical_usage')) {
        preferred =
          wordMethodIndex % 2 === 0
            ? 'technical_usage'
            : item.availableMethods[wordMethodIndex % item.availableMethods.length] ?? 'bn_to_word';
      } else {
        const candidateMethod = wordCycle[wordMethodIndex % wordCycle.length]!;
        preferred = item.availableMethods.includes(candidateMethod)
          ? candidateMethod
          : item.availableMethods[0] ?? 'bn_to_word';
      }
      wordMethodIndex += 1;
      card =
        item.itemType === 'word'
          ? buildWordCard(item, preferred, ctx)
          : buildCourseDayCard(item, preferred, ctx);
    } else if (item.itemType === 'spelling') {
      card = buildSpellingCard(item, ctx);
    } else if (item.itemType === 'grammar') {
      card = buildGrammarCard(item, ctx);
    } else if (item.itemType === 'sentence') {
      card = buildSentenceCard(item, ctx);
    } else if (item.itemType === 'course_day') {
      card = buildCourseDayCard(item, item.availableMethods[0] ?? 'formula_recall', ctx);
    }

    if (card) {
      cards.push(card);
    }
  }

  return cards;
}

export { evaluateRevisionAnswer };

export async function recordRevisionAttempt(
  card: RevisionPromptCard,
  rawUserAnswer: string,
  options: {
    ratingOverride?: RevisionRating;
    isSkipped?: boolean;
    selfReviewAcceptOverride?: boolean;
  } = {},
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<RevisionEvaluationResult> {
  const evaluated = evaluateRevisionAnswer(card, rawUserAnswer);
  if (options.isSkipped) {
    return evaluated;
  }

  const effectiveCorrect =
    options.selfReviewAcceptOverride !== undefined
      ? options.selfReviewAcceptOverride
      : evaluated.isCorrect;

  const rating: RevisionRating =
    options.ratingOverride ??
    (effectiveCorrect
      ? card.queueItem.lapses > 0
        ? 'hard'
        : 'good'
      : 'again');

  const now = Date.now();
  const schedule = computeNextRevisionSchedule(
    {
      intervalDays: card.queueItem.intervalDays,
      easeFactor: card.queueItem.easeFactor,
      repetitions: card.queueItem.repetitions,
      lapses: card.queueItem.lapses,
      status: card.queueItem.status,
    },
    rating,
    now
  );

  await db.transaction('rw', [db.revision, db.mistakes, db.userProgress], async () => {
    const existingRev = await db.revision
      .where('[userId+itemType+itemId]')
      .equals([userId, card.queueItem.itemType, card.queueItem.itemId])
      .first();

    const updatedSchedule = existingRev
      ? computeNextRevisionSchedule(existingRev, rating, now)
      : schedule;

    await db.revision.put({
      id: existingRev?.id ?? card.queueItem.revisionId ?? generateId('rev'),
      userId,
      itemType: card.queueItem.itemType,
      itemId: card.queueItem.itemId,
      intervalDays: updatedSchedule.intervalDays,
      easeFactor: updatedSchedule.easeFactor,
      repetitions: updatedSchedule.repetitions,
      lapses: updatedSchedule.lapses,
      status: updatedSchedule.status,
      dueAt: updatedSchedule.dueAt,
      lastReviewedAt: now,
      updatedAt: now,
      syncStatus: 'local',
    });

    // Sync underlying mistakes cleanly
    if (card.mistakeIds && card.mistakeIds.length > 0) {
      const existingMistakes = await db.mistakes.bulkGet([...card.mistakeIds]);
      for (const m of existingMistakes) {
        if (!m) continue;
        await db.mistakes.put({
          ...m,
          resolved: effectiveCorrect,
          errorCount: effectiveCorrect ? m.errorCount : m.errorCount + 1,
          userAnswer: effectiveCorrect ? m.userAnswer : rawUserAnswer.trim() || m.userAnswer,
          lastOccurredAt: now,
          syncStatus: 'local',
        });
      }
    } else if (!effectiveCorrect) {
      // Record mistake for spelling, grammar, or sentence if none was open yet
      const mistakeItemType =
        card.queueItem.itemType === 'spelling' ||
        card.queueItem.itemType === 'grammar' ||
        card.queueItem.itemType === 'sentence'
          ? card.queueItem.itemType
          : null;

      if (mistakeItemType) {
        const lookupId =
          mistakeItemType === 'grammar' && card.grammarQuestionId
            ? card.grammarQuestionId
            : card.queueItem.itemId;
        const existingM = await db.mistakes
          .where('[userId+itemType+itemId]')
          .equals([userId, mistakeItemType, lookupId])
          .first();

        if (existingM) {
          await db.mistakes.put({
            ...existingM,
            resolved: false,
            errorCount: existingM.errorCount + 1,
            userAnswer: rawUserAnswer.trim(),
            lastOccurredAt: now,
            syncStatus: 'local',
          });
        } else {
          await db.mistakes.add({
            id: generateId('rmist'),
            userId,
            module: card.queueItem.primarySource,
            itemType: mistakeItemType,
            itemId: lookupId,
            questionId: card.grammarQuestionId,
            topicId: mistakeItemType === 'grammar' ? card.queueItem.itemId : undefined,
            prompt: card.promptBn ?? card.promptEn ?? card.instructionEn,
            userAnswer: rawUserAnswer.trim(),
            expectedAnswer: card.expectedAnswer,
            explanationEn: card.explanationEn,
            explanationBn: card.explanationBn,
            errorCount: 1,
            resolved: false,
            lastOccurredAt: now,
            createdAt: now,
            syncStatus: 'local',
          });
        }
      }
    }

    // Update practice counters in userProgress if applicable (never overwrite lessonCompleted)
    if (
      card.queueItem.itemType === 'word' ||
      card.queueItem.itemType === 'spelling' ||
      card.queueItem.itemType === 'grammar' ||
      card.queueItem.itemType === 'sentence'
    ) {
      const existingProg = await db.userProgress
        .where('[userId+itemType+itemId]')
        .equals([userId, card.queueItem.itemType, card.queueItem.itemId])
        .first();

      if (existingProg) {
        const nextAttempts = existingProg.attemptsCount + 1;
        const nextCorrect = existingProg.correctCount + (effectiveCorrect ? 1 : 0);
        const nextIncorrect = existingProg.incorrectCount + (effectiveCorrect ? 0 : 1);
        const nextStreak = effectiveCorrect ? existingProg.streakCount + 1 : 0;
        const nextScore = effectiveCorrect
          ? Math.min(100, existingProg.masteryScore + 10)
          : Math.max(10, existingProg.masteryScore - 15);
        await db.userProgress.put({
          ...existingProg,
          attemptsCount: nextAttempts,
          correctCount: nextCorrect,
          incorrectCount: nextIncorrect,
          streakCount: nextStreak,
          masteryScore: nextScore,
          masteryLevel:
            nextScore >= 85 && nextStreak >= 3
              ? 'mastered'
              : nextScore >= 60
                ? 'familiar'
                : 'learning',
          isDifficult: effectiveCorrect
            ? existingProg.isDifficult && nextIncorrect > nextCorrect
            : true,
          lastPracticedAt: now,
          nextReviewAt: updatedSchedule.dueAt,
          updatedAt: now,
          syncStatus: 'local',
        });
      }
    }
  });

  const guidance = formatIntervalGuidance(schedule, !effectiveCorrect);
  return {
    ...evaluated,
    status: effectiveCorrect ? 'correct' : 'incorrect',
    isCorrect: effectiveCorrect,
    isSelfReviewed: options.selfReviewAcceptOverride !== undefined,
    feedbackTitleEn:
      options.selfReviewAcceptOverride === true
        ? 'Confirmed & scheduled for spaced review'
        : options.selfReviewAcceptOverride === false
          ? 'Marked for extra review'
          : evaluated.feedbackTitleEn,
    feedbackTitleBn:
      options.selfReviewAcceptOverride === true
        ? 'সঠিক হিসেবে নিশ্চিত হয়েছে — পরবর্তী রিভিশন নির্ধারিত'
        : options.selfReviewAcceptOverride === false
          ? 'আরও অনুশীলনের জন্য চিহ্নিত হয়েছে'
          : evaluated.feedbackTitleBn,
    reviewGuidanceEn: guidance.en,
    reviewGuidanceBn: guidance.bn,
    nextIntervalDays: schedule.intervalDays,
    nextDueAt: schedule.dueAt,
    nextStatus: schedule.status,
  };
}

export async function adjustLastRevisionRating(
  card: RevisionPromptCard,
  rating: RevisionRating,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<{ intervalDays: number; dueAt: number; status: RevisionRecord['status'] }> {
  const now = Date.now();
  let computed = computeNextRevisionSchedule(
    {
      intervalDays: card.queueItem.intervalDays,
      easeFactor: card.queueItem.easeFactor,
      repetitions: card.queueItem.repetitions,
      lapses: card.queueItem.lapses,
      status: card.queueItem.status,
    },
    rating,
    now
  );

  await db.transaction('rw', db.revision, async () => {
    const existingRev = await db.revision
      .where('[userId+itemType+itemId]')
      .equals([userId, card.queueItem.itemType, card.queueItem.itemId])
      .first();

    computed = computeNextRevisionSchedule(
      {
        intervalDays: card.queueItem.intervalDays,
        easeFactor: card.queueItem.easeFactor,
        repetitions: card.queueItem.repetitions,
        lapses: card.queueItem.lapses,
        status: card.queueItem.status,
      },
      rating,
      now
    );

    await db.revision.put({
      id: existingRev?.id ?? card.queueItem.revisionId ?? generateId('rev'),
      userId,
      itemType: card.queueItem.itemType,
      itemId: card.queueItem.itemId,
      intervalDays: computed.intervalDays,
      easeFactor: computed.easeFactor,
      repetitions: computed.repetitions,
      lapses: computed.lapses,
      status: computed.status,
      dueAt: computed.dueAt,
      lastReviewedAt: now,
      updatedAt: now,
      syncStatus: 'local',
    });
  });

  return {
    intervalDays: computed.intervalDays,
    dueAt: computed.dueAt,
    status: computed.status,
  };
}

export async function recordRevisionSessionCompleted(
  sessionStartedAt: number,
  attempts: readonly { itemId: string; isCorrect: boolean }[],
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<void> {
  if (attempts.length === 0) return;

  const now = Date.now();
  const correct = attempts.filter((a) => a.isCorrect).length;
  const accuracy = Math.round((correct / attempts.length) * 100);
  const durationSeconds = Math.max(
    15,
    Math.min(3600, Math.round((now - sessionStartedAt) / 1000))
  );
  const dateKey = getLocalDateKey(new Date(now));

  await db.transaction('rw', [db.practiceHistory, db.dailyActivities], async () => {
    await db.practiceHistory.add({
      id: generateId('hist_rev'),
      userId,
      module: 'revision',
      sessionStartedAt,
      sessionEndedAt: now,
      durationSeconds,
      questionsAttempted: attempts.length,
      questionsCorrect: correct,
      accuracyPercent: accuracy,
      itemIds: attempts.map((a) => a.itemId),
      practiceScope: 'Smart Revision',
      syncStatus: 'local',
    });

    const existingActivity = await db.dailyActivities
      .where('[userId+dateKey+activityId]')
      .equals([userId, dateKey, 'daily-revision'])
      .first();

    if (existingActivity) {
      await db.dailyActivities.put({
        ...existingActivity,
        completed: true,
        completedAt: now,
        updatedAt: now,
        syncStatus: 'local',
      });
    } else {
      await db.dailyActivities.add({
        id: generateId('act'),
        userId,
        dateKey,
        activityId: 'daily-revision',
        title: 'Smart Revision',
        estimatedMinutes: 10,
        completed: true,
        completedAt: now,
        updatedAt: now,
        syncStatus: 'local',
      });
    }
  });
}
