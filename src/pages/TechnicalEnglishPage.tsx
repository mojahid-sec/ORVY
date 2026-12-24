import { useEffect } from 'react';
import { recordModuleAccess } from '@/src/features/dashboard/index.ts';
import { TechnicalBuildingView } from '@/src/features/technical-english/index.ts';

export function TechnicalEnglishPage() {
  useEffect(() => {
    void recordModuleAccess('technical-english', 'Technical English', '/technical-english');
  }, []);

  return <TechnicalBuildingView />;
}
