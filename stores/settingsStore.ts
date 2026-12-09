import { colorScheme } from 'nativewind';
import { create } from 'zustand';

import type { Db } from '@/db/client';
import { settingsRepository } from '@/db/repositories/settingsRepository';
import { type CurrencyCode, DEFAULT_CURRENCY } from '@/domain/money';

export type ThemePreference = 'dark' | 'light' | 'system';

export const THEME_SETTING_KEY = 'theme';
export const CURRENCY_SETTING_KEY = 'currency';

function isThemePreference(value: string | undefined): value is ThemePreference {
  return value === 'dark' || value === 'light' || value === 'system';
}

function isCurrencyCode(value: string | undefined): value is CurrencyCode {
  return value === 'NIO' || value === 'USD';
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
  readonly currencyCode: CurrencyCode;
  readonly hydrated: boolean;
  readonly hydrate: (db: Db) => void;
  readonly setThemePreference: (db: Db, preference: ThemePreference) => void;
  readonly setCurrencyCode: (db: Db, currency: CurrencyCode) => void;
}

export const useSettingsStore = create<SettingsStoreState>((set) => ({
  themePreference: 'dark',
  currencyCode: DEFAULT_CURRENCY,
  hydrated: false,

  hydrate: (db) => {
    const savedTheme = settingsRepository.get(db, THEME_SETTING_KEY);
    const preference: ThemePreference = isThemePreference(savedTheme) ? savedTheme : 'dark';
    const savedCurrency = settingsRepository.get(db, CURRENCY_SETTING_KEY);
    const currency: CurrencyCode = isCurrencyCode(savedCurrency) ? savedCurrency : DEFAULT_CURRENCY;

    applyColorScheme(preference);
    set({ themePreference: preference, currencyCode: currency, hydrated: true });
  },

  setThemePreference: (db, preference) => {
    settingsRepository.set(db, THEME_SETTING_KEY, preference);
    applyColorScheme(preference);
    set({ themePreference: preference });
  },

  setCurrencyCode: (db, currency) => {
    settingsRepository.set(db, CURRENCY_SETTING_KEY, currency);
    set({ currencyCode: currency });
  },
}));
