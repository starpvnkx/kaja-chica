import type { Db } from '@/db/client';
import { distributionRuleRepository } from '@/db/repositories/distributionRuleRepository';
import { DomainError } from '@/domain/errors';
import type { DistributionRule } from '@/domain/types';

export function deleteDistributionRule(db: Db, id: string): DistributionRule {
  return db.transaction((tx) => {
    const deleted = distributionRuleRepository.softDelete(tx, id);
    if (!deleted) {
      throw new DomainError('RULE_NOT_FOUND');
    }
    return deleted;
  });
}
