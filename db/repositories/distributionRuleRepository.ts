import { and, asc, eq, isNull } from 'drizzle-orm';

import type { Db } from '@/db/client';
import {
  type NewDistributionRuleItemRow,
  type NewDistributionRuleRow,
  distributionRuleItems,
  distributionRules,
} from '@/db/schema';
import type {
  DistributionRule,
  DistributionRuleItem,
  DistributionRuleWithItems,
} from '@/domain/types';
import { nowIso } from '@/lib/date';

export interface InsertRuleInput {
  readonly id: string;
  readonly name: string;
  readonly items: readonly { readonly pocketId: string; readonly percent: number }[];
  readonly createdAt?: string;
  readonly updatedAt?: string;
}

export interface UpdateRuleInput {
  readonly name: string;
  readonly items: readonly { readonly pocketId: string; readonly percent: number }[];
  readonly updatedAt?: string;
}

export const distributionRuleRepository = {
  findAllRulesQuery: (db: Db) =>
    db
      .select()
      .from(distributionRules)
      .where(isNull(distributionRules.deletedAt))
      .orderBy(asc(distributionRules.createdAt)),

  findAllItemsQuery: (db: Db) => db.select().from(distributionRuleItems),

  findRuleByIdQuery: (db: Db, id: string) =>
    db
      .select()
      .from(distributionRules)
      .where(and(eq(distributionRules.id, id), isNull(distributionRules.deletedAt)))
      .limit(1),

  findItemsByRuleIdQuery: (db: Db, ruleId: string) =>
    db.select().from(distributionRuleItems).where(eq(distributionRuleItems.ruleId, ruleId)),

  findAllWithItems: (db: Db): DistributionRuleWithItems[] => {
    const rules = distributionRuleRepository.findAllRulesQuery(db).all();
    if (rules.length === 0) {
      return [];
    }
    const items = distributionRuleRepository.findAllItemsQuery(db).all();
    const byRule = new Map<string, DistributionRuleItem[]>();
    for (const item of items) {
      const list = byRule.get(item.ruleId) ?? [];
      list.push(item);
      byRule.set(item.ruleId, list);
    }

    return rules.map((rule) => ({
      ...rule,
      items: byRule.get(rule.id) ?? [],
    }));
  },

  findByIdWithItems: (db: Db, id: string): DistributionRuleWithItems | undefined => {
    const rule = distributionRuleRepository.findRuleByIdQuery(db, id).get();
    if (!rule) {
      return undefined;
    }
    const items = distributionRuleRepository.findItemsByRuleIdQuery(db, id).all();
    return {
      ...rule,
      items,
    };
  },

  insert: (db: Db, input: InsertRuleInput): DistributionRuleWithItems => {
    const now = nowIso();
    const row: NewDistributionRuleRow = {
      id: input.id,
      name: input.name,
      createdAt: input.createdAt ?? now,
      updatedAt: input.updatedAt ?? input.createdAt ?? now,
      deletedAt: null,
    };

    const created = db.insert(distributionRules).values(row).returning().get();
    const itemRows: NewDistributionRuleItemRow[] = input.items.map((item) => ({
      ruleId: created.id,
      pocketId: item.pocketId,
      percent: item.percent,
    }));

    const createdItems =
      itemRows.length > 0
        ? db.insert(distributionRuleItems).values(itemRows).returning().all()
        : [];

    return {
      ...created,
      items: createdItems,
    };
  },

  update: (db: Db, id: string, input: UpdateRuleInput): DistributionRuleWithItems | undefined => {
    const updatedAt = input.updatedAt ?? nowIso();
    const updated = db
      .update(distributionRules)
      .set({
        name: input.name,
        updatedAt,
      })
      .where(and(eq(distributionRules.id, id), isNull(distributionRules.deletedAt)))
      .returning()
      .get();

    if (!updated) {
      return undefined;
    }

    db.delete(distributionRuleItems).where(eq(distributionRuleItems.ruleId, id)).run();

    const itemRows: NewDistributionRuleItemRow[] = input.items.map((item) => ({
      ruleId: id,
      pocketId: item.pocketId,
      percent: item.percent,
    }));

    const createdItems =
      itemRows.length > 0
        ? db.insert(distributionRuleItems).values(itemRows).returning().all()
        : [];

    return {
      ...updated,
      items: createdItems,
    };
  },

  softDelete: (db: Db, id: string, deletedAt: string = nowIso()): DistributionRule | undefined =>
    db
      .update(distributionRules)
      .set({
        deletedAt,
        updatedAt: deletedAt,
      })
      .where(and(eq(distributionRules.id, id), isNull(distributionRules.deletedAt)))
      .returning()
      .get(),
};
