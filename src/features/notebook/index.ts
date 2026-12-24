import type { FeatureModuleDescriptor } from '../types.ts';

export const notebookFeature: FeatureModuleDescriptor = {
  id: 'notebook',
  title: 'Notebook',
  routePath: '/notebook',
  description: 'Personal study notes, pinned expressions, and custom word annotations.',
};

export * from './NotebookView.tsx';
