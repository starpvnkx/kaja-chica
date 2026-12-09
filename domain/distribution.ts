import { DomainError } from './errors';
import { type Cents, ZERO_CENTS, add, cents, percentOf, subtract, sum } from './money';

export interface PercentageDistributionItem {
  readonly pocketId: string;
  readonly percent: number;
}

export interface ManualDistributionItem {
  readonly pocketId: string;
  readonly amountCents: Cents;
}

export interface EqualDistributionItem {
  readonly pocketId: string;
}

export interface Allocation {
  readonly pocketId: string;
  readonly amountCents: Cents;
}

export interface DistributionStrategy<TItem> {
  allocate(total: Cents, items: readonly TItem[]): Allocation[];
}

export const percentageDistributionStrategy: DistributionStrategy<PercentageDistributionItem> = {
  allocate(total: Cents, items: readonly PercentageDistributionItem[]): Allocation[] {
    if (total <= ZERO_CENTS) {
      throw new DomainError('AMOUNT_MUST_BE_POSITIVE');
    }
    if (items.length === 0) {
      throw new DomainError('EMPTY_ALLOCATIONS');
    }

    let percentSum = 0;
    for (const item of items) {
      if (!Number.isFinite(item.percent) || item.percent < 0 || item.percent > 100) {
        throw new DomainError('INVALID_RULE_PERCENTS');
      }
      percentSum += item.percent;
    }

    if (Math.round(percentSum * 100) !== 10000) {
      throw new DomainError('INVALID_RULE_PERCENTS');
    }

    const baseAllocations = items.map((item) => ({
      pocketId: item.pocketId,
      amountCents: percentOf(total, item.percent),
      percent: item.percent,
    }));

    const allocatedBase = sum(baseAllocations.map((entry) => entry.amountCents));
    const remainder = subtract(total, allocatedBase);

    if (remainder > ZERO_CENTS) {
      const targetIndex = baseAllocations.findIndex((entry) => entry.percent > 0);
      const target = baseAllocations[targetIndex]!;
      baseAllocations[targetIndex] = {
        ...target,
        amountCents: add(target.amountCents, remainder),
      };
    }

    return baseAllocations.map(({ pocketId, amountCents }) => ({
      pocketId,
      amountCents,
    }));
  },
};

export const equalDistributionStrategy: DistributionStrategy<EqualDistributionItem> = {
  allocate(total: Cents, items: readonly EqualDistributionItem[]): Allocation[] {
    if (total <= ZERO_CENTS) {
      throw new DomainError('AMOUNT_MUST_BE_POSITIVE');
    }
    if (items.length === 0) {
      throw new DomainError('EMPTY_ALLOCATIONS');
    }

    const count = items.length;
    const base = cents(Math.floor(total / count));
    const remainder = total % count;

    return items.map((item, index) => ({
      pocketId: item.pocketId,
      amountCents: index < remainder ? add(base, cents(1)) : base,
    }));
  },
};

export const manualDistributionStrategy: DistributionStrategy<ManualDistributionItem> = {
  allocate(total: Cents, items: readonly ManualDistributionItem[]): Allocation[] {
    if (total <= ZERO_CENTS) {
      throw new DomainError('AMOUNT_MUST_BE_POSITIVE');
    }
    if (items.length === 0) {
      throw new DomainError('EMPTY_ALLOCATIONS');
    }

    for (const item of items) {
      if (item.amountCents < ZERO_CENTS) {
        throw new DomainError('INVALID_AMOUNT');
      }
    }

    const allocated = sum(items.map((item) => item.amountCents));
    if (allocated !== total) {
      throw new DomainError('DISTRIBUTION_MISMATCH');
    }

    return items
      .filter((item) => item.amountCents > ZERO_CENTS)
      .map((item) => ({
        pocketId: item.pocketId,
        amountCents: item.amountCents,
      }));
  },
};

export const distributionStrategies = {
  percentage: percentageDistributionStrategy,
  equal: equalDistributionStrategy,
  manual: manualDistributionStrategy,
} as const;
