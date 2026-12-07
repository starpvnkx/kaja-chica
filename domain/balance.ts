import { type Cents, ZERO_CENTS, subtract, sum } from './money';

export interface PocketProgress {
  readonly spentCents: Cents;
  readonly budgetCents: Cents;
  readonly remainingCents: Cents;
  readonly progress: number;
  readonly exceeded: boolean;
}

export function calculatePocketProgress(spentCents: Cents, budgetCents: Cents): PocketProgress {
  const remainingCents = subtract(budgetCents, spentCents);
  const exceeded = spentCents > budgetCents;
  const progress =
    budgetCents === ZERO_CENTS ? (spentCents > ZERO_CENTS ? 1 : 0) : spentCents / budgetCents;

  return {
    spentCents,
    budgetCents,
    remainingCents,
    progress,
    exceeded,
  };
}

export function calculateTotalBalance(balances: readonly Cents[]): Cents {
  return sum(balances);
}

export function calculateTotalBudget(budgets: readonly Cents[]): Cents {
  return sum(budgets);
}
