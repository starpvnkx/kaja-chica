import type { Db } from '@/db/client';
import { pocketRepository } from '@/db/repositories/pocketRepository';
import { transactionRepository } from '@/db/repositories/transactionRepository';
import { manualDistributionStrategy } from '@/domain/distribution';
import { DomainError, type DomainErrorCode } from '@/domain/errors';
import { type DistributeIncomeInput, distributeIncomeSchema } from '@/domain/schemas';
import type { Transaction } from '@/domain/types';
import { newId } from '@/lib/id';

const VALID_ERROR_CODES = new Set<string>([
  'INVALID_AMOUNT',
  'AMOUNT_MUST_BE_POSITIVE',
  'INVALID_DATE',
  'POCKET_NOT_FOUND',
  'DISTRIBUTION_MISMATCH',
  'EMPTY_ALLOCATIONS',
]);

function toDomainErrorCode(message: string | undefined): DomainErrorCode {
  if (message && VALID_ERROR_CODES.has(message)) {
    return message as DomainErrorCode;
  }
  return 'INVALID_AMOUNT';
}

export interface DistributeIncomeResult {
  readonly groupId: string;
  readonly transactions: readonly Transaction[];
}

export function distributeIncome(
  db: Db,
  input: DistributeIncomeInput,
  generateId: () => string = newId,
): DistributeIncomeResult {
  const parsed = distributeIncomeSchema.safeParse(input);
  if (!parsed.success) {
    throw new DomainError(toDomainErrorCode(parsed.error.issues[0]?.message));
  }

  const data = parsed.data;
  if (data.allocations.length === 0) {
    return db.transaction((tx) => {
      const groupId = generateId();
      const created = transactionRepository.insert(tx, {
        id: generateId(),
        type: 'income',
        amountCents: data.totalCents,
        pocketId: null,
        groupId,
        occurredAt: data.occurredAt,
        note: data.note ?? null,
      });

      return {
        groupId,
        transactions: [created],
      };
    });
  }

  const allocations = manualDistributionStrategy.allocate(data.totalCents, data.allocations);

  return db.transaction((tx) => {
    for (const allocation of allocations) {
      const pocket = pocketRepository.findById(tx, allocation.pocketId);
      if (!pocket) {
        throw new DomainError('POCKET_NOT_FOUND');
      }
    }

    const groupId = generateId();
    const created = transactionRepository.insertMany(
      tx,
      allocations.map((allocation) => ({
        id: generateId(),
        type: 'income' as const,
        amountCents: allocation.amountCents,
        pocketId: allocation.pocketId,
        groupId,
        occurredAt: data.occurredAt,
        note: data.note ?? null,
      })),
    );

    return {
      groupId,
      transactions: created,
    };
  });
}
