import { type Cents, ZERO_CENTS, add, subtract, sum } from './money';
import type { Transaction } from './types';

export const NEAR_LIMIT_THRESHOLD = 0.8;

export interface PocketProgress {
  readonly spentCents: Cents;
  readonly budgetCents: Cents;
  readonly remainingCents: Cents;
  readonly progress: number;
  readonly nearLimit: boolean;
  readonly exceeded: boolean;
}

export interface PeriodBudgetSummary extends PocketProgress {
  readonly carryOverCents: Cents;
  readonly savedFromPreviousCents: Cents;
  readonly effectiveBudgetCents: Cents;
}

export function calculatePocketProgress(spentCents: Cents, budgetCents: Cents): PocketProgress {
  const remainingCents = subtract(budgetCents, spentCents);
  const exceeded = spentCents > budgetCents;
  const progress =
    budgetCents === ZERO_CENTS ? (spentCents > ZERO_CENTS ? 1 : 0) : spentCents / budgetCents;
  const nearLimit = !exceeded && progress >= NEAR_LIMIT_THRESHOLD;

  return {
    spentCents,
    budgetCents,
    remainingCents,
    progress,
    nearLimit,
    exceeded,
  };
}

export function calculatePeriodSavings(budgetCents: Cents, previousSpentCents: Cents): Cents {
  const unused = subtract(budgetCents, previousSpentCents);
  return unused > ZERO_CENTS ? unused : ZERO_CENTS;
}

export function calculateCarryOver(
  budgetCents: Cents,
  previousSpentCents: Cents,
  carryOverEnabled: boolean,
): Cents {
  if (!carryOverEnabled) {
    return ZERO_CENTS;
  }
  return calculatePeriodSavings(budgetCents, previousSpentCents);
}

export function calculatePeriodBudget(
  budgetCents: Cents,
  spentInPeriodCents: Cents,
  previousSpentCents: Cents,
  carryOverEnabled: boolean,
): PeriodBudgetSummary {
  const savedFromPreviousCents = calculatePeriodSavings(budgetCents, previousSpentCents);
  const carryOverCents = carryOverEnabled ? savedFromPreviousCents : ZERO_CENTS;
  const effectiveBudgetCents = add(budgetCents, carryOverCents);
  const progressState = calculatePocketProgress(spentInPeriodCents, effectiveBudgetCents);

  return {
    ...progressState,
    budgetCents,
    carryOverCents,
    savedFromPreviousCents,
    effectiveBudgetCents,
  };
}

export function calculatePocketBalance(
  transactions: readonly Transaction[],
  pocketId: string,
): Cents {
  let balance: Cents = ZERO_CENTS;

  for (const tx of transactions) {
    if (tx.deletedAt !== null) {
      continue;
    }
    if (tx.type === 'income' && tx.pocketId === pocketId) {
      balance = add(balance, tx.amountCents);
    } else if (tx.type === 'expense' && tx.pocketId === pocketId) {
      balance = subtract(balance, tx.amountCents);
    } else if (tx.type === 'transfer') {
      if (tx.pocketId === pocketId) {
        balance = subtract(balance, tx.amountCents);
      }
      if (tx.toPocketId === pocketId) {
        balance = add(balance, tx.amountCents);
      }
    }
  }

  return balance;
}

export function calculateTotalBalance(balances: readonly Cents[]): Cents {
  return sum(balances);
}

export function calculateTotalBudget(budgets: readonly Cents[]): Cents {
  return sum(budgets);
}
