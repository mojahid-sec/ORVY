import type { FeatureModuleDescriptor } from '../types.ts';

export const sentenceBuildingFeature: FeatureModuleDescriptor = {
  id: 'sentence-building',
  title: 'Sentence Building',
  routePath: '/sentence-building',
  description: 'Clause composition, collocation assembly, and sentence structure drills.',
};

export * from './components/SentenceBuildingView.tsx';
export * from './hooks/useSentenceWorkspace.ts';
export * from './services/sentenceBuilding.service.ts';
export * from './services/sentenceEvaluator.ts';
