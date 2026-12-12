import { type TestDbContext, createTestDb } from '@/__tests__/helpers/testDb';
import { distributionRuleRepository } from '@/db/repositories/distributionRuleRepository';
import { pocketRepository } from '@/db/repositories/pocketRepository';
import { settingsRepository } from '@/db/repositories/settingsRepository';
import { transactionRepository } from '@/db/repositories/transactionRepository';
import { toCents } from '@/domain/money';
import { createBackupSnapshot, restoreBackupSnapshot } from '@/services/backupService';
import { createDistributionRule } from '@/services/createDistributionRule';
import { createExpense } from '@/services/createExpense';
import { createPocket } from '@/services/createPocket';
import { distributeIncome } from '@/services/distributeIncome';
import { transferBetweenPockets } from '@/services/transferBetweenPockets';
import {
  BIOMETRIC_LOCK_KEY,
  CURRENCY_SETTING_KEY,
  LAST_BACKUP_AT_KEY,
  THEME_SETTING_KEY,
} from '@/stores/settingsStore';

describe('services/backupService (two-device round-trip & safety)', () => {
  let phoneA: TestDbContext;
  let phoneB: TestDbContext;
  let idCounter: number;

  const nextId = () => {
    idCounter += 1;
    return `id-${idCounter}`;
  };

  beforeEach(() => {
    phoneA = createTestDb();
    phoneB = createTestDb();
    idCounter = 0;
  });

  afterEach(() => {
    phoneA.close();
    phoneB.close();
  });

  it('exports full JSON snapshot from Phone A and restores identical pockets, balances, rules, and settings on Phone B', () => {
    const food = createPocket(
      phoneA.db,
      {
        name: 'Comida',
        icon: 'utensils',
        color: 'rose',
        budgetCents: toCents('4500'),
        period: 'monthly',
        carryOver: true,
      },
      nextId,
    );
    const fun = createPocket(
      phoneA.db,
      {
        name: 'Ocio',
        icon: 'sparkles',
        color: 'volt',
        budgetCents: toCents('2000'),
        period: 'weekly',
      },
      nextId,
    );

    distributeIncome(
      phoneA.db,
      {
        totalCents: toCents('9000'),
        allocations: [],
        occurredAt: '2026-12-01T12:00:00.000Z',
        note: 'Quincena',
      },
      nextId,
    );
    createExpense(
      phoneA.db,
      {
        amountCents: toCents('350.50'),
        pocketId: food.id,
        occurredAt: '2026-12-05T12:00:00.000Z',
        note: 'Almuerzo',
      },
      nextId,
    );
    transferBetweenPockets(
      phoneA.db,
      {
        amountCents: toCents('500'),
        fromPocketId: fun.id,
        toPocketId: food.id,
        occurredAt: '2026-12-06T12:00:00.000Z',
        note: 'Ajuste',
      },
      nextId,
    );
    createDistributionRule(
      phoneA.db,
      {
        name: 'Salario',
        items: [
          { pocketId: food.id, percent: 70 },
          { pocketId: fun.id, percent: 30 },
        ],
      },
      nextId,
    );

    settingsRepository.set(phoneA.db, CURRENCY_SETTING_KEY, 'USD');
    settingsRepository.set(phoneA.db, THEME_SETTING_KEY, 'light');
    settingsRepository.set(phoneA.db, BIOMETRIC_LOCK_KEY, 'true');

    const backupNow = new Date('2026-12-12T10:00:00.000Z');
    const { payload, json } = createBackupSnapshot(phoneA.db, backupNow);

    expect(payload.schemaVersion).toBe(3);
    expect(settingsRepository.get(phoneA.db, LAST_BACKUP_AT_KEY)).toBe(backupNow.toISOString());

    // Pre-populate Phone B with unrelated data to confirm clean replacement
    createPocket(
      phoneB.db,
      {
        name: 'Temporal',
        icon: 'coffee',
        color: 'white',
        budgetCents: toCents('100'),
      },
      nextId,
    );

    const restored = restoreBackupSnapshot(phoneB.db, json);
    expect(restored).toEqual({
      pocketsCount: 2,
      transactionsCount: 3,
      rulesCount: 1,
      migratedFromVersion: 3,
    });

    expect(pocketRepository.findAll(phoneB.db).map((p) => p.name)).toEqual(['Comida', 'Ocio']);
    expect(transactionRepository.getPocketBalanceCents(phoneB.db, food.id)).toBe(
      transactionRepository.getPocketBalanceCents(phoneA.db, food.id),
    );
    expect(transactionRepository.getPocketBalanceCents(phoneB.db, fun.id)).toBe(
      transactionRepository.getPocketBalanceCents(phoneA.db, fun.id),
    );
    expect(transactionRepository.countFiltered(phoneB.db, {})).toBe(3);
    expect(distributionRuleRepository.findAllWithItems(phoneB.db)).toHaveLength(1);
    expect(settingsRepository.get(phoneB.db, CURRENCY_SETTING_KEY)).toBe('USD');
    expect(settingsRepository.get(phoneB.db, THEME_SETTING_KEY)).toBe('light');
    // Biometric lock is safely reset on the restored device
    expect(settingsRepository.get(phoneB.db, BIOMETRIC_LOCK_KEY)).toBe('false');
  });

  it('leaves existing database completely untouched when importing a corrupt or foreign file', () => {
    const existing = createPocket(
      phoneB.db,
      {
        name: 'Intacto',
        icon: 'home',
        color: 'rose',
        budgetCents: toCents('1500'),
      },
      nextId,
    );

    expect(() => restoreBackupSnapshot(phoneB.db, '{"corrupt": true}')).toThrow(
      'INVALID_BACKUP_FORMAT',
    );

    const pocketsAfter = pocketRepository.findAll(phoneB.db);
    expect(pocketsAfter).toHaveLength(1);
    expect(pocketsAfter[0]?.id).toBe(existing.id);
  });

  it('migrates and restores a v1 legacy backup cleanly', () => {
    const legacyV1 = JSON.stringify({
      app: 'kaja-chica',
      schemaVersion: 1,
      exportedAt: '2026-06-01T00:00:00.000Z',
      data: {
        pockets: [
          {
            id: 'p-v1',
            name: 'Transporte',
            icon: 'bus',
            color: 'royal',
            budgetCents: 120000,
            createdAt: '2026-06-01T00:00:00.000Z',
            updatedAt: '2026-06-01T00:00:00.000Z',
          },
        ],
        transactions: [
          {
            id: 'tx-v1',
            type: 'expense',
            amountCents: 5000,
            pocketId: 'p-v1',
            occurredAt: '2026-06-02T12:00:00.000Z',
            note: 'Bus',
            createdAt: '2026-06-02T12:00:00.000Z',
            updatedAt: '2026-06-02T12:00:00.000Z',
          },
        ],
      },
    });

    const restored = restoreBackupSnapshot(phoneB.db, legacyV1);
    expect(restored.migratedFromVersion).toBe(1);
    expect(restored.pocketsCount).toBe(1);
    expect(restored.transactionsCount).toBe(1);
    expect(pocketRepository.findById(phoneB.db, 'p-v1')?.color).toBe('rose');
  });
});
