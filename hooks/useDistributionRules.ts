import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useMemo } from 'react';

import { db } from '@/db/client';
import { distributionRuleRepository } from '@/db/repositories/distributionRuleRepository';
import type { DistributionRuleItem, DistributionRuleWithItems } from '@/domain/types';

export function useDistributionRules(): DistributionRuleWithItems[] {
  const { data: rules = [] } = useLiveQuery(distributionRuleRepository.findAllRulesQuery(db));
  const { data: items = [] } = useLiveQuery(distributionRuleRepository.findAllItemsQuery(db));

  return useMemo(() => {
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
  }, [rules, items]);
}

export function useDistributionRule(id: string | undefined): DistributionRuleWithItems | undefined {
  const { data: ruleRows = [] } = useLiveQuery(
    distributionRuleRepository.findRuleByIdQuery(db, id ?? ''),
    [id],
  );
  const { data: itemRows = [] } = useLiveQuery(
    distributionRuleRepository.findItemsByRuleIdQuery(db, id ?? ''),
    [id],
  );

  return useMemo(() => {
    if (!id) {
      return undefined;
    }
    const rule = ruleRows[0];
    if (!rule) {
      return undefined;
    }
    return {
      ...rule,
      items: itemRows,
    };
  }, [id, ruleRows, itemRows]);
}
