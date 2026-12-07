import type { Db } from '@/db/client';
import { pocketRepository } from '@/db/repositories/pocketRepository';
import { DomainError, type DomainErrorCode } from '@/domain/errors';
import { type UpdatePocketInput, updatePocketSchema } from '@/domain/schemas';
import type { Pocket } from '@/domain/types';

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

export function updatePocket(db: Db, input: UpdatePocketInput): Pocket {
  const parsed = updatePocketSchema.safeParse(input);
  if (!parsed.success) {
    throw new DomainError(toDomainErrorCode(parsed.error.issues[0]?.message));
  }

  const { id, ...fields } = parsed.data;
  return db.transaction((tx) => {
    const updated = pocketRepository.update(tx, id, fields);
    if (!updated) {
      throw new DomainError('POCKET_NOT_FOUND');
    }
    return updated;
  });
}
