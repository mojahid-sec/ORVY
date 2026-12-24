import type { FeatureModuleDescriptor } from '../types.ts';

export { VocabularyExplorerView } from './VocabularyExplorerView.tsx';

export const vocabularyFeature: FeatureModuleDescriptor = {
  id: 'vocabulary',
  title: 'Vocabulary',
  routePath: '/vocabulary',
  description: 'Normalized dictionary, multi-meaning exploration, word forms, and examples.',
};
