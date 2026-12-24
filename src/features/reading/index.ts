import type { FeatureModuleDescriptor } from '../types.ts';

export const readingFeature: FeatureModuleDescriptor = {
  id: 'reading',
  title: 'Reading',
  routePath: '/reading',
  description: 'Leveled articles, inline vocabulary lookup, and comprehension checks.',
};

export * from './ReadingPracticeView.tsx';
export * from './services/reading.service.ts';
export * from './services/readingDataset.service.ts';
