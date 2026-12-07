import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { db } from '@/db/client';
import { transactionRepository } from '@/db/repositories/transactionRepository';
import type { Transaction } from '@/domain/types';

export function usePocketTransactions(pocketId: string | undefined): Transaction[] {
  const { data } = useLiveQuery(transactionRepository.findByPocketQuery(db, pocketId ?? ''), [
    pocketId,
  ]);

  if (!pocketId) {
    return [];
  }
  return data ?? [];
}

export function useTransaction(id: string | undefined): Transaction | undefined {
  const { data } = useLiveQuery(transactionRepository.findByIdQuery(db, id ?? ''), [id]);
  if (!id) {
    return undefined;
  }
  return data?.[0];
}
