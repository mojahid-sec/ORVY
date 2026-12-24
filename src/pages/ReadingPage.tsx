import { useEffect } from 'react';
import { recordModuleAccess } from '@/src/features/dashboard/index.ts';
import { ReadingPracticeView } from '@/src/features/reading/index.ts';

export function ReadingPage() {
  useEffect(() => {
    void recordModuleAccess('reading', 'Reading', '/reading');
  }, []);

  return <ReadingPracticeView />;
}
