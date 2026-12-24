import { useEffect } from 'react';
import { recordModuleAccess } from '@/src/features/dashboard/index.ts';
import { RevisionView } from '@/src/features/revision/index.ts';

export function RevisionPage() {
  useEffect(() => {
    void recordModuleAccess('revision', 'Smart Revision', '/revision');
  }, []);

  return <RevisionView />;
}
