import { useEffect } from 'react';
import { recordModuleAccess } from '@/src/features/dashboard/index.ts';
import { ListeningPracticeView } from '@/src/features/listening/index.ts';

export function ListeningPage() {
  useEffect(() => {
    void recordModuleAccess('listening', 'Listening', '/listening');
  }, []);

  return <ListeningPracticeView />;
}
