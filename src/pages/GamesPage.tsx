import { useEffect } from 'react';
import { recordModuleAccess } from '@/src/features/dashboard/index.ts';
import { GamesView } from '@/src/features/games/index.ts';

export function GamesPage() {
  useEffect(() => {
    void recordModuleAccess('games', 'Games', '/games');
  }, []);

  return <GamesView />;
}
