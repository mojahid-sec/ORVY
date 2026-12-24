import { useEffect } from 'react';
import { recordModuleAccess } from '@/src/features/dashboard/index.ts';
import { SpellingPracticeView } from '@/src/features/spelling/index.ts';

export function SpellingPage() {
  useEffect(() => {
    void recordModuleAccess('spelling', 'Spelling', '/spelling');
  }, []);

  return <SpellingPracticeView />;
}
