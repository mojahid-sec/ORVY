import type { FeatureModuleDescriptor } from '../types.ts';

export const grammarFeature: FeatureModuleDescriptor = {
  id: 'grammar',
  title: 'Grammar',
  routePath: '/grammar',
  description: 'Structured bilingual grammar lessons, 8 practice modes, Smart Revision, and mistake tracking.',
};

export * from './GrammarPracticeView.tsx';
export * from './hooks/useGrammarWorkspace.ts';
export * from './services/grammar.service.ts';
