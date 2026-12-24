import type { DailyCourseLesson } from '@/src/types/index.ts';
import { STAGE_6A_LESSONS } from './stage6a.ts';
import { STAGE_6B_LESSONS } from './stage6b.ts';

export const STAGE_6_LESSONS: readonly DailyCourseLesson[] = [
  ...STAGE_6A_LESSONS,
  ...STAGE_6B_LESSONS,
];
