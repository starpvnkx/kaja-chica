import { index, integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import type { Cents } from '../domain/money';
import type { PeriodType, TransactionType } from '../domain/types';

export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});

export const pockets = sqliteTable(
  'pockets',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    icon: text('icon').notNull(),
    color: text('color').notNull(),
    budgetCents: integer('budget_cents').$type<Cents>().notNull(),
    period: text('period', { enum: ['weekly', 'monthly'] })
      .$type<PeriodType>()
      .notNull()
      .default('monthly'),
    carryOver: integer('carry_over', { mode: 'boolean' }).notNull().default(false),
    sortOrder: integer('sort_order').notNull().default(0),
    archivedAt: text('archived_at'),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
    deletedAt: text('deleted_at'),
  },
  (table) => [index('idx_pockets_sort_order').on(table.sortOrder)],
);

export const transactions = sqliteTable(
  'transactions',
  {
    id: text('id').primaryKey(),
    type: text('type', { enum: ['expense', 'income', 'transfer'] })
      .$type<TransactionType>()
      .notNull(),
    amountCents: integer('amount_cents').$type<Cents>().notNull(),
    pocketId: text('pocket_id')
      .notNull()
      .references(() => pockets.id),
    toPocketId: text('to_pocket_id').references(() => pockets.id),
    groupId: text('group_id'),
    occurredAt: text('occurred_at').notNull(),
    note: text('note'),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
    deletedAt: text('deleted_at'),
  },
  (table) => [
    index('idx_transactions_pocket_occurred').on(table.pocketId, table.occurredAt),
    index('idx_transactions_to_pocket_occurred').on(table.toPocketId, table.occurredAt),
    index('idx_transactions_group_id').on(table.groupId),
    index('idx_transactions_occurred_at').on(table.occurredAt),
  ],
);

export const distributionRules = sqliteTable('distribution_rules', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const distributionRuleItems = sqliteTable(
  'distribution_rule_items',
  {
    ruleId: text('rule_id')
      .notNull()
      .references(() => distributionRules.id),
    pocketId: text('pocket_id')
      .notNull()
      .references(() => pockets.id),
    percent: integer('percent').notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.ruleId, table.pocketId] }),
    index('idx_distribution_rule_items_rule').on(table.ruleId),
  ],
);

export type SettingRow = typeof settings.$inferSelect;
export type NewSettingRow = typeof settings.$inferInsert;

export type PocketRow = typeof pockets.$inferSelect;
export type NewPocketRow = typeof pockets.$inferInsert;

export type TransactionRow = typeof transactions.$inferSelect;
export type NewTransactionRow = typeof transactions.$inferInsert;

export type DistributionRuleRow = typeof distributionRules.$inferSelect;
export type NewDistributionRuleRow = typeof distributionRules.$inferInsert;

export type DistributionRuleItemRow = typeof distributionRuleItems.$inferSelect;
export type NewDistributionRuleItemRow = typeof distributionRuleItems.$inferInsert;
