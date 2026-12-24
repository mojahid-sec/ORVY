import type { FeatureModuleDescriptor } from '../types.ts';

export const dailyCourseFeature: FeatureModuleDescriptor = {
  id: 'daily-course',
  title: 'Daily English Course',
  routePath: '/daily-course',
  description: 'Day-by-day progressive English sentence building from Day 1.',
};

export * from './DailyCourseView.tsx';
export * from './hooks/useDailyCourse.ts';
export * from './services/dailyCourse.service.ts';
export * from './services/dailyCourseEvaluator.ts';
