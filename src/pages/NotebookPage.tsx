import { useEffect } from 'react';
import { recordModuleAccess } from '@/src/features/dashboard/index.ts';
import { NotebookView } from '@/src/features/notebook/index.ts';

export function NotebookPage() {
  useEffect(() => {
    void recordModuleAccess('notebook', 'My Notebook', '/notebook');
  }, []);

  return <NotebookView />;
}
