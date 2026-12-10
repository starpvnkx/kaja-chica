import { type TestDbContext, createTestDb } from '@/__tests__/helpers/testDb';
import { pocketRepository } from '@/db/repositories/pocketRepository';
import { transactionRepository } from '@/db/repositories/transactionRepository';
import { toCents } from '@/domain/money';

describe('db/repositories/transactionRepository', () => {
  let ctx: TestDbContext;

  beforeEach(() => {
    ctx = createTestDb();
    pocketRepository.insert(ctx.db, {
      id: 'p-food',
      name: 'Comida',
      icon: 'utensils',
      color: 'lime',
      budgetCents: toCents('5000'),
      sortOrder: 0,
      createdAt: '2026-12-01T00:00:00.000Z',
    });
    pocketRepository.insert(ctx.db, {
      id: 'p-fun',
      name: 'Ocio',
      icon: 'sparkles',
      color: 'royal',
      budgetCents: toCents('2000'),
      sortOrder: 1,
      createdAt: '2026-12-01T00:00:00.000Z',
    });
  });

  afterEach(() => {
    ctx.close();
  });

  it('inserts, reads, updates, and soft-deletes a transaction', () => {
    const created = transactionRepository.insert(ctx.db, {
      id: 'tx-1',
      type: 'expense',
      amountCents: toCents('125.50'),
      pocketId: 'p-food',
      occurredAt: '2026-12-07T12:00:00.000Z',
      note: 'Almuerzo',
      createdAt: '2026-12-07T12:05:00.000Z',
    });

    expect(created).toMatchObject({
      id: 'tx-1',
      type: 'expense',
      amountCents: 12550,
      pocketId: 'p-food',
      toPocketId: null,
      groupId: null,
      note: 'Almuerzo',
      deletedAt: null,
    });
    expect(transactionRepository.findById(ctx.db, 'tx-1')).toEqual(created);

    const updated = transactionRepository.update(ctx.db, 'tx-1', {
      amountCents: toCents('150.00'),
      note: 'Almuerzo y café',
      updatedAt: '2026-12-07T13:00:00.000Z',
    });
    expect(updated?.amountCents).toBe(15000);
    expect(updated?.note).toBe('Almuerzo y café');

    const deleted = transactionRepository.softDelete(ctx.db, 'tx-1', '2026-12-07T14:00:00.000Z');
    expect(deleted?.deletedAt).toBe('2026-12-07T14:00:00.000Z');
    expect(transactionRepository.findById(ctx.db, 'tx-1')).toBeUndefined();
  });

  it('enforces foreign keys for pocketId', () => {
    expect(() =>
      transactionRepository.insert(ctx.db, {
        id: 'tx-bad',
        type: 'expense',
        amountCents: toCents('10'),
        pocketId: 'non-existent-pocket',
        occurredAt: '2026-12-07T12:00:00.000Z',
      }),
    ).toThrow();
  });

  it('lists pocket history newest-first including incoming transfers and supports pagination', () => {
    transactionRepository.insert(ctx.db, {
      id: 'tx-old',
      type: 'income',
      amountCents: toCents('3000'),
      pocketId: 'p-food',
      occurredAt: '2026-12-01T09:00:00.000Z',
    });
    transactionRepository.insert(ctx.db, {
      id: 'tx-transfer-in',
      type: 'transfer',
      amountCents: toCents('500'),
      pocketId: 'p-fun',
      toPocketId: 'p-food',
      occurredAt: '2026-12-05T15:00:00.000Z',
    });
    transactionRepository.insert(ctx.db, {
      id: 'tx-new',
      type: 'expense',
      amountCents: toCents('250'),
      pocketId: 'p-food',
      occurredAt: '2026-12-07T18:00:00.000Z',
    });

    const allFood = transactionRepository.findByPocket(ctx.db, 'p-food');
    expect(allFood.map((t) => t.id)).toEqual(['tx-new', 'tx-transfer-in', 'tx-old']);

    const page = transactionRepository.findByPocket(ctx.db, 'p-food', { limit: 1, offset: 1 });
    expect(page.map((t) => t.id)).toEqual(['tx-transfer-in']);
  });

  it('inserts grouped distributions with insertMany and soft-deletes the whole group', () => {
    expect(transactionRepository.insertMany(ctx.db, [])).toEqual([]);

    const created = transactionRepository.insertMany(ctx.db, [
      {
        id: 'dist-1',
        type: 'income',
        amountCents: toCents('4000'),
        pocketId: 'p-food',
        groupId: 'grp-salary',
        occurredAt: '2026-12-01T08:00:00.000Z',
      },
      {
        id: 'dist-2',
        type: 'income',
        amountCents: toCents('1000'),
        pocketId: 'p-fun',
        groupId: 'grp-salary',
        occurredAt: '2026-12-01T08:00:00.000Z',
      },
    ]);

    expect(created).toHaveLength(2);
    expect(transactionRepository.findByGroupId(ctx.db, 'grp-salary')).toHaveLength(2);

    const removed = transactionRepository.softDeleteByGroupId(
      ctx.db,
      'grp-salary',
      '2026-12-02T08:00:00.000Z',
    );
    expect(removed).toHaveLength(2);
    expect(transactionRepository.findByGroupId(ctx.db, 'grp-salary')).toHaveLength(0);
  });

  it('calculates pocket balances via SQL SUM(CASE) across incomes, expenses, and transfers', () => {
    // Food: +5000 income, -1200 expense, +300 transfer in = +4100 (410000 cents)
    // Fun:  +2000 income, -300 transfer out, -2500 expense = -800 (-80000 cents)
    // Plus one soft-deleted expense of 999 that must be ignored.
    transactionRepository.insertMany(ctx.db, [
      {
        id: 'tx-1',
        type: 'income',
        amountCents: toCents('5000'),
        pocketId: 'p-food',
        occurredAt: '2026-12-01T08:00:00.000Z',
      },
      {
        id: 'tx-2',
        type: 'income',
        amountCents: toCents('2000'),
        pocketId: 'p-fun',
        occurredAt: '2026-12-01T08:00:00.000Z',
      },
      {
        id: 'tx-3',
        type: 'expense',
        amountCents: toCents('1200'),
        pocketId: 'p-food',
        occurredAt: '2026-12-02T12:00:00.000Z',
      },
      {
        id: 'tx-4',
        type: 'transfer',
        amountCents: toCents('300'),
        pocketId: 'p-fun',
        toPocketId: 'p-food',
        occurredAt: '2026-12-03T12:00:00.000Z',
      },
      {
        id: 'tx-5',
        type: 'expense',
        amountCents: toCents('2500'),
        pocketId: 'p-fun',
        occurredAt: '2026-12-04T12:00:00.000Z',
      },
      {
        id: 'tx-deleted',
        type: 'expense',
        amountCents: toCents('999'),
        pocketId: 'p-food',
        occurredAt: '2026-12-05T12:00:00.000Z',
      },
    ]);
    transactionRepository.softDelete(ctx.db, 'tx-deleted');

    // Add a third pocket with zero transactions to verify LEFT JOIN returns 0.
    pocketRepository.insert(ctx.db, {
      id: 'p-empty',
      name: 'Ahorro',
      icon: 'piggy-bank',
      color: 'lime',
      budgetCents: toCents('3000'),
    });

    expect(transactionRepository.getPocketBalanceCents(ctx.db, 'p-food')).toBe(410000);
    expect(transactionRepository.getPocketBalanceCents(ctx.db, 'p-fun')).toBe(-80000);
    expect(transactionRepository.getPocketBalanceCents(ctx.db, 'p-empty')).toBe(0);

    const allBalances = new Map(
      transactionRepository
        .getAllPocketBalances(ctx.db)
        .map((row) => [row.pocketId, row.balanceCents]),
    );
    expect(allBalances.get('p-food')).toBe(410000);
    expect(allBalances.get('p-fun')).toBe(-80000);
    expect(allBalances.get('p-empty')).toBe(0);

    // Archived pocket is excluded by default from getAllPocketBalances
    pocketRepository.archive(ctx.db, 'p-fun');
    const activeOnly = transactionRepository.getAllPocketBalances(ctx.db);
    expect(activeOnly.map((r) => r.pocketId).sort()).toEqual(['p-empty', 'p-food']);
    const withArchived = transactionRepository.getAllPocketBalances(ctx.db, {
      includeArchived: true,
    });
    expect(withArchived).toHaveLength(3);
  });

  it('calculates spent expenses within a date range excluding incomes, transfers, and out-of-range rows', () => {
    transactionRepository.insertMany(ctx.db, [
      {
        id: 'tx-prev-month',
        type: 'expense',
        amountCents: toCents('500'),
        pocketId: 'p-food',
        occurredAt: '2026-11-30T23:59:59.000Z',
      },
      {
        id: 'tx-in-1',
        type: 'expense',
        amountCents: toCents('120.50'),
        pocketId: 'p-food',
        occurredAt: '2026-12-01T00:00:00.000Z',
      },
      {
        id: 'tx-in-2',
        type: 'expense',
        amountCents: toCents('79.50'),
        pocketId: 'p-food',
        occurredAt: '2026-12-15T12:00:00.000Z',
      },
      {
        id: 'tx-income',
        type: 'income',
        amountCents: toCents('3000'),
        pocketId: 'p-food',
        occurredAt: '2026-12-10T12:00:00.000Z',
      },
      {
        id: 'tx-transfer',
        type: 'transfer',
        amountCents: toCents('400'),
        pocketId: 'p-food',
        toPocketId: 'p-fun',
        occurredAt: '2026-12-12T12:00:00.000Z',
      },
      {
        id: 'tx-next-month',
        type: 'expense',
        amountCents: toCents('100'),
        pocketId: 'p-food',
        occurredAt: '2027-01-01T00:00:00.000Z',
      },
    ]);

    const start = '2026-12-01T00:00:00.000Z';
    const end = '2027-01-01T00:00:00.000Z';

    expect(transactionRepository.getPocketSpentInRangeCents(ctx.db, 'p-food', start, end)).toBe(
      20000,
    );
    expect(transactionRepository.getPocketSpentInRangeCents(ctx.db, 'p-fun', start, end)).toBe(0);
    expect(transactionRepository.getAllPocketSpentInRange(ctx.db, start, end)).toEqual([
      { pocketId: 'p-food', spentCents: 20000 },
    ]);
  });

  it('aggregates spending by pocket ordered descending and excludes soft-deleted or non-expense rows', () => {
    transactionRepository.insertMany(ctx.db, [
      {
        id: 'sp-1',
        type: 'expense',
        amountCents: toCents('350'),
        pocketId: 'p-food',
        occurredAt: '2026-12-03T12:00:00.000Z',
      },
      {
        id: 'sp-2',
        type: 'expense',
        amountCents: toCents('150'),
        pocketId: 'p-food',
        occurredAt: '2026-12-08T12:00:00.000Z',
      },
      {
        id: 'sp-3',
        type: 'expense',
        amountCents: toCents('900'),
        pocketId: 'p-fun',
        occurredAt: '2026-12-10T12:00:00.000Z',
      },
      {
        id: 'sp-general',
        type: 'expense',
        amountCents: toCents('200'),
        pocketId: null,
        occurredAt: '2026-12-11T12:00:00.000Z',
      },
      {
        id: 'sp-deleted',
        type: 'expense',
        amountCents: toCents('5000'),
        pocketId: 'p-food',
        occurredAt: '2026-12-12T12:00:00.000Z',
      },
      {
        id: 'sp-income',
        type: 'income',
        amountCents: toCents('4000'),
        pocketId: null,
        occurredAt: '2026-12-14T12:00:00.000Z',
      },
    ]);
    transactionRepository.softDelete(ctx.db, 'sp-deleted');

    const rows = transactionRepository.getSpendingByPocketInRange(
      ctx.db,
      '2026-12-01T00:00:00.000Z',
      '2027-01-01T00:00:00.000Z',
    );

    expect(rows).toEqual([
      {
        pocketId: 'p-fun',
        pocketName: 'Ocio',
        pocketIcon: 'sparkles',
        pocketColor: 'royal',
        spentCents: 90000,
      },
      {
        pocketId: 'p-food',
        pocketName: 'Comida',
        pocketIcon: 'utensils',
        pocketColor: 'lime',
        spentCents: 50000,
      },
      {
        pocketId: null,
        pocketName: null,
        pocketIcon: null,
        pocketColor: null,
        spentCents: 20000,
      },
    ]);
  });

  it('aggregates monthly spending series ordered chronologically across months', () => {
    transactionRepository.insertMany(ctx.db, [
      {
        id: 'ms-1',
        type: 'expense',
        amountCents: toCents('400'),
        pocketId: 'p-food',
        occurredAt: '2026-10-15T12:00:00.000Z',
      },
      {
        id: 'ms-2',
        type: 'expense',
        amountCents: toCents('250'),
        pocketId: 'p-fun',
        occurredAt: '2026-10-20T12:00:00.000Z',
      },
      {
        id: 'ms-3',
        type: 'expense',
        amountCents: toCents('1200'),
        pocketId: 'p-food',
        occurredAt: '2026-12-05T12:00:00.000Z',
      },
      {
        id: 'ms-income',
        type: 'income',
        amountCents: toCents('8000'),
        pocketId: null,
        occurredAt: '2026-11-10T12:00:00.000Z',
      },
    ]);

    const series = transactionRepository.getMonthlySpendingSeries(
      ctx.db,
      '2026-07-01T00:00:00.000Z',
      '2027-01-01T00:00:00.000Z',
    );

    expect(series).toEqual([
      { month: '2026-10', spentCents: 65000 },
      { month: '2026-12', spentCents: 120000 },
    ]);
  });

  it('filters transactions by case-insensitive note search, pocket, date range, and amount range', () => {
    transactionRepository.insertMany(ctx.db, [
      {
        id: 'flt-1',
        type: 'expense',
        amountCents: toCents('150'),
        pocketId: 'p-food',
        note: 'Uber Eats almuerzo',
        occurredAt: '2026-12-05T12:00:00.000Z',
      },
      {
        id: 'flt-2',
        type: 'expense',
        amountCents: toCents('450'),
        pocketId: 'p-fun',
        note: 'UBER al concierto',
        occurredAt: '2026-12-10T12:00:00.000Z',
      },
      {
        id: 'flt-3',
        type: 'expense',
        amountCents: toCents('80'),
        pocketId: 'p-food',
        note: 'Café de la tarde',
        occurredAt: '2026-11-15T12:00:00.000Z',
      },
      {
        id: 'flt-4',
        type: 'income',
        amountCents: toCents('9000'),
        pocketId: null,
        note: 'Salario quincenal',
        occurredAt: '2026-12-01T12:00:00.000Z',
      },
    ]);

    const uberRows = transactionRepository.findFiltered(ctx.db, { search: 'uber' });
    expect(uberRows.map((row) => row.id)).toEqual(['flt-2', 'flt-1']);
    expect(transactionRepository.countFiltered(ctx.db, { search: 'uber' })).toBe(2);

    const combined = transactionRepository.findFiltered(ctx.db, {
      pocketId: 'p-food',
      startIso: '2026-12-01T00:00:00.000Z',
      endIso: '2027-01-01T00:00:00.000Z',
      minAmountCents: toCents('100'),
      maxAmountCents: toCents('300'),
    });
    expect(combined.map((row) => row.id)).toEqual(['flt-1']);

    const generalOnly = transactionRepository.findFiltered(ctx.db, { pocketId: null });
    expect(generalOnly.map((row) => row.id)).toEqual(['flt-4']);
  });

  it('paginates and searches cleanly across 1,050 transactions', () => {
    const totalRows = 1050;
    const baseMs = Date.UTC(2026, 0, 1, 0, 0, 0, 0);
    const bulk = Array.from({ length: totalRows }, (_, index) => ({
      id: `bulk-${index}`,
      type: 'expense' as const,
      amountCents: toCents(String((index % 100) + 1)),
      pocketId: index % 2 === 0 ? 'p-food' : 'p-fun',
      note: index % 25 === 0 ? `Viaje Uber #${index}` : `Compra #${index}`,
      occurredAt: new Date(baseMs + index * 60_000).toISOString(),
    }));

    transactionRepository.insertMany(ctx.db, bulk);

    expect(transactionRepository.countFiltered(ctx.db, {})).toBe(totalRows);

    const firstPage = transactionRepository.findFiltered(ctx.db, {}, { limit: 50, offset: 0 });
    const secondPage = transactionRepository.findFiltered(ctx.db, {}, { limit: 50, offset: 50 });
    const lastPage = transactionRepository.findFiltered(ctx.db, {}, { limit: 50, offset: 1000 });

    expect(firstPage).toHaveLength(50);
    expect(secondPage).toHaveLength(50);
    expect(lastPage).toHaveLength(50);
    expect(firstPage[0]?.id).toBe('bulk-1049');
    expect(secondPage[0]?.id).toBe('bulk-999');
    expect(lastPage[49]?.id).toBe('bulk-0');

    const uberMatches = transactionRepository.countFiltered(ctx.db, { search: 'uber' });
    expect(uberMatches).toBe(42);
  });
});
