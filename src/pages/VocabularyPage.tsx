import { useEffect } from 'react';
import { recordModuleAccess } from '@/src/features/dashboard/index.ts';
import { VocabularyExplorerView } from '@/src/features/vocabulary/index.ts';

export function VocabularyPage() {
  useEffect(() => {
    void recordModuleAccess('vocabulary', 'Vocabulary', '/vocabulary');
  }, []);

  return <VocabularyExplorerView />;
}
