import { useColorScheme } from 'nativewind';

import { type ThemePreference, useSettingsStore } from '@/stores/settingsStore';

export interface AppTheme {
  readonly isDark: boolean;
  readonly resolvedScheme: 'dark' | 'light';
  readonly themePreference: ThemePreference;
}

export function useAppTheme(): AppTheme {
  const { colorScheme } = useColorScheme();
  const themePreference = useSettingsStore((state) => state.themePreference);

  const resolvedScheme: 'dark' | 'light' =
    themePreference === 'system' ? (colorScheme === 'light' ? 'light' : 'dark') : themePreference;

  return {
    isDark: resolvedScheme === 'dark',
    resolvedScheme,
    themePreference,
  };
}
