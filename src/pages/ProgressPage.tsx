import { useEffect } from 'react';
import { recordModuleAccess } from '@/src/features/dashboard/index.ts';
import { ProgressView } from '@/src/features/progress/index.ts';

export function ProgressPage() {
  useEffect(() => {
    void recordModuleAccess('progress', 'Progress', '/progress');
  }, []);

  return <ProgressView />;
}
