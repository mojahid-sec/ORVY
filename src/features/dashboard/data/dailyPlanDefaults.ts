import type { DailyPlanActivityItem } from '@/src/types/index.ts';

export const DEFAULT_DAILY_PLAN_ACTIVITIES: readonly DailyPlanActivityItem[] = [
  {
    id: 'daily-course',
    title: 'Daily English Course',
    estimatedMinutes: 20,
    module: 'daily-course',
    routePath: '/daily-course',
    description: 'Complete your next progressive Day-by-Day English sentence lesson and challenge.',
  },
  {
    id: 'daily-vocabulary',
    title: 'Vocabulary',
    estimatedMinutes: 15,
    module: 'vocabulary',
    routePath: '/vocabulary',
    description: 'Explore core word meanings, collocations, and contextual usage.',
  },
  {
    id: 'daily-spelling',
    title: 'Spelling Practice',
    estimatedMinutes: 10,
    module: 'spelling',
    routePath: '/spelling',
    description: 'Reinforce accurate word spelling and common orthographic patterns.',
  },
  {
    id: 'daily-revision',
    title: 'Smart Revision',
    estimatedMinutes: 10,
    module: 'revision',
    routePath: '/revision',
    description: 'Review scheduled items and resolve past practice mistakes.',
  },
  {
    id: 'daily-grammar',
    title: 'Grammar & Writing',
    estimatedMinutes: 15,
    module: 'grammar',
    routePath: '/grammar',
    description: 'Practice sentence structure, tense accuracy, and clear phrasing.',
  },
  {
    id: 'daily-sentence-building',
    title: 'Sentence Building',
    estimatedMinutes: 10,
    module: 'sentence-building',
    routePath: '/sentence-building',
    description: 'Construct practical Bangla-to-English sentences independently.',
  },
] as const;
