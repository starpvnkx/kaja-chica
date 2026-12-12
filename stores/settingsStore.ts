import { colorScheme } from 'nativewind';
import { create } from 'zustand';

import type { Db } from '@/db/client';
import { pocketRepository } from '@/db/repositories/pocketRepository';
import { settingsRepository } from '@/db/repositories/settingsRepository';
import { type CurrencyCode, DEFAULT_CURRENCY } from '@/domain/money';
import { DEFAULT_REMINDER_TIME, isValidReminderTime } from '@/lib/notifications';

export type ThemePreference = 'dark' | 'light' | 'system';

export const THEME_SETTING_KEY = 'theme';
export const CURRENCY_SETTING_KEY = 'currency';
export const ONBOARDING_COMPLETED_KEY = 'onboarding_completed';
export const BIOMETRIC_LOCK_KEY = 'biometric_lock_enabled';
export const REMINDER_ENABLED_KEY = 'daily_reminder_enabled';
export const REMINDER_TIME_KEY = 'daily_reminder_time';
export const LAST_BACKUP_AT_KEY = 'last_backup_at';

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
  readonly onboardingCompleted: boolean;
  readonly biometricLockEnabled: boolean;
  readonly reminderEnabled: boolean;
  readonly reminderTime: string;
  readonly lastBackupAt: string | null;
  readonly hydrated: boolean;
  readonly hydrate: (db: Db) => void;
  readonly setThemePreference: (db: Db, preference: ThemePreference) => void;
  readonly setCurrencyCode: (db: Db, currency: CurrencyCode) => void;
  readonly setOnboardingCompleted: (db: Db, completed: boolean) => void;
  readonly setBiometricLockEnabled: (db: Db, enabled: boolean) => void;
  readonly setReminderEnabled: (db: Db, enabled: boolean) => void;
  readonly setReminderTime: (db: Db, time: string) => void;
  readonly setLastBackupAt: (db: Db, iso: string) => void;
}

export const useSettingsStore = create<SettingsStoreState>((set) => ({
  themePreference: 'dark',
  currencyCode: DEFAULT_CURRENCY,
  onboardingCompleted: false,
  biometricLockEnabled: false,
  reminderEnabled: false,
  reminderTime: DEFAULT_REMINDER_TIME,
  lastBackupAt: null,
  hydrated: false,

  hydrate: (db) => {
    const savedTheme = settingsRepository.get(db, THEME_SETTING_KEY);
    const preference: ThemePreference = isThemePreference(savedTheme) ? savedTheme : 'dark';
    const savedCurrency = settingsRepository.get(db, CURRENCY_SETTING_KEY);
    const currency: CurrencyCode = isCurrencyCode(savedCurrency) ? savedCurrency : DEFAULT_CURRENCY;

    const savedOnboarding = settingsRepository.get(db, ONBOARDING_COMPLETED_KEY);
    let onboardingCompleted = savedOnboarding === 'true';
    if (savedOnboarding === undefined) {
      const hasExistingPockets = pocketRepository.findAll(db, { includeArchived: true }).length > 0;
      if (hasExistingPockets) {
        onboardingCompleted = true;
        settingsRepository.set(db, ONBOARDING_COMPLETED_KEY, 'true');
      }
    }

    const savedBiometric = settingsRepository.get(db, BIOMETRIC_LOCK_KEY);
    const biometricLockEnabled = savedBiometric === 'true';

    const savedReminderEnabled = settingsRepository.get(db, REMINDER_ENABLED_KEY);
    const reminderEnabled = savedReminderEnabled === 'true';

    const savedReminderTime = settingsRepository.get(db, REMINDER_TIME_KEY);
    const reminderTime = isValidReminderTime(savedReminderTime)
      ? savedReminderTime
      : DEFAULT_REMINDER_TIME;

    const savedLastBackupAt = settingsRepository.get(db, LAST_BACKUP_AT_KEY);
    const lastBackupAt =
      savedLastBackupAt && !Number.isNaN(Date.parse(savedLastBackupAt)) ? savedLastBackupAt : null;

    applyColorScheme(preference);
    set({
      themePreference: preference,
      currencyCode: currency,
      onboardingCompleted,
      biometricLockEnabled,
      reminderEnabled,
      reminderTime,
      lastBackupAt,
      hydrated: true,
    });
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

  setOnboardingCompleted: (db, completed) => {
    settingsRepository.set(db, ONBOARDING_COMPLETED_KEY, completed ? 'true' : 'false');
    set({ onboardingCompleted: completed });
  },

  setBiometricLockEnabled: (db, enabled) => {
    settingsRepository.set(db, BIOMETRIC_LOCK_KEY, enabled ? 'true' : 'false');
    set({ biometricLockEnabled: enabled });
  },

  setReminderEnabled: (db, enabled) => {
    settingsRepository.set(db, REMINDER_ENABLED_KEY, enabled ? 'true' : 'false');
    set({ reminderEnabled: enabled });
  },

  setReminderTime: (db, time) => {
    const safeTime = isValidReminderTime(time) ? time : DEFAULT_REMINDER_TIME;
    settingsRepository.set(db, REMINDER_TIME_KEY, safeTime);
    set({ reminderTime: safeTime });
  },

  setLastBackupAt: (db, iso) => {
    settingsRepository.set(db, LAST_BACKUP_AT_KEY, iso);
    set({ lastBackupAt: iso });
  },
}));
