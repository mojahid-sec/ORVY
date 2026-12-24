import type { FeatureModuleDescriptor } from '../types.ts';

export const listeningFeature: FeatureModuleDescriptor = {
  id: 'listening',
  title: 'Listening',
  routePath: '/listening',
  description: 'Audio comprehension sets, accent exposure, and transcript review.',
};

export * from './ListeningPracticeView.tsx';
export * from './hooks/useListeningLibrary.ts';
export * from './hooks/useListeningPractice.ts';
export * from './services/listening.service.ts';
export * from './services/listeningDataset.service.ts';

