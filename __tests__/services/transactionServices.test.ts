import { type TestDbContext, createTestDb } from '@/__tests__/helpers/testDb';
import { transactionRepository } from '@/db/repositories/transactionRepository';
import { DomainError } from '@/domain/errors';
import { ZERO_CENTS, cents, formatMoney, toCents } from '@/domain/money';
import { createExpense } from '@/services/createExpense';
import { createPocket } from '@/services/createPocket';
import { deleteTransaction } from '@/services/deleteTransaction';
import { updateTransaction } from '@/services/updateTransaction';

describe('services/transactions', () => {
  let ctx: TestDbContext;
  let idCounter: number;

  const nextId = () => {
    idCounter += 1;
    return `id-${idCounter}`;
  };

  beforeEach(() => {
    ctx = createTestDb();
    idCounter = 0;

    createPocket(
      ctx.db,
      {
        name: 'Comida',
        icon: 'utensils',
        color: 'lime',
        budgetCents: toCents('4000'),
      },
      () => 'p-food',
    );
    createPocket(
      ctx.db,
      {
        name: 'Transporte',
        icon: 'bus',
        color: 'royal',
        budgetCents: toCents('1500'),
      },
      () => 'p-bus',
    );
  });

  afterEach(() => {
    ctx.close();
  });

  it('creates expenses and totals 0.10 + 0.20 to exactly C$0.30', () => {
    createExpense(
      ctx.db,
      {
        amountCents: toCents('0.10'),
        pocketId: 'p-food',
        occurredAt: '2026-12-07T10:00:00.000Z',
        note: '  Chicle  ',
      },
      nextId,
    );
    createExpense(
      ctx.db,
      {
        amountCents: toCents('0.20'),
        pocketId: 'p-food',
        occurredAt: '2026-12-07T11:00:00.000Z',
      },
      nextId,
    );

    const spent = transactionRepository.getPocketSpentInRangeCents(
      ctx.db,
      'p-food',
      '2026-12-01T00:00:00.000Z',
      '2027-01-01T00:00:00.000Z',
    );
    expect(spent).toBe(30);
    expect(formatMoney(spent)).toBe('C$0.30');

    const history = transactionRepository.findByPocket(ctx.db, 'p-food');
    expect(history).toHaveLength(2);
    expect(history[1]?.note).toBe('Chicle');
  });

  it('rejects zero/negative amount, invalid date, or missing pocket', () => {
    expect(() =>
      createExpense(
        ctx.db,
        {
          amountCents: ZERO_CENTS,
          pocketId: 'p-food',
          occurredAt: '2026-12-07T10:00:00.000Z',
        },
        nextId,
      ),
    ).toThrow(new DomainError('AMOUNT_MUST_BE_POSITIVE'));

    expect(() =>
      createExpense(
        ctx.db,
        {
          amountCents: cents(-50),
          pocketId: 'p-food',
          occurredAt: '2026-12-07T10:00:00.000Z',
        },
        nextId,
      ),
    ).toThrow(new DomainError('AMOUNT_MUST_BE_POSITIVE'));

    expect(() =>
      createExpense(
        ctx.db,
        {
          amountCents: toCents('100'),
          pocketId: 'p-food',
          occurredAt: 'not-a-date',
        },
        nextId,
      ),
    ).toThrow(new DomainError('INVALID_DATE'));

    expect(() =>
      createExpense(
        ctx.db,
        {
          amountCents: toCents('100'),
          pocketId: 'missing-pocket',
          occurredAt: '2026-12-07T10:00:00.000Z',
        },
        nextId,
      ),
    ).toThrow(new DomainError('POCKET_NOT_FOUND'));
  });

  it('updates amount, note, and pocket and recalculates spent per pocket', () => {
    const created = createExpense(
      ctx.db,
      {
        amountCents: toCents('250'),
        pocketId: 'p-food',
        occurredAt: '2026-12-07T10:00:00.000Z',
        note: 'Taxi',
      },
      nextId,
    );

    const updated = updateTransaction(ctx.db, {
      id: created.id,
      amountCents: toCents('300'),
      pocketId: 'p-bus',
      note: 'Taxi al centro',
    });

    expect(updated.amountCents).toBe(30000);
    expect(updated.pocketId).toBe('p-bus');
    expect(updated.note).toBe('Taxi al centro');

    expect(
      transactionRepository.getPocketSpentInRangeCents(
        ctx.db,
        'p-food',
        '2026-12-01T00:00:00.000Z',
        '2027-01-01T00:00:00.000Z',
      ),
    ).toBe(0);
    expect(
      transactionRepository.getPocketSpentInRangeCents(
        ctx.db,
        'p-bus',
        '2026-12-01T00:00:00.000Z',
        '2027-01-01T00:00:00.000Z',
      ),
    ).toBe(30000);

    expect(() => updateTransaction(ctx.db, { id: 'missing', amountCents: toCents('10') })).toThrow(
      new DomainError('TRANSACTION_NOT_FOUND'),
    );
    expect(() => updateTransaction(ctx.db, { id: created.id, pocketId: 'missing' })).toThrow(
      new DomainError('POCKET_NOT_FOUND'),
    );
  });

  it('soft-deletes a transaction and recalculates totals', () => {
    const created = createExpense(
      ctx.db,
      {
        amountCents: toCents('180'),
        pocketId: 'p-food',
        occurredAt: '2026-12-07T10:00:00.000Z',
      },
      nextId,
    );

    const deleted = deleteTransaction(ctx.db, created.id);
    expect(deleted.deletedAt).not.toBeNull();
    expect(transactionRepository.findByPocket(ctx.db, 'p-food')).toHaveLength(0);
    expect(transactionRepository.getPocketBalanceCents(ctx.db, 'p-food')).toBe(0);

    expect(() => deleteTransaction(ctx.db, created.id)).toThrow(
      new DomainError('TRANSACTION_NOT_FOUND'),
    );
  });
});
