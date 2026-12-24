import type { LearningModule } from '@/src/types/index.ts';

export interface FeatureModuleDescriptor {
  id: LearningModule;
  title: string;
  routePath: string;
  description: string;
}
