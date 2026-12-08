import { colorScheme } from 'nativewind';
import { create } from 'zustand';

import type { Db } from '@/db/client';
import { settingsRepository } from '@/db/repositories/settingsRepository';

export type ThemePreference = 'dark' | 'light' | 'system';

export const THEME_SETTING_KEY = 'theme';

function isThemePreference(value: string | undefined): value is ThemePreference {
  return value === 'dark' || value === 'light' || value === 'system';
}

function applyColorScheme(preference: ThemePreference): void {
  try {
    colorScheme.set(preference);
  } catch {
    // Safe fallback in headless test environments
  }
}

export interface SettingsStoreState {
  readonly themePreference: ThemePreference;
  readonly hydrated: boolean;
  readonly hydrate: (db: Db) => void;
  readonly setThemePreference: (db: Db, preference: ThemePreference) => void;
}

export const useSettingsStore = create<SettingsStoreState>((set) => ({
  themePreference: 'dark',
  hydrated: false,

  hydrate: (db) => {
    const saved = settingsRepository.get(db, THEME_SETTING_KEY);
    const preference: ThemePreference = isThemePreference(saved) ? saved : 'dark';
    applyColorScheme(preference);
    set({ themePreference: preference, hydrated: true });
  },

  setThemePreference: (db, preference) => {
    settingsRepository.set(db, THEME_SETTING_KEY, preference);
    applyColorScheme(preference);
    set({ themePreference: preference });
  },
}));
