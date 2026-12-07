import type { Db } from '@/db/client';
import { pocketRepository } from '@/db/repositories/pocketRepository';
import { transactionRepository } from '@/db/repositories/transactionRepository';
import { DomainError, type DomainErrorCode } from '@/domain/errors';
import { type CreateExpenseInput, createExpenseSchema } from '@/domain/schemas';
import type { Transaction } from '@/domain/types';
import { newId } from '@/lib/id';

const VALID_ERROR_CODES = new Set<string>([
  'INVALID_AMOUNT',
  'AMOUNT_MUST_BE_POSITIVE',
  'INVALID_DATE',
  'POCKET_NOT_FOUND',
]);

function toDomainErrorCode(message: string | undefined): DomainErrorCode {
  if (message && VALID_ERROR_CODES.has(message)) {
    return message as DomainErrorCode;
  }
  return 'INVALID_AMOUNT';
}

export function createExpense(
  db: Db,
  input: CreateExpenseInput,
  generateId: () => string = newId,
): Transaction {
  const parsed = createExpenseSchema.safeParse(input);
  if (!parsed.success) {
    throw new DomainError(toDomainErrorCode(parsed.error.issues[0]?.message));
  }

  const data = parsed.data;
  return db.transaction((tx) => {
    const pocket = pocketRepository.findById(tx, data.pocketId);
    if (!pocket) {
      throw new DomainError('POCKET_NOT_FOUND');
    }

    return transactionRepository.insert(tx, {
      id: generateId(),
      type: 'expense',
      amountCents: data.amountCents,
      pocketId: data.pocketId,
      occurredAt: data.occurredAt,
      note: data.note ?? null,
    });
  });
}
