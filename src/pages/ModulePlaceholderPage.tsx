import { useEffect } from 'react';
import { ModulePlaceholder } from '@/src/components/index.ts';
import { recordModuleAccess } from '@/src/features/dashboard/index.ts';
import type { FeatureModuleDescriptor } from '@/src/features/index.ts';

export interface ModulePlaceholderPageProps {
  module: FeatureModuleDescriptor;
}

export function ModulePlaceholderPage({ module }: ModulePlaceholderPageProps) {
  useEffect(() => {
    void recordModuleAccess(module.id, module.title, module.routePath);
  }, [module.id, module.title, module.routePath]);

  return (
    <ModulePlaceholder
      title={module.title}
      description={module.description}
      routePath={module.routePath}
    />
  );
}
