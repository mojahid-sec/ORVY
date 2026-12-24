import { useEffect } from 'react';
import { recordModuleAccess } from '@/src/features/dashboard/index.ts';
import { GrammarPracticeView } from '@/src/features/grammar/index.ts';

export function GrammarPage() {
  useEffect(() => {
    void recordModuleAccess('grammar', 'Grammar', '/grammar');
  }, []);

  return <GrammarPracticeView />;
}
