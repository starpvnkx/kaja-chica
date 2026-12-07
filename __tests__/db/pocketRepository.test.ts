import { type TestDbContext, createTestDb } from '@/__tests__/helpers/testDb';
import { pocketRepository } from '@/db/repositories/pocketRepository';
import { toCents } from '@/domain/money';

describe('db/repositories/pocketRepository', () => {
  let ctx: TestDbContext;

  beforeEach(() => {
    ctx = createTestDb();
  });

  afterEach(() => {
    ctx.close();
  });

  it('inserts a pocket with defaults and retrieves it by id', () => {
    const created = pocketRepository.insert(ctx.db, {
      id: 'pocket-food',
      name: 'Comida',
      icon: 'utensils',
      color: 'lime',
      budgetCents: toCents('5000.00'),
      createdAt: '2026-12-07T10:00:00.000Z',
    });

    expect(created).toMatchObject({
      id: 'pocket-food',
      name: 'Comida',
      icon: 'utensils',
      color: 'lime',
      budgetCents: 500000,
      period: 'monthly',
      carryOver: false,
      sortOrder: 0,
      archivedAt: null,
      deletedAt: null,
      createdAt: '2026-12-07T10:00:00.000Z',
      updatedAt: '2026-12-07T10:00:00.000Z',
    });

    expect(pocketRepository.findById(ctx.db, 'pocket-food')).toEqual(created);
    expect(pocketRepository.findById(ctx.db, 'unknown')).toBeUndefined();
  });

  it('orders active pockets by sortOrder then createdAt and computes getNextSortOrder', () => {
    expect(pocketRepository.getNextSortOrder(ctx.db)).toBe(0);

    pocketRepository.insert(ctx.db, {
      id: 'p-2',
      name: 'Ocio',
      icon: 'sparkles',
      color: 'royal',
      budgetCents: toCents('1500'),
      sortOrder: 2,
      createdAt: '2026-12-07T10:00:00.000Z',
    });
    pocketRepository.insert(ctx.db, {
      id: 'p-1',
      name: 'Comida',
      icon: 'utensils',
      color: 'lime',
      budgetCents: toCents('4000'),
      sortOrder: 0,
      createdAt: '2026-12-07T11:00:00.000Z',
    });
    pocketRepository.insert(ctx.db, {
      id: 'p-0',
      name: 'Transporte',
      icon: 'bus',
      color: 'lime',
      budgetCents: toCents('1200'),
      sortOrder: 0,
      createdAt: '2026-12-07T09:00:00.000Z',
    });

    const ids = pocketRepository.findAll(ctx.db).map((p) => p.id);
    expect(ids).toEqual(['p-0', 'p-1', 'p-2']);
    expect(pocketRepository.getNextSortOrder(ctx.db)).toBe(3);
  });

  it('updates fields and updatedAt without overwriting other fields', () => {
    pocketRepository.insert(ctx.db, {
      id: 'p-1',
      name: 'Comida',
      icon: 'utensils',
      color: 'lime',
      budgetCents: toCents('4000'),
      period: 'monthly',
      carryOver: false,
      createdAt: '2026-12-07T10:00:00.000Z',
    });

    const updated = pocketRepository.update(ctx.db, 'p-1', {
      name: 'Alimentación',
      budgetCents: toCents('4500.50'),
      carryOver: true,
      updatedAt: '2026-12-07T12:00:00.000Z',
    });

    expect(updated).toMatchObject({
      id: 'p-1',
      name: 'Alimentación',
      icon: 'utensils',
      budgetCents: 450050,
      carryOver: true,
      updatedAt: '2026-12-07T12:00:00.000Z',
    });
  });

  it('archives and unarchives pockets while keeping findById and includeArchived working', () => {
    pocketRepository.insert(ctx.db, {
      id: 'p-1',
      name: 'Viaje',
      icon: 'plane',
      color: 'lime',
      budgetCents: toCents('10000'),
      createdAt: '2026-12-07T10:00:00.000Z',
    });

    const archived = pocketRepository.archive(ctx.db, 'p-1', '2026-12-08T10:00:00.000Z');
    expect(archived?.archivedAt).toBe('2026-12-08T10:00:00.000Z');
    expect(pocketRepository.findAll(ctx.db)).toHaveLength(0);
    expect(pocketRepository.findAll(ctx.db, { includeArchived: true })).toHaveLength(1);
    expect(pocketRepository.findById(ctx.db, 'p-1')?.archivedAt).toBe('2026-12-08T10:00:00.000Z');

    const unarchived = pocketRepository.unarchive(ctx.db, 'p-1', '2026-12-09T10:00:00.000Z');
    expect(unarchived?.archivedAt).toBeNull();
    expect(pocketRepository.findAll(ctx.db)).toHaveLength(1);
  });

  it('soft deletes pockets and excludes them from reads and updates', () => {
    pocketRepository.insert(ctx.db, {
      id: 'p-1',
      name: 'Temporal',
      icon: 'tag',
      color: 'lime',
      budgetCents: toCents('500'),
    });

    const deleted = pocketRepository.softDelete(ctx.db, 'p-1', '2026-12-08T10:00:00.000Z');
    expect(deleted?.deletedAt).toBe('2026-12-08T10:00:00.000Z');
    expect(pocketRepository.findById(ctx.db, 'p-1')).toBeUndefined();
    expect(pocketRepository.findAll(ctx.db, { includeArchived: true })).toHaveLength(0);
    expect(pocketRepository.update(ctx.db, 'p-1', { name: 'Nuevo' })).toBeUndefined();
  });

  it('supports atomic rollbacks inside db.transaction', () => {
    expect(() =>
      ctx.db.transaction((tx) => {
        pocketRepository.insert(tx, {
          id: 'p-tx',
          name: 'En transacción',
          icon: 'wallet',
          color: 'lime',
          budgetCents: toCents('1000'),
        });
        throw new Error('force rollback');
      }),
    ).toThrow('force rollback');

    expect(pocketRepository.findById(ctx.db, 'p-tx')).toBeUndefined();
  });
});
