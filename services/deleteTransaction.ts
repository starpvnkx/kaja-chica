import type { Db } from '@/db/client';
import { transactionRepository } from '@/db/repositories/transactionRepository';
import { DomainError } from '@/domain/errors';
import type { Transaction } from '@/domain/types';

export function deleteTransaction(db: Db, id: string): Transaction {
  return db.transaction((tx) => {
    const deleted = transactionRepository.softDelete(tx, id);
    if (!deleted) {
      throw new DomainError('TRANSACTION_NOT_FOUND');
    }
    return deleted;
  });
}
