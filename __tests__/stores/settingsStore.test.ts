import { type TestDbContext, createTestDb } from '@/__tests__/helpers/testDb';
import { pocketRepository } from '@/db/repositories/pocketRepository';
import { settingsRepository } from '@/db/repositories/settingsRepository';
import { toCents } from '@/domain/money';
import {
  BIOMETRIC_LOCK_KEY,
  CURRENCY_SETTING_KEY,
  LAST_BACKUP_AT_KEY,
  ONBOARDING_COMPLETED_KEY,
  REMINDER_ENABLED_KEY,
  REMINDER_TIME_KEY,
  THEME_SETTING_KEY,
  useSettingsStore,
} from '@/stores/settingsStore';

describe('stores/settingsStore & settingsRepository', () => {
  let ctx: TestDbContext;

  beforeEach(() => {
    ctx = createTestDb();
    useSettingsStore.setState({
      themePreference: 'dark',
      currencyCode: 'NIO',
      onboardingCompleted: false,
      biometricLockEnabled: false,
      reminderEnabled: false,
      reminderTime: '21:00',
      hydrated: false,
    });
  });

  afterEach(() => {
    ctx.close();
  });

  it('defaults to dark mode on fresh database and persists changes across hydrations', () => {
    useSettingsStore.getState().hydrate(ctx.db);
    expect(useSettingsStore.getState().themePreference).toBe('dark');
    expect(useSettingsStore.getState().hydrated).toBe(true);

    useSettingsStore.getState().setThemePreference(ctx.db, 'light');
    expect(useSettingsStore.getState().themePreference).toBe('light');
    expect(settingsRepository.get(ctx.db, THEME_SETTING_KEY)).toBe('light');

    // Simulate app restart
    useSettingsStore.setState({ themePreference: 'dark', hydrated: false });
    useSettingsStore.getState().hydrate(ctx.db);
    expect(useSettingsStore.getState().themePreference).toBe('light');
  });

  it('falls back to dark when stored value is unknown and supports system mode', () => {
    settingsRepository.set(ctx.db, THEME_SETTING_KEY, 'unknown-mode');
    useSettingsStore.getState().hydrate(ctx.db);
    expect(useSettingsStore.getState().themePreference).toBe('dark');

    useSettingsStore.getState().setThemePreference(ctx.db, 'system');
    expect(settingsRepository.get(ctx.db, THEME_SETTING_KEY)).toBe('system');
    expect(useSettingsStore.getState().themePreference).toBe('system');
  });

  it('defaults currency to NIO, persists USD changes across hydrations, and ignores invalid values', () => {
    useSettingsStore.getState().hydrate(ctx.db);
    expect(useSettingsStore.getState().currencyCode).toBe('NIO');

    useSettingsStore.getState().setCurrencyCode(ctx.db, 'USD');
    expect(useSettingsStore.getState().currencyCode).toBe('USD');
    expect(settingsRepository.get(ctx.db, CURRENCY_SETTING_KEY)).toBe('USD');

    useSettingsStore.setState({ currencyCode: 'NIO', hydrated: false });
    useSettingsStore.getState().hydrate(ctx.db);
    expect(useSettingsStore.getState().currencyCode).toBe('USD');

    settingsRepository.set(ctx.db, CURRENCY_SETTING_KEY, 'EUR');
    useSettingsStore.setState({ currencyCode: 'USD', hydrated: false });
    useSettingsStore.getState().hydrate(ctx.db);
    expect(useSettingsStore.getState().currencyCode).toBe('NIO');
  });

  it('persists onboardingCompleted and biometricLockEnabled and auto-completes onboarding if pockets exist', () => {
    useSettingsStore.getState().hydrate(ctx.db);
    expect(useSettingsStore.getState().onboardingCompleted).toBe(false);
    expect(useSettingsStore.getState().biometricLockEnabled).toBe(false);

    useSettingsStore.getState().setBiometricLockEnabled(ctx.db, true);
    expect(settingsRepository.get(ctx.db, BIOMETRIC_LOCK_KEY)).toBe('true');

    useSettingsStore.getState().setOnboardingCompleted(ctx.db, true);
    expect(settingsRepository.get(ctx.db, ONBOARDING_COMPLETED_KEY)).toBe('true');

    useSettingsStore.setState({
      onboardingCompleted: false,
      biometricLockEnabled: false,
      hydrated: false,
    });
    useSettingsStore.getState().hydrate(ctx.db);
    expect(useSettingsStore.getState().onboardingCompleted).toBe(true);
    expect(useSettingsStore.getState().biometricLockEnabled).toBe(true);

    const existingUserCtx = createTestDb();
    try {
      pocketRepository.insert(existingUserCtx.db, {
        id: 'p-existing',
        name: 'Comida',
        icon: 'utensils',
        color: 'rose',
        budgetCents: toCents('2000'),
      });
      useSettingsStore.setState({ onboardingCompleted: false, hydrated: false });
      useSettingsStore.getState().hydrate(existingUserCtx.db);
      expect(useSettingsStore.getState().onboardingCompleted).toBe(true);
    } finally {
      existingUserCtx.close();
    }
  });

  it('persists daily reminder enabled flag and configured time with safe fallback', () => {
    useSettingsStore.getState().hydrate(ctx.db);
    expect(useSettingsStore.getState().reminderEnabled).toBe(false);
    expect(useSettingsStore.getState().reminderTime).toBe('21:00');

    useSettingsStore.getState().setReminderEnabled(ctx.db, true);
    useSettingsStore.getState().setReminderTime(ctx.db, '20:30');
    expect(settingsRepository.get(ctx.db, REMINDER_ENABLED_KEY)).toBe('true');
    expect(settingsRepository.get(ctx.db, REMINDER_TIME_KEY)).toBe('20:30');

    useSettingsStore.setState({ reminderEnabled: false, reminderTime: '21:00', hydrated: false });
    useSettingsStore.getState().hydrate(ctx.db);
    expect(useSettingsStore.getState().reminderEnabled).toBe(true);
    expect(useSettingsStore.getState().reminderTime).toBe('20:30');

    useSettingsStore.getState().setReminderTime(ctx.db, 'invalid');
    expect(useSettingsStore.getState().reminderTime).toBe('21:00');
  });

  it('persists lastBackupAt timestamp across hydrations', () => {
    useSettingsStore.getState().hydrate(ctx.db);
    expect(useSettingsStore.getState().lastBackupAt).toBeNull();

    const iso = '2026-12-12T10:00:00.000Z';
    useSettingsStore.getState().setLastBackupAt(ctx.db, iso);
    expect(settingsRepository.get(ctx.db, LAST_BACKUP_AT_KEY)).toBe(iso);

    useSettingsStore.setState({ lastBackupAt: null, hydrated: false });
    useSettingsStore.getState().hydrate(ctx.db);
    expect(useSettingsStore.getState().lastBackupAt).toBe(iso);
  });
});
