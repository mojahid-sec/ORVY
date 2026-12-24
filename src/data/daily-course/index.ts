import type {
  DailyCourseLesson,
  DailyCourseLessonMeta,
  DailyCourseStageId,
  DailyCourseStageInfo,
} from '@/src/types/index.ts';
import {
  DAILY_COURSE_METADATA,
  DAILY_COURSE_STAGES,
  TOTAL_DAILY_COURSE_DAYS,
} from './courseMetadata.ts';

export { DAILY_COURSE_METADATA, DAILY_COURSE_STAGES, TOTAL_DAILY_COURSE_DAYS };

const stageCache = new Map<DailyCourseStageId, readonly DailyCourseLesson[]>();
const stagePromises = new Map<DailyCourseStageId, Promise<readonly DailyCourseLesson[]>>();

export function getStageInfo(stageId: DailyCourseStageId): DailyCourseStageInfo | undefined {
  return DAILY_COURSE_STAGES.find((stage) => stage.id === stageId);
}

export function getDailyLessonMetaByNumber(
  dayNumber: number
): DailyCourseLessonMeta | undefined {
  return DAILY_COURSE_METADATA.find((meta) => meta.dayNumber === dayNumber);
}

export function getStageIdForDay(dayNumber: number): DailyCourseStageId {
  const clamped = Math.max(1, Math.min(TOTAL_DAILY_COURSE_DAYS, Math.floor(dayNumber)));
  return (Math.floor((clamped - 1) / 15) + 1) as DailyCourseStageId;
}

export async function loadStageLessons(
  stageId: DailyCourseStageId
): Promise<readonly DailyCourseLesson[]> {
  const cached = stageCache.get(stageId);
  if (cached) {
    return cached;
  }

  const inflight = stagePromises.get(stageId);
  if (inflight) {
    return inflight;
  }

  const loader = (async () => {
    try {
      let lessons: readonly DailyCourseLesson[];
      switch (stageId) {
        case 1: {
          const mod = await import('./stage1Lessons.ts');
          lessons = mod.STAGE_1_LESSONS;
          break;
        }
        case 2: {
          const mod = await import('./stage2Lessons.ts');
          lessons = mod.STAGE_2_LESSONS;
          break;
        }
        case 3: {
          const mod = await import('./stage3Lessons.ts');
          lessons = mod.STAGE_3_LESSONS;
          break;
        }
        case 4: {
          const mod = await import('./stage4Lessons.ts');
          lessons = mod.STAGE_4_LESSONS;
          break;
        }
        case 5: {
          const mod = await import('./stage5Lessons.ts');
          lessons = mod.STAGE_5_LESSONS;
          break;
        }
        case 6: {
          const mod = await import('./stage6Lessons.ts');
          lessons = mod.STAGE_6_LESSONS;
          break;
        }
      }
      stageCache.set(stageId, lessons);
      return lessons;
    } finally {
      stagePromises.delete(stageId);
    }
  })();

  stagePromises.set(stageId, loader);
  return loader;
}

export async function loadDailyLessonByNumber(
  dayNumber: number
): Promise<DailyCourseLesson | undefined> {
  if (dayNumber < 1 || dayNumber > TOTAL_DAILY_COURSE_DAYS) {
    return undefined;
  }
  const meta = getDailyLessonMetaByNumber(dayNumber);
  const stageId = meta?.stageId ?? getStageIdForDay(dayNumber);
  const lessons = await loadStageLessons(stageId);
  return lessons.find((lesson) => lesson.dayNumber === dayNumber);
}

export async function loadAllDailyLessons(): Promise<readonly DailyCourseLesson[]> {
  const stageIds: readonly DailyCourseStageId[] = [1, 2, 3, 4, 5, 6];
  const batches = await Promise.all(stageIds.map((id) => loadStageLessons(id)));
  return batches.flat();
}
