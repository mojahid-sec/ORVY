import type { FeatureModuleDescriptor } from '../types.ts';

export { DashboardView } from './DashboardView.tsx';
export { recordModuleAccess } from './services/dashboard.service.ts';

export const dashboardFeature: FeatureModuleDescriptor = {
  id: 'dashboard',
  title: 'Dashboard',
  routePath: '/dashboard',
  description: 'Personal overview, daily study targets, and quick-resume shortcuts.',
};
