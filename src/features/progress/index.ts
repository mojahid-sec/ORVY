import type { FeatureModuleDescriptor } from '../types.ts';

export const progressFeature: FeatureModuleDescriptor = {
  id: 'progress',
  title: 'Progress',
  routePath: '/progress',
  description: 'Mastery metrics, practice history logs, and mistake analytics.',
};

export * from './ProgressView.tsx';
export * from './services/progress.service.ts';
