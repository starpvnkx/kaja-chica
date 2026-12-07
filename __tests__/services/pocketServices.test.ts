import { type TestDbContext, createTestDb } from '@/__tests__/helpers/testDb';
import { pocketRepository } from '@/db/repositories/pocketRepository';
import { transactionRepository } from '@/db/repositories/transactionRepository';
import { DomainError } from '@/domain/errors';
import { cents, toCents } from '@/domain/money';
import { archivePocket } from '@/services/archivePocket';
import { createPocket } from '@/services/createPocket';
import { deletePocket } from '@/services/deletePocket';
import { updatePocket } from '@/services/updatePocket';

describe('services/pockets', () => {
  let ctx: TestDbContext;
  let idCounter: number;

  const nextTestId = () => {
    idCounter += 1;
    return `pocket-${idCounter}`;
  };

  beforeEach(() => {
    ctx = createTestDb();
    idCounter = 0;
  });

  afterEach(() => {
    ctx.close();
  });

  it('creates pockets with validated fields and sequential sortOrder', () => {
    const first = createPocket(
      ctx.db,
      {
        name: '  Comida  ',
        icon: 'utensils',
        color: 'lime',
        budgetCents: toCents('4000'),
        period: 'monthly',
      },
      nextTestId,
    );
    const second = createPocket(
      ctx.db,
      {
        name: 'Transporte',
        icon: 'bus',
        color: 'royal',
        budgetCents: toCents('1200'),
        period: 'weekly',
      },
      nextTestId,
    );

    expect(first.id).toBe('pocket-1');
    expect(first.name).toBe('Comida');
    expect(first.sortOrder).toBe(0);
    expect(second.sortOrder).toBe(1);
    expect(pocketRepository.findAll(ctx.db)).toHaveLength(2);
  });

  it('rejects empty name or negative budget with DomainError', () => {
    expect(() =>
      createPocket(
        ctx.db,
        {
          name: '   ',
          icon: 'utensils',
          color: 'lime',
          budgetCents: toCents('1000'),
        },
        nextTestId,
      ),
    ).toThrow(new DomainError('INVALID_POCKET_NAME'));

    expect(() =>
      createPocket(
        ctx.db,
        {
          name: 'Comida',
          icon: 'utensils',
          color: 'lime',
          budgetCents: cents(-100),
        },
        nextTestId,
      ),
    ).toThrow(new DomainError('INVALID_BUDGET'));
  });

  it('updates an existing pocket and throws POCKET_NOT_FOUND for unknown id', () => {
    const created = createPocket(
      ctx.db,
      {
        name: 'Ocio',
        icon: 'sparkles',
        color: 'lime',
        budgetCents: toCents('1500'),
      },
      nextTestId,
    );

    const updated = updatePocket(ctx.db, {
      id: created.id,
      name: 'Entretenimiento',
      budgetCents: toCents('2000'),
      color: 'coral',
    });

    expect(updated.name).toBe('Entretenimiento');
    expect(updated.budgetCents).toBe(200000);
    expect(updated.color).toBe('coral');

    expect(() => updatePocket(ctx.db, { id: 'missing', name: 'Otro' })).toThrow(
      new DomainError('POCKET_NOT_FOUND'),
    );
  });

  it('archives a pocket while preserving its transaction history', () => {
    const created = createPocket(
      ctx.db,
      {
        name: 'Viaje',
        icon: 'gift',
        color: 'royal',
        budgetCents: toCents('5000'),
      },
      nextTestId,
    );

    transactionRepository.insert(ctx.db, {
      id: 'tx-1',
      type: 'expense',
      amountCents: toCents('500'),
      pocketId: created.id,
      occurredAt: '2026-12-07T10:00:00.000Z',
    });

    const archived = archivePocket(ctx.db, created.id);
    expect(archived.archivedAt).not.toBeNull();
    expect(pocketRepository.findAll(ctx.db)).toHaveLength(0);
    expect(transactionRepository.findByPocket(ctx.db, created.id)).toHaveLength(1);

    expect(() => archivePocket(ctx.db, 'missing')).toThrow(new DomainError('POCKET_NOT_FOUND'));
  });

  it('soft-deletes a pocket and rejects deleting it again', () => {
    const created = createPocket(
      ctx.db,
      {
        name: 'Temporal',
        icon: 'coffee',
        color: 'white',
        budgetCents: toCents('300'),
      },
      nextTestId,
    );

    const deleted = deletePocket(ctx.db, created.id);
    expect(deleted.deletedAt).not.toBeNull();
    expect(pocketRepository.findById(ctx.db, created.id)).toBeUndefined();

    expect(() => deletePocket(ctx.db, created.id)).toThrow(new DomainError('POCKET_NOT_FOUND'));
  });
});
