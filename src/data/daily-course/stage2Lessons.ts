import type { DailyCourseLesson } from '@/src/types/index.ts';
import { STAGE_2A_LESSONS } from './stage2a.ts';
import { STAGE_2B_LESSONS } from './stage2b.ts';

export const STAGE_2_LESSONS: readonly DailyCourseLesson[] = [
  ...STAGE_2A_LESSONS,
  ...STAGE_2B_LESSONS,
];
