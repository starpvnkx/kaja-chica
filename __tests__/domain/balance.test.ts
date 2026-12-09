import {
  calculateCarryOver,
  calculatePeriodBudget,
  calculatePocketBalance,
  calculatePocketProgress,
  calculateTotalBalance,
  calculateTotalBudget,
} from '@/domain/balance';
import { ZERO_CENTS, cents, toCents } from '@/domain/money';
import type { Transaction } from '@/domain/types';

describe('domain/balance', () => {
  describe('calculatePocketProgress', () => {
    it('calculates remaining amount and progress ratio in normal range', () => {
      const result = calculatePocketProgress(toCents('1250.00'), toCents('5000.00'));

      expect(result).toEqual({
        spentCents: 125000,
        budgetCents: 500000,
        remainingCents: 375000,
        progress: 0.25,
        nearLimit: false,
        critical: false,
        exceeded: false,
      });
    });

    it('marks exact 100% spent as not exceeded', () => {
      const result = calculatePocketProgress(toCents('2000'), toCents('2000'));
      expect(result.remainingCents).toBe(0);
      expect(result.progress).toBe(1);
      expect(result.exceeded).toBe(false);
    });

    it('marks overspent pockets as exceeded with negative remaining', () => {
      const result = calculatePocketProgress(toCents('2500'), toCents('2000'));
      expect(result.remainingCents).toBe(-50000);
      expect(result.progress).toBe(1.25);
      expect(result.exceeded).toBe(true);
    });

    it('handles zero budget safely without NaN or Infinity', () => {
      const idle = calculatePocketProgress(ZERO_CENTS, ZERO_CENTS);
      expect(idle.progress).toBe(0);
      expect(idle.exceeded).toBe(false);

      const overspent = calculatePocketProgress(toCents('10'), ZERO_CENTS);
      expect(overspent.progress).toBe(1);
      expect(overspent.exceeded).toBe(true);
    });
  });

  describe('carry-over and period budget', () => {
    it('tracks savedFromPreviousCents always and adds carryOverCents only when enabled', () => {
      // Budget C$500, spent C$400 last month -> C$100 savedFromPrevious -> C$600 effective when carryOver is true
      const withCarry = calculatePeriodBudget(toCents('500'), toCents('480'), toCents('400'), true);
      expect(withCarry.savedFromPreviousCents).toBe(10000);
      expect(withCarry.carryOverCents).toBe(10000);
      expect(withCarry.effectiveBudgetCents).toBe(60000);
      expect(withCarry.remainingCents).toBe(12000);
      expect(withCarry.progress).toBeCloseTo(0.8);
      expect(withCarry.nearLimit).toBe(true);
      expect(withCarry.exceeded).toBe(false);

      // With carryOver disabled, savedFromPreviousCents is still reported for stats, without inflating budget
      const withoutCarry = calculatePeriodBudget(
        toCents('500'),
        toCents('100'),
        toCents('300'),
        false,
      );
      expect(withoutCarry.savedFromPreviousCents).toBe(20000);
      expect(withoutCarry.carryOverCents).toBe(0);
      expect(withoutCarry.effectiveBudgetCents).toBe(50000);
    });

    it('uses amber (nearLimit) between 50% and 90% and coral (critical) above 90%', () => {
      const below = calculatePeriodBudget(toCents('500'), toCents('240'), ZERO_CENTS, false);
      expect(below.nearLimit).toBe(false);
      expect(below.critical).toBe(false);
      expect(below.exceeded).toBe(false);

      const atFifty = calculatePeriodBudget(toCents('500'), toCents('250'), ZERO_CENTS, false);
      expect(atFifty.nearLimit).toBe(true);
      expect(atFifty.critical).toBe(false);

      const atNinety = calculatePeriodBudget(toCents('500'), toCents('450'), ZERO_CENTS, false);
      expect(atNinety.nearLimit).toBe(true);
      expect(atNinety.critical).toBe(false);

      const aboveNinety = calculatePeriodBudget(toCents('500'), toCents('460'), ZERO_CENTS, false);
      expect(aboveNinety.nearLimit).toBe(false);
      expect(aboveNinety.critical).toBe(true);
      expect(aboveNinety.exceeded).toBe(false);

      const exceeded = calculatePeriodBudget(toCents('500'), toCents('550'), ZERO_CENTS, false);
      expect(exceeded.nearLimit).toBe(false);
      expect(exceeded.critical).toBe(true);
      expect(exceeded.exceeded).toBe(true);
    });

    it('applies net transferDeltaCents to effectiveBudgetCents', () => {
      const incoming = calculatePeriodBudget(
        toCents('500'),
        ZERO_CENTS,
        ZERO_CENTS,
        false,
        toCents('30'),
      );
      expect(incoming.effectiveBudgetCents).toBe(53000);

      const outgoing = calculatePeriodBudget(
        toCents('500'),
        ZERO_CENTS,
        ZERO_CENTS,
        false,
        cents(-3000),
      );
      expect(outgoing.effectiveBudgetCents).toBe(47000);
    });

    it('returns 0 carry-over when disabled or when previous period was overspent', () => {
      expect(calculateCarryOver(toCents('500'), toCents('400'), false)).toBe(0);
      expect(calculateCarryOver(toCents('500'), toCents('650'), true)).toBe(0);
    });
  });

  describe('calculatePocketBalance', () => {
    it('computes income + transfers in - expenses - transfers out while ignoring soft-deleted rows', () => {
      const txs: Transaction[] = [
        {
          id: '1',
          type: 'income',
          amountCents: toCents('1000'),
          pocketId: 'food',
          toPocketId: null,
          groupId: null,
          occurredAt: '2026-12-01T00:00:00.000Z',
          note: null,
          createdAt: '2026-12-01T00:00:00.000Z',
          updatedAt: '2026-12-01T00:00:00.000Z',
          deletedAt: null,
        },
        {
          id: '2',
          type: 'expense',
          amountCents: toCents('250'),
          pocketId: 'food',
          toPocketId: null,
          groupId: null,
          occurredAt: '2026-12-02T00:00:00.000Z',
          note: null,
          createdAt: '2026-12-02T00:00:00.000Z',
          updatedAt: '2026-12-02T00:00:00.000Z',
          deletedAt: null,
        },
        {
          id: '3',
          type: 'transfer',
          amountCents: toCents('150'),
          pocketId: 'fun',
          toPocketId: 'food',
          groupId: null,
          occurredAt: '2026-12-03T00:00:00.000Z',
          note: null,
          createdAt: '2026-12-03T00:00:00.000Z',
          updatedAt: '2026-12-03T00:00:00.000Z',
          deletedAt: null,
        },
        {
          id: '4',
          type: 'transfer',
          amountCents: toCents('100'),
          pocketId: 'food',
          toPocketId: 'savings',
          groupId: null,
          occurredAt: '2026-12-04T00:00:00.000Z',
          note: null,
          createdAt: '2026-12-04T00:00:00.000Z',
          updatedAt: '2026-12-04T00:00:00.000Z',
          deletedAt: null,
        },
        {
          id: '5',
          type: 'expense',
          amountCents: toCents('999'),
          pocketId: 'food',
          toPocketId: null,
          groupId: null,
          occurredAt: '2026-12-05T00:00:00.000Z',
          note: null,
          createdAt: '2026-12-05T00:00:00.000Z',
          updatedAt: '2026-12-05T00:00:00.000Z',
          deletedAt: '2026-12-06T00:00:00.000Z',
        },
      ];

      expect(calculatePocketBalance(txs, 'food')).toBe(80000);
      expect(calculatePocketBalance(txs, 'fun')).toBe(-15000);
      expect(calculatePocketBalance(txs, 'savings')).toBe(10000);
    });
  });

  describe('totals', () => {
    it('sums balances including negative values and sums budgets accurately', () => {
      expect(calculateTotalBalance([])).toBe(0);
      expect(calculateTotalBalance([cents(50000), cents(-12500), cents(2500)])).toBe(40000);
      expect(calculateTotalBudget([toCents('4000'), toCents('1500.50')])).toBe(550050);
    });
  });
});
