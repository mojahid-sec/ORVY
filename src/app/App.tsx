import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { ErrorBoundary } from '@/src/components/index.ts';
import { hydrateAccessibilityPreferences } from '@/src/features/settings/services/settingsCenter.service.ts';
import { useDatabaseStatus, useTheme } from '@/src/hooks/index.ts';
import { router } from './routes.tsx';

export function App() {
  useDatabaseStatus();
  useTheme();

  useEffect(() => {
    hydrateAccessibilityPreferences();
  }, []);

  return (
    <ErrorBoundary>
      <RouterProvider router={router} />
    </ErrorBoundary>
  );
}

export default App;
