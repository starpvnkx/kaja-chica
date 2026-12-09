import { type TestDbContext, createTestDb } from '@/__tests__/helpers/testDb';
import { settingsRepository } from '@/db/repositories/settingsRepository';
import { CURRENCY_SETTING_KEY, THEME_SETTING_KEY, useSettingsStore } from '@/stores/settingsStore';

describe('stores/settingsStore & settingsRepository', () => {
  let ctx: TestDbContext;

  beforeEach(() => {
    ctx = createTestDb();
    useSettingsStore.setState({ themePreference: 'dark', currencyCode: 'NIO', hydrated: false });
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
});
