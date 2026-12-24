import type { FeatureModuleDescriptor } from '../types.ts';

export const spellingFeature: FeatureModuleDescriptor = {
  id: 'spelling',
  title: 'Spelling',
  routePath: '/spelling',
  description: 'Orthography drills, dictation practice, and commonly confused words.',
};

export * from './SpellingPracticeView.tsx';
export * from './components/SpellingDataManagementSection.tsx';
export * from './hooks/useSpellingWorkspace.ts';
export * from './services/spelling.service.ts';
