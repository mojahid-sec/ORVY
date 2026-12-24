import type { FeatureModuleDescriptor } from './types.ts';

export * from './types.ts';

export const LEARNING_MODULES: readonly FeatureModuleDescriptor[] = [
  {
    id: 'dashboard',
    title: 'Dashboard',
    routePath: '/dashboard',
    description: 'Personal overview, daily study targets, and quick-resume shortcuts.',
  },
  {
    id: 'daily-course',
    title: 'Daily English Course',
    routePath: '/daily-course',
    description: 'Day-by-day progressive English sentence building from Day 1.',
  },
  {
    id: 'vocabulary',
    title: 'Vocabulary',
    routePath: '/vocabulary',
    description: 'Normalized dictionary, multi-meaning exploration, word forms, and examples.',
  },
  {
    id: 'spelling',
    title: 'Spelling',
    routePath: '/spelling',
    description: 'Orthography drills, dictation practice, and commonly confused words.',
  },
  {
    id: 'grammar',
    title: 'Grammar',
    routePath: '/grammar',
    description: 'Structured bilingual grammar lessons, 8 practice modes, Smart Revision, and mistake tracking.',
  },
  {
    id: 'sentence-building',
    title: 'Sentence Building',
    routePath: '/sentence-building',
    description: 'Clause composition, collocation assembly, and sentence structure drills.',
  },
  {
    id: 'sentence',
    title: 'Sentence',
    routePath: '/sentence',
    description: '400 everyday English sentences with Bangla meanings and reading checklist.',
  },
  {
    id: 'technical-english',
    title: 'Technical English',
    routePath: '/technical-english',
    description: 'Engineering, scientific, and professional terminology tracks.',
  },
  {
    id: 'games',
    title: 'Games',
    routePath: '/games',
    description: 'Timed recall challenges and interactive word-building exercises.',
  },
  {
    id: 'notebook',
    title: 'Notebook',
    routePath: '/notebook',
    description: 'Personal study notes, pinned expressions, and custom word annotations.',
  },
  {
    id: 'revision',
    title: 'Revision',
    routePath: '/revision',
    description: 'Spaced-repetition review queue and targeted mistake reinforcement.',
  },
  {
    id: 'progress',
    title: 'Progress',
    routePath: '/progress',
    description: 'Mastery metrics, practice history logs, and mistake analytics.',
  },
  {
    id: 'settings',
    title: 'Settings',
    routePath: '/settings',
    description: 'Study goals, accent preferences, dataset import/export, and backup controls.',
  },
];
