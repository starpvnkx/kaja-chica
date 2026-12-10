import { type TestDbContext, createTestDb } from '@/__tests__/helpers/testDb';
import { pocketRepository } from '@/db/repositories/pocketRepository';
import { settingsRepository } from '@/db/repositories/settingsRepository';
import { toCents } from '@/domain/money';
import {
  BIOMETRIC_LOCK_KEY,
  CURRENCY_SETTING_KEY,
  ONBOARDING_COMPLETED_KEY,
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
});
