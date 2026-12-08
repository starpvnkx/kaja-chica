import { useCallback } from 'react';

import { db } from '@/db/client';
import { type ThemePreference, useSettingsStore } from '@/stores/settingsStore';

export function useSetThemePreference(): (preference: ThemePreference) => void {
  const persistTheme = useSettingsStore((state) => state.setThemePreference);

  return useCallback(
    (preference: ThemePreference) => {
      persistTheme(db, preference);
    },
    [persistTheme],
  );
}
