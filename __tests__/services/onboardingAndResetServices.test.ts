import { type TestDbContext, createTestDb } from '@/__tests__/helpers/testDb';
import { distributionRuleRepository } from '@/db/repositories/distributionRuleRepository';
import { pocketRepository } from '@/db/repositories/pocketRepository';
import { settingsRepository } from '@/db/repositories/settingsRepository';
import { transactionRepository } from '@/db/repositories/transactionRepository';
import { toCents } from '@/domain/money';
import { completeOnboarding, type SuggestedPocketPreset } from '@/services/completeOnboarding';
import { createDistributionRule } from '@/services/createDistributionRule';
import { createExpense } from '@/services/createExpense';
import { resetLocalData } from '@/services/resetLocalData';
import {
  BIOMETRIC_LOCK_KEY,
  CURRENCY_SETTING_KEY,
  ONBOARDING_COMPLETED_KEY,
} from '@/stores/settingsStore';

const presets: readonly SuggestedPocketPreset[] = [
  {
    id: 'food',
    name: 'Comida',
    icon: 'utensils',
    color: 'rose',
    budgetNioCents: toCents('4500'),
    period: 'monthly',
  },
  {
    id: 'savings',
    name: 'Ahorro',
    icon: 'piggy-bank',
    color: 'volt',
    budgetNioCents: toCents('3000'),
    period: 'monthly',
  },
];

describe('services/completeOnboarding & services/resetLocalData', () => {
  let ctx: TestDbContext;
  let idCounter: number;

  const nextTestId = () => {
    idCounter += 1;
    return `onb-${idCounter}`;
  };

  beforeEach(() => {
    ctx = createTestDb();
    idCounter = 0;
  });

  afterEach(() => {
    ctx.close();
  });

  it('completes onboarding atomically by persisting currency, flag, and selected pockets', () => {
    const created = completeOnboarding(ctx.db, {
      currencyCode: 'USD',
      selectedPresets: presets,
      generateId: nextTestId,
    });

    expect(created).toHaveLength(2);
    expect(created.map((p) => p.name)).toEqual(['Comida', 'Ahorro']);
    expect(settingsRepository.get(ctx.db, CURRENCY_SETTING_KEY)).toBe('USD');
    expect(settingsRepository.get(ctx.db, ONBOARDING_COMPLETED_KEY)).toBe('true');
    expect(pocketRepository.findAll(ctx.db)).toHaveLength(2);
  });

  it('resets all local pockets, transactions, rules, biometric lock, and onboarding state', () => {
    const created = completeOnboarding(ctx.db, {
      currencyCode: 'NIO',
      selectedPresets: presets,
      generateId: nextTestId,
    });
    const foodId = created[0]!.id;
    const savingsId = created[1]!.id;

    createExpense(
      ctx.db,
      {
        amountCents: toCents('250'),
        pocketId: foodId,
        occurredAt: '2026-12-10T12:00:00.000Z',
        note: 'Almuerzo',
      },
      nextTestId,
    );

    createDistributionRule(
      ctx.db,
      {
        name: 'Quincena',
        items: [
          { pocketId: foodId, percent: 60 },
          { pocketId: savingsId, percent: 40 },
        ],
      },
      nextTestId,
    );

    settingsRepository.set(ctx.db, BIOMETRIC_LOCK_KEY, 'true');

    resetLocalData(ctx.db, { resetOnboarding: true });

    expect(pocketRepository.findAll(ctx.db, { includeArchived: true })).toHaveLength(0);
    expect(transactionRepository.countFiltered(ctx.db, {})).toBe(0);
    expect(distributionRuleRepository.findAllWithItems(ctx.db)).toHaveLength(0);
    expect(settingsRepository.get(ctx.db, ONBOARDING_COMPLETED_KEY)).toBe('false');
    expect(settingsRepository.get(ctx.db, BIOMETRIC_LOCK_KEY)).toBe('false');
  });
});
