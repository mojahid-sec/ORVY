import type { DailyCourseLesson } from '@/src/types/index.ts';
import { STAGE_5A_LESSONS } from './stage5a.ts';
import { STAGE_5B_LESSONS } from './stage5b.ts';

export const STAGE_5_LESSONS: readonly DailyCourseLesson[] = [
  ...STAGE_5A_LESSONS,
  ...STAGE_5B_LESSONS,
];
