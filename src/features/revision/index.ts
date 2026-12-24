import type { FeatureModuleDescriptor } from '../types.ts';

export { RevisionView } from './RevisionView.tsx';

export const revisionFeature: FeatureModuleDescriptor = {
  id: 'revision',
  title: 'Revision',
  routePath: '/revision',
  description: 'Spaced-repetition review queue and targeted mistake reinforcement.',
};
