import type { Db } from '@/db/client';
import { pocketRepository } from '@/db/repositories/pocketRepository';
import { transactionRepository } from '@/db/repositories/transactionRepository';
import { DomainError, type DomainErrorCode } from '@/domain/errors';
import { type UpdateTransactionInput, updateTransactionSchema } from '@/domain/schemas';
import type { Transaction } from '@/domain/types';

const VALID_ERROR_CODES = new Set<string>([
  'INVALID_AMOUNT',
  'AMOUNT_MUST_BE_POSITIVE',
  'INVALID_DATE',
  'POCKET_NOT_FOUND',
  'TRANSACTION_NOT_FOUND',
]);

function toDomainErrorCode(message: string | undefined): DomainErrorCode {
  if (message && VALID_ERROR_CODES.has(message)) {
    return message as DomainErrorCode;
  }
  return 'INVALID_AMOUNT';
}

export function updateTransaction(db: Db, input: UpdateTransactionInput): Transaction {
  const parsed = updateTransactionSchema.safeParse(input);
  if (!parsed.success) {
    throw new DomainError(toDomainErrorCode(parsed.error.issues[0]?.message));
  }

  const { id, ...fields } = parsed.data;
  return db.transaction((tx) => {
    if (fields.pocketId) {
      const pocket = pocketRepository.findById(tx, fields.pocketId);
      if (!pocket) {
        throw new DomainError('POCKET_NOT_FOUND');
      }
    }

    const updated = transactionRepository.update(tx, id, fields);
    if (!updated) {
      throw new DomainError('TRANSACTION_NOT_FOUND');
    }

    return updated;
  });
}
