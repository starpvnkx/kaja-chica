import {
  distributionStrategies,
  equalDistributionStrategy,
  manualDistributionStrategy,
  percentageDistributionStrategy,
} from '@/domain/distribution';
import { DomainError } from '@/domain/errors';
import { ZERO_CENTS, cents, sum, toCents } from '@/domain/money';

describe('domain/distribution', () => {
  describe('percentageDistributionStrategy', () => {
    it('allocates 50% / 30% / 20% of C$1,000.00 cleanly', () => {
      const result = distributionStrategies.percentage.allocate(toCents('1000.00'), [
        { pocketId: 'food', percent: 50 },
        { pocketId: 'savings', percent: 30 },
        { pocketId: 'fun', percent: 20 },
      ]);

      expect(result).toEqual([
        { pocketId: 'food', amountCents: 50000 },
        { pocketId: 'savings', amountCents: 30000 },
        { pocketId: 'fun', amountCents: 20000 },
      ]);
    });

    it('assigns rounding remainder cents to the first positive pocket so sum always equals total', () => {
      const total = toCents('1.01'); // 101 cents
      const result = percentageDistributionStrategy.allocate(total, [
        { pocketId: 'zero', percent: 0 },
        { pocketId: 'a', percent: 33.33 },
        { pocketId: 'b', percent: 33.33 },
        { pocketId: 'c', percent: 33.34 },
      ]);

      expect(sum(result.map((r) => r.amountCents))).toBe(total);
      expect(result[0]?.amountCents).toBe(0);
      expect(result[1]?.amountCents).toBe(35);
      expect(result[2]?.amountCents).toBe(33);
      expect(result[3]?.amountCents).toBe(33);
    });

    it('rejects invalid total, empty items, invalid percents, or sum != 100%', () => {
      expect(() =>
        percentageDistributionStrategy.allocate(ZERO_CENTS, [{ pocketId: 'a', percent: 100 }]),
      ).toThrow(new DomainError('AMOUNT_MUST_BE_POSITIVE'));

      expect(() => percentageDistributionStrategy.allocate(toCents('100'), [])).toThrow(
        new DomainError('EMPTY_ALLOCATIONS'),
      );

      expect(() =>
        percentageDistributionStrategy.allocate(toCents('100'), [
          { pocketId: 'a', percent: -10 },
          { pocketId: 'b', percent: 110 },
        ]),
      ).toThrow(new DomainError('INVALID_RULE_PERCENTS'));

      expect(() =>
        percentageDistributionStrategy.allocate(toCents('100'), [
          { pocketId: 'a', percent: 50 },
          { pocketId: 'b', percent: 30 },
        ]),
      ).toThrow(new DomainError('INVALID_RULE_PERCENTS'));
    });
  });

  describe('equalDistributionStrategy', () => {
    it('splits C$100.00 into 3 equal parts summing to exactly C$100.00 (33.34, 33.33, 33.33)', () => {
      const total = toCents('100.00');
      const result = equalDistributionStrategy.allocate(total, [
        { pocketId: 'p1' },
        { pocketId: 'p2' },
        { pocketId: 'p3' },
      ]);

      expect(result).toEqual([
        { pocketId: 'p1', amountCents: 3334 },
        { pocketId: 'p2', amountCents: 3333 },
        { pocketId: 'p3', amountCents: 3333 },
      ]);
      expect(sum(result.map((r) => r.amountCents))).toBe(total);
    });

    it('rejects non-positive total or empty items', () => {
      expect(() => equalDistributionStrategy.allocate(ZERO_CENTS, [{ pocketId: 'p1' }])).toThrow(
        new DomainError('AMOUNT_MUST_BE_POSITIVE'),
      );
      expect(() => equalDistributionStrategy.allocate(toCents('10'), [])).toThrow(
        new DomainError('EMPTY_ALLOCATIONS'),
      );
    });
  });

  describe('manualDistributionStrategy', () => {
    it('accepts exact sums and drops 0-cent entries', () => {
      const result = manualDistributionStrategy.allocate(toCents('1000'), [
        { pocketId: 'food', amountCents: toCents('700') },
        { pocketId: 'empty', amountCents: ZERO_CENTS },
        { pocketId: 'savings', amountCents: toCents('300') },
      ]);

      expect(result).toEqual([
        { pocketId: 'food', amountCents: 70000 },
        { pocketId: 'savings', amountCents: 30000 },
      ]);
    });

    it('rejects mismatches, negative items, non-positive total, and empty items', () => {
      expect(() =>
        manualDistributionStrategy.allocate(ZERO_CENTS, [
          { pocketId: 'a', amountCents: toCents('10') },
        ]),
      ).toThrow(new DomainError('AMOUNT_MUST_BE_POSITIVE'));

      expect(() => manualDistributionStrategy.allocate(toCents('10'), [])).toThrow(
        new DomainError('EMPTY_ALLOCATIONS'),
      );

      expect(() =>
        manualDistributionStrategy.allocate(toCents('10'), [
          { pocketId: 'a', amountCents: cents(-100) },
        ]),
      ).toThrow(new DomainError('INVALID_AMOUNT'));

      expect(() =>
        manualDistributionStrategy.allocate(toCents('1000'), [
          { pocketId: 'a', amountCents: toCents('600') },
          { pocketId: 'b', amountCents: toCents('300') },
        ]),
      ).toThrow(new DomainError('DISTRIBUTION_MISMATCH'));
    });
  });
});
