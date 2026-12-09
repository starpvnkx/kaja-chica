import type { Db } from '@/db/client';
import { distributionRuleRepository } from '@/db/repositories/distributionRuleRepository';
import { pocketRepository } from '@/db/repositories/pocketRepository';
import { DomainError, type DomainErrorCode } from '@/domain/errors';
import { type UpdateDistributionRuleInput, updateDistributionRuleSchema } from '@/domain/schemas';
import type { DistributionRuleWithItems } from '@/domain/types';

const VALID_ERROR_CODES = new Set<string>([
  'RULE_NOT_FOUND',
  'INVALID_RULE_NAME',
  'INVALID_RULE_PERCENTS',
  'EMPTY_ALLOCATIONS',
  'POCKET_NOT_FOUND',
]);

function toDomainErrorCode(message: string | undefined): DomainErrorCode {
  if (message && VALID_ERROR_CODES.has(message)) {
    return message as DomainErrorCode;
  }
  return 'INVALID_RULE_PERCENTS';
}

export function updateDistributionRule(
  db: Db,
  input: UpdateDistributionRuleInput,
): DistributionRuleWithItems {
  const parsed = updateDistributionRuleSchema.safeParse(input);
  if (!parsed.success) {
    throw new DomainError(toDomainErrorCode(parsed.error.issues[0]?.message));
  }

  const data = parsed.data;
  const activeItems = data.items.filter((item) => item.percent > 0);

  return db.transaction((tx) => {
    for (const item of activeItems) {
      const pocket = pocketRepository.findById(tx, item.pocketId);
      if (!pocket) {
        throw new DomainError('POCKET_NOT_FOUND');
      }
    }

    const updated = distributionRuleRepository.update(tx, data.id, {
      name: data.name,
      items: activeItems,
    });

    if (!updated) {
      throw new DomainError('RULE_NOT_FOUND');
    }

    return updated;
  });
}
