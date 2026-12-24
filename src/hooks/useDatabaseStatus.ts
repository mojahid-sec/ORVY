import { useEffect, useState } from 'react';
import { type DatabaseHealthReport, initializeDatabase } from '@/src/database/index.ts';

export interface DatabaseStatusState {
  loading: boolean;
  report: DatabaseHealthReport | null;
}

export function useDatabaseStatus(): DatabaseStatusState {
  const [state, setState] = useState<DatabaseStatusState>({
    loading: true,
    report: null,
  });

  useEffect(() => {
    let active = true;

    void initializeDatabase().then((report) => {
      if (active) {
        setState({ loading: false, report });
      }
    });

    return () => {
      active = false;
    };
  }, []);

  return state;
}
