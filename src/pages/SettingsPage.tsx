import { useEffect } from 'react';
import { recordModuleAccess } from '@/src/features/dashboard/index.ts';
import { SettingsView } from '@/src/features/settings/index.ts';

export function SettingsPage() {
  useEffect(() => {
    void recordModuleAccess('settings', 'Settings', '/settings');
  }, []);

  return <SettingsView />;
}
