import {
  calculatePocketProgress,
  calculateTotalBalance,
  calculateTotalBudget,
} from '@/domain/balance';
import { ZERO_CENTS, cents, toCents } from '@/domain/money';

describe('domain/balance', () => {
  describe('calculatePocketProgress', () => {
    it('calculates remaining amount and progress ratio in normal range', () => {
      const result = calculatePocketProgress(toCents('1250.00'), toCents('5000.00'));

      expect(result).toEqual({
        spentCents: 125000,
        budgetCents: 500000,
        remainingCents: 375000,
        progress: 0.25,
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

  describe('totals', () => {
    it('sums balances including negative values and sums budgets accurately', () => {
      expect(calculateTotalBalance([])).toBe(0);
      expect(calculateTotalBalance([cents(50000), cents(-12500), cents(2500)])).toBe(40000);
      expect(calculateTotalBudget([toCents('4000'), toCents('1500.50')])).toBe(550050);
    });
  });
});
