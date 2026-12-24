import { useEffect } from 'react';
import { recordModuleAccess } from '@/src/features/dashboard/index.ts';
import { SentenceView } from '@/src/features/sentence/index.ts';

export function SentencePage() {
  useEffect(() => {
    void recordModuleAccess('sentence', 'Sentence', '/sentence');
  }, []);

  return <SentenceView />;
}
