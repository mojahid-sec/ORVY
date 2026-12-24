import type { DailyCourseLesson } from '@/src/types/index.ts';
import { STAGE_4A_LESSONS } from './stage4a.ts';
import { STAGE_4B_LESSONS } from './stage4b.ts';

export const STAGE_4_LESSONS: readonly DailyCourseLesson[] = [
  ...STAGE_4A_LESSONS,
  ...STAGE_4B_LESSONS,
];
