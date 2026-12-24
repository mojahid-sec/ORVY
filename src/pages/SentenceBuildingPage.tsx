import { useEffect } from 'react';
import { recordModuleAccess } from '@/src/features/dashboard/index.ts';
import { SentenceBuildingView } from '@/src/features/sentence-building/index.ts';

export function SentenceBuildingPage() {
  useEffect(() => {
    void recordModuleAccess('sentence-building', 'Sentence Building', '/sentence-building');
  }, []);

  return <SentenceBuildingView />;
}
