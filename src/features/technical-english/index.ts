import type { FeatureModuleDescriptor } from '../types.ts';

export const technicalEnglishFeature: FeatureModuleDescriptor = {
  id: 'technical-english',
  title: 'Technical English',
  routePath: '/technical-english',
  description: 'Engineering, scientific, and professional terminology tracks.',
};

export * from './components/TechnicalBuildingView.tsx';
export * from './hooks/useTechnicalWorkspace.ts';
export * from './services/technicalEnglish.service.ts';
