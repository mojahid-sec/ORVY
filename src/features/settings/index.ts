import type { FeatureModuleDescriptor } from '../types.ts';

export { SettingsView } from './SettingsView.tsx';

export const settingsFeature: FeatureModuleDescriptor = {
  id: 'settings',
  title: 'Settings',
  routePath: '/settings',
  description: 'Study goals, accent preferences, dataset import/export, and backup controls.',
};
