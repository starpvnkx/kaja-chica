import type { Db } from '@/db/client';
import { transactionRepository } from '@/db/repositories/transactionRepository';
import { DomainError } from '@/domain/errors';
import type { Transaction } from '@/domain/types';

export function undoTransactionGroup(db: Db, groupId: string): Transaction[] {
  const trimmed = groupId.trim();
  if (trimmed.length === 0) {
    throw new DomainError('TRANSACTION_NOT_FOUND');
  }

  return db.transaction((tx) => {
    const deleted = transactionRepository.softDeleteByGroupId(tx, trimmed);
    if (deleted.length === 0) {
      throw new DomainError('TRANSACTION_NOT_FOUND');
    }
    return deleted;
  });
}
