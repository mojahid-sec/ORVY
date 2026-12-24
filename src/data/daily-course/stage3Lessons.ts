import type { DailyCourseLesson } from '@/src/types/index.ts';
import { STAGE_3A_LESSONS } from './stage3a.ts';
import { STAGE_3B_LESSONS } from './stage3b.ts';

export const STAGE_3_LESSONS: readonly DailyCourseLesson[] = [
  ...STAGE_3A_LESSONS,
  ...STAGE_3B_LESSONS,
];
