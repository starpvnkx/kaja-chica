import { type TestDbContext, createTestDb } from '@/__tests__/helpers/testDb';
import { distributionRuleRepository } from '@/db/repositories/distributionRuleRepository';
import { transactionRepository } from '@/db/repositories/transactionRepository';
import { DomainError } from '@/domain/errors';
import { toCents } from '@/domain/money';
import { createDistributionRule } from '@/services/createDistributionRule';
import { createPocket } from '@/services/createPocket';
import { deleteDistributionRule } from '@/services/deleteDistributionRule';
import { distributeIncome } from '@/services/distributeIncome';
import { transferBetweenPockets } from '@/services/transferBetweenPockets';
import { undoTransactionGroup } from '@/services/undoTransactionGroup';
import { updateDistributionRule } from '@/services/updateDistributionRule';

describe('services/income and distribution rules', () => {
  let ctx: TestDbContext;
  let seq: number;
  const nextId = () => {
    seq += 1;
    return `id-${seq}`;
  };

  beforeEach(() => {
    ctx = createTestDb();
    seq = 0;

    createPocket(
      ctx.db,
      { name: 'Comida', icon: 'utensils', color: 'lime', budgetCents: toCents('5000') },
      () => 'p-food',
    );
    createPocket(
      ctx.db,
      { name: 'Ahorro', icon: 'piggy-bank', color: 'royal', budgetCents: toCents('3000') },
      () => 'p-save',
    );
    createPocket(
      ctx.db,
      { name: 'Ocio', icon: 'sparkles', color: 'coral', budgetCents: toCents('2000') },
      () => 'p-fun',
    );
  });

  afterEach(() => {
    ctx.close();
  });

  describe('distributeIncome', () => {
    it('creates multiple income rows atomically sharing one groupId', () => {
      const result = distributeIncome(
        ctx.db,
        {
          totalCents: toCents('1000'),
          allocations: [
            { pocketId: 'p-food', amountCents: toCents('500') },
            { pocketId: 'p-save', amountCents: toCents('300') },
            { pocketId: 'p-fun', amountCents: toCents('200') },
          ],
          occurredAt: '2026-12-07T10:00:00.000Z',
          note: 'Quincena',
        },
        nextId,
      );

      expect(result.transactions).toHaveLength(3);
      expect(transactionRepository.findByGroupId(ctx.db, result.groupId)).toHaveLength(3);
      expect(transactionRepository.getPocketBalanceCents(ctx.db, 'p-food')).toBe(50000);
      expect(transactionRepository.getPocketBalanceCents(ctx.db, 'p-save')).toBe(30000);
      expect(transactionRepository.getPocketBalanceCents(ctx.db, 'p-fun')).toBe(20000);
    });

    it('records a general income directly into Money Central when allocations are empty', () => {
      const result = distributeIncome(
        ctx.db,
        {
          totalCents: toCents('2500'),
          allocations: [],
          occurredAt: '2026-12-08T09:00:00.000Z',
          note: 'Salario',
        },
        nextId,
      );

      expect(result.transactions).toHaveLength(1);
      expect(result.transactions[0]?.pocketId).toBeNull();
      expect(result.transactions[0]?.amountCents).toBe(250000);

      const totals = transactionRepository
        .findPeriodTotalsQuery(ctx.db, '2026-12-01T00:00:00.000Z', '2027-01-01T00:00:00.000Z')
        .get();
      expect(Number(totals?.incomeCents ?? 0)).toBe(250000);
    });

    it('rejects mismatched allocations or unknown pocket without partial writes', () => {
      expect(() =>
        distributeIncome(
          ctx.db,
          {
            totalCents: toCents('1000'),
            allocations: [{ pocketId: 'p-food', amountCents: toCents('800') }],
            occurredAt: '2026-12-07T10:00:00.000Z',
          },
          nextId,
        ),
      ).toThrow(new DomainError('DISTRIBUTION_MISMATCH'));

      expect(() =>
        distributeIncome(
          ctx.db,
          {
            totalCents: toCents('1000'),
            allocations: [
              { pocketId: 'p-food', amountCents: toCents('500') },
              { pocketId: 'missing', amountCents: toCents('500') },
            ],
            occurredAt: '2026-12-07T10:00:00.000Z',
          },
          nextId,
        ),
      ).toThrow(new DomainError('POCKET_NOT_FOUND'));

      expect(transactionRepository.getPocketBalanceCents(ctx.db, 'p-food')).toBe(0);
    });
  });

  describe('distribution rules CRUD', () => {
    it('creates, updates, and soft-deletes a distribution rule summing to 100%', () => {
      const created = createDistributionRule(
        ctx.db,
        {
          name: 'Quincena',
          items: [
            { pocketId: 'p-food', percent: 50 },
            { pocketId: 'p-save', percent: 30 },
            { pocketId: 'p-fun', percent: 20 },
          ],
        },
        nextId,
      );

      expect(created.name).toBe('Quincena');
      expect(created.items).toHaveLength(3);
      expect(distributionRuleRepository.findAllWithItems(ctx.db)).toHaveLength(1);

      const updated = updateDistributionRule(ctx.db, {
        id: created.id,
        name: 'Quincena ajustada',
        items: [
          { pocketId: 'p-food', percent: 60 },
          { pocketId: 'p-save', percent: 40 },
        ],
      });

      expect(updated.name).toBe('Quincena ajustada');
      expect(updated.items).toHaveLength(2);
      expect(distributionRuleRepository.findByIdWithItems(ctx.db, created.id)?.items).toHaveLength(
        2,
      );

      const deleted = deleteDistributionRule(ctx.db, created.id);
      expect(deleted.deletedAt).not.toBeNull();
      expect(distributionRuleRepository.findAllWithItems(ctx.db)).toHaveLength(0);
      expect(() => deleteDistributionRule(ctx.db, created.id)).toThrow(
        new DomainError('RULE_NOT_FOUND'),
      );
    });

    it('rejects rules whose percents do not sum to 100% or reference missing pockets', () => {
      expect(() =>
        createDistributionRule(
          ctx.db,
          {
            name: 'Incompleta',
            items: [
              { pocketId: 'p-food', percent: 50 },
              { pocketId: 'p-save', percent: 30 },
            ],
          },
          nextId,
        ),
      ).toThrow(new DomainError('INVALID_RULE_PERCENTS'));

      expect(() =>
        createDistributionRule(
          ctx.db,
          {
            name: 'Con bolsillo faltante',
            items: [{ pocketId: 'missing', percent: 100 }],
          },
          nextId,
        ),
      ).toThrow(new DomainError('POCKET_NOT_FOUND'));
    });
  });

  describe('transferBetweenPockets & undoTransactionGroup', () => {
    it('transfers budget between distinct pockets and keeps total unchanged', () => {
      const tx = transferBetweenPockets(
        ctx.db,
        {
          amountCents: toCents('30'),
          fromPocketId: 'p-fun',
          toPocketId: 'p-food',
          occurredAt: '2026-12-09T12:00:00.000Z',
          note: 'Ajuste comida',
        },
        nextId,
      );

      expect(tx.type).toBe('transfer');
      expect(transactionRepository.getPocketBalanceCents(ctx.db, 'p-fun')).toBe(-3000);
      expect(transactionRepository.getPocketBalanceCents(ctx.db, 'p-food')).toBe(3000);

      const rangeRows = transactionRepository
        .findTransfersInRangeQuery(ctx.db, '2026-12-01T00:00:00.000Z', '2027-01-01T00:00:00.000Z')
        .all();
      expect(rangeRows).toHaveLength(1);
      expect(rangeRows[0]).toEqual({
        fromPocketId: 'p-fun',
        toPocketId: 'p-food',
        amountCents: 3000,
      });
    });

    it('rejects same-pocket transfer and missing pockets', () => {
      expect(() =>
        transferBetweenPockets(
          ctx.db,
          {
            amountCents: toCents('30'),
            fromPocketId: 'p-fun',
            toPocketId: 'p-fun',
            occurredAt: '2026-12-09T12:00:00.000Z',
          },
          nextId,
        ),
      ).toThrow(new DomainError('SAME_POCKET_TRANSFER'));

      expect(() =>
        transferBetweenPockets(
          ctx.db,
          {
            amountCents: toCents('30'),
            fromPocketId: 'p-fun',
            toPocketId: 'missing',
            occurredAt: '2026-12-09T12:00:00.000Z',
          },
          nextId,
        ),
      ).toThrow(new DomainError('POCKET_NOT_FOUND'));
    });

    it('undoes all rows sharing a groupId atomically', () => {
      const { groupId } = distributeIncome(
        ctx.db,
        {
          totalCents: toCents('1000'),
          allocations: [
            { pocketId: 'p-food', amountCents: toCents('600') },
            { pocketId: 'p-save', amountCents: toCents('400') },
          ],
          occurredAt: '2026-12-09T12:00:00.000Z',
        },
        nextId,
      );

      const deleted = undoTransactionGroup(ctx.db, groupId);
      expect(deleted).toHaveLength(2);
      expect(transactionRepository.findByGroupId(ctx.db, groupId)).toHaveLength(0);
      expect(transactionRepository.getPocketBalanceCents(ctx.db, 'p-food')).toBe(0);
      expect(transactionRepository.getPocketBalanceCents(ctx.db, 'p-save')).toBe(0);

      expect(() => undoTransactionGroup(ctx.db, groupId)).toThrow(
        new DomainError('TRANSACTION_NOT_FOUND'),
      );
      expect(() => undoTransactionGroup(ctx.db, '')).toThrow(
        new DomainError('TRANSACTION_NOT_FOUND'),
      );
    });
  });
});
