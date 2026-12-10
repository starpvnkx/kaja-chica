import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useCallback, useState } from 'react';

import { db } from '@/db/client';
import {
  type TransactionFilter,
  transactionRepository,
} from '@/db/repositories/transactionRepository';
import type { Transaction } from '@/domain/types';

export const DEFAULT_HISTORY_PAGE_SIZE = 50;

export interface PaginatedTransactionsResult {
  readonly transactions: readonly Transaction[];
  readonly totalCount: number;
  readonly hasMore: boolean;
  readonly loadMore: () => void;
}

export function usePocketTransactions(pocketId: string | undefined): Transaction[] {
  const { data } = useLiveQuery(transactionRepository.findByPocketQuery(db, pocketId ?? ''), [
    pocketId,
  ]);

  if (!pocketId) {
    return [];
  }
  return data ?? [];
}

export function usePaginatedPocketTransactions(
  pocketId: string | undefined,
  pageSize: number = DEFAULT_HISTORY_PAGE_SIZE,
): PaginatedTransactionsResult {
  const filter: TransactionFilter = pocketId ? { pocketId } : {};
  const result = useFilteredTransactions(filter, pageSize);

  if (!pocketId) {
    return {
      transactions: [],
      totalCount: 0,
      hasMore: false,
      loadMore: () => {},
    };
  }

  return result;
}

export function useFilteredTransactions(
  filter: TransactionFilter,
  pageSize: number = DEFAULT_HISTORY_PAGE_SIZE,
): PaginatedTransactionsResult {
  const filterKey = JSON.stringify(filter);
  const [pagination, setPagination] = useState<{
    readonly key: string;
    readonly limit: number;
  }>({ key: filterKey, limit: pageSize });

  const limit = pagination.key === filterKey ? pagination.limit : pageSize;

  const { data: rows = [] } = useLiveQuery(
    transactionRepository.findFilteredQuery(db, filter, { limit }),
    [filterKey, limit],
  );

  const { data: countRows = [] } = useLiveQuery(
    transactionRepository.countFilteredQuery(db, filter),
    [filterKey],
  );

  const totalCount = Number(countRows[0]?.count ?? 0);
  const hasMore = rows.length < totalCount;

  const loadMore = useCallback(() => {
    setPagination((prev) => {
      const base = prev.key === filterKey ? prev.limit : pageSize;
      if (base >= totalCount) {
        return prev;
      }
      return { key: filterKey, limit: base + pageSize };
    });
  }, [filterKey, pageSize, totalCount]);

  return {
    transactions: rows,
    totalCount,
    hasMore,
    loadMore,
  };
}

export function useTransaction(id: string | undefined): Transaction | undefined {
  const { data } = useLiveQuery(transactionRepository.findByIdQuery(db, id ?? ''), [id]);
  if (!id) {
    return undefined;
  }
  return data?.[0];
}
