import type { DailyCourseLesson } from '@/src/types/index.ts';
import { STAGE_1A_LESSONS } from './stage1a.ts';
import { STAGE_1B_LESSONS } from './stage1b.ts';

export const STAGE_1_LESSONS: readonly DailyCourseLesson[] = [
  ...STAGE_1A_LESSONS,
  ...STAGE_1B_LESSONS,
];
