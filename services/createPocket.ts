import type { Db } from '@/db/client';
import { pocketRepository } from '@/db/repositories/pocketRepository';
import { DomainError, type DomainErrorCode } from '@/domain/errors';
import { type CreatePocketInput, createPocketSchema } from '@/domain/schemas';
import type { Pocket } from '@/domain/types';
import { newId } from '@/lib/id';

const VALID_ERROR_CODES = new Set<string>([
  'INVALID_AMOUNT',
  'INVALID_POCKET_NAME',
  'INVALID_BUDGET',
  'POCKET_NOT_FOUND',
]);

function toDomainErrorCode(message: string | undefined): DomainErrorCode {
  if (message && VALID_ERROR_CODES.has(message)) {
    return message as DomainErrorCode;
  }
  return 'INVALID_POCKET_NAME';
}

export function createPocket(
  db: Db,
  input: CreatePocketInput,
  generateId: () => string = newId,
): Pocket {
  const parsed = createPocketSchema.safeParse(input);
  if (!parsed.success) {
    throw new DomainError(toDomainErrorCode(parsed.error.issues[0]?.message));
  }

  const data = parsed.data;
  return db.transaction((tx) => {
    const sortOrder = pocketRepository.getNextSortOrder(tx);
    return pocketRepository.insert(tx, {
      id: generateId(),
      name: data.name,
      icon: data.icon,
      color: data.color,
      budgetCents: data.budgetCents,
      period: data.period,
      carryOver: data.carryOver,
      sortOrder,
    });
  });
}
