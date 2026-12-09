import type { Cents } from './money';

export type PeriodType = 'weekly' | 'biweekly' | 'monthly';

export type TransactionType = 'expense' | 'income' | 'transfer';

export interface Pocket {
  readonly id: string;
  readonly name: string;
  readonly icon: string;
  readonly color: string;
  readonly budgetCents: Cents;
  readonly period: PeriodType;
  readonly carryOver: boolean;
  readonly sortOrder: number;
  readonly archivedAt: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly deletedAt: string | null;
}

export interface Transaction {
  readonly id: string;
  readonly type: TransactionType;
  readonly amountCents: Cents;
  readonly pocketId: string | null;
  readonly toPocketId: string | null;
  readonly groupId: string | null;
  readonly occurredAt: string;
  readonly note: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly deletedAt: string | null;
}

export interface DistributionRule {
  readonly id: string;
  readonly name: string;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly deletedAt: string | null;
}

export interface DistributionRuleItem {
  readonly ruleId: string;
  readonly pocketId: string;
  readonly percent: number;
}

export interface DistributionRuleWithItems extends DistributionRule {
  readonly items: readonly DistributionRuleItem[];
}
