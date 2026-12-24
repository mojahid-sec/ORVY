import type { FeatureModuleDescriptor } from '../types.ts';

export const gamesFeature: FeatureModuleDescriptor = {
  id: 'games',
  title: 'Games',
  routePath: '/games',
  description: 'Speaking-first interactive English games and active recall challenges.',
};

export * from './GamesView.tsx';
