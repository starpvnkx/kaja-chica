import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useMemo } from 'react';

import { db } from '@/db/client';
import { pocketRepository } from '@/db/repositories/pocketRepository';
import { transactionRepository } from '@/db/repositories/transactionRepository';
import { calculatePocketProgress, calculateTotalBudget } from '@/domain/balance';
import { type Cents, ZERO_CENTS, cents, sum } from '@/domain/money';
import type { Pocket } from '@/domain/types';
import { getCurrentMonthRangeIso } from '@/lib/date';

export interface PocketSummary {
  readonly pocket: Pocket;
  readonly balanceCents: Cents;
  readonly spentCents: Cents;
  readonly remainingCents: Cents;
  readonly progress: number;
  readonly exceeded: boolean;
}

export interface PocketsOverview {
  readonly summaries: readonly PocketSummary[];
  readonly totalBudgetCents: Cents;
  readonly totalSpentCents: Cents;
  readonly totalRemainingCents: Cents;
  readonly totalProgress: number;
  readonly totalExceeded: boolean;
  readonly exceededCount: number;
}

export function usePockets(): Pocket[] {
  const { data } = useLiveQuery(pocketRepository.findAllActiveQuery(db));
  return data ?? [];
}

export function usePocket(id: string | undefined): Pocket | undefined {
  const { data } = useLiveQuery(pocketRepository.findByIdQuery(db, id ?? ''), [id]);
  if (!id) {
    return undefined;
  }
  return data?.[0];
}

export function usePocketSummaries(): PocketsOverview {
  const { startIso, endIso } = useMemo(() => getCurrentMonthRangeIso(), []);

  const { data: pockets = [] } = useLiveQuery(pocketRepository.findAllActiveQuery(db));
  const { data: balanceRows = [] } = useLiveQuery(
    transactionRepository.findPocketBalancesQuery(db),
  );
  const { data: spentRows = [] } = useLiveQuery(
    transactionRepository.findPocketSpentInRangeQuery(db, startIso, endIso),
    [startIso, endIso],
  );

  return useMemo(() => {
    const balanceByPocket = new Map<string, Cents>();
    for (const row of balanceRows) {
      balanceByPocket.set(row.pocketId, cents(Number(row.balanceCents)));
    }

    const spentByPocket = new Map<string, Cents>();
    for (const row of spentRows) {
      spentByPocket.set(row.pocketId, cents(Number(row.spentCents)));
    }

    const summaries: PocketSummary[] = pockets.map((pocket) => {
      const balanceCents = balanceByPocket.get(pocket.id) ?? ZERO_CENTS;
      const spentCents = spentByPocket.get(pocket.id) ?? ZERO_CENTS;
      const progressState = calculatePocketProgress(spentCents, pocket.budgetCents);

      return {
        pocket,
        balanceCents,
        spentCents,
        remainingCents: progressState.remainingCents,
        progress: progressState.progress,
        exceeded: progressState.exceeded,
      };
    });

    const totalBudgetCents = calculateTotalBudget(summaries.map((item) => item.pocket.budgetCents));
    const totalSpentCents = sum(summaries.map((item) => item.spentCents));
    const totalProgressState = calculatePocketProgress(totalSpentCents, totalBudgetCents);
    const exceededCount = summaries.filter((item) => item.exceeded).length;

    return {
      summaries,
      totalBudgetCents,
      totalSpentCents,
      totalRemainingCents: totalProgressState.remainingCents,
      totalProgress: totalProgressState.progress,
      totalExceeded: totalProgressState.exceeded,
      exceededCount,
    };
  }, [pockets, balanceRows, spentRows]);
}

export function usePocketSummary(id: string | undefined): PocketSummary | undefined {
  const { startIso, endIso } = useMemo(() => getCurrentMonthRangeIso(), []);

  const pocket = usePocket(id);
  const { data: balanceRows = [] } = useLiveQuery(
    transactionRepository.findPocketBalancesQuery(db, { includeArchived: true }),
    [id],
  );
  const { data: spentRows = [] } = useLiveQuery(
    transactionRepository.findPocketSpentInRangeQuery(db, startIso, endIso),
    [startIso, endIso, id],
  );

  return useMemo(() => {
    if (!pocket) {
      return undefined;
    }

    const balanceRow = balanceRows.find((row) => row.pocketId === pocket.id);
    const spentRow = spentRows.find((row) => row.pocketId === pocket.id);
    const balanceCents = balanceRow ? cents(Number(balanceRow.balanceCents)) : ZERO_CENTS;
    const spentCents = spentRow ? cents(Number(spentRow.spentCents)) : ZERO_CENTS;
    const progressState = calculatePocketProgress(spentCents, pocket.budgetCents);

    return {
      pocket,
      balanceCents,
      spentCents,
      remainingCents: progressState.remainingCents,
      progress: progressState.progress,
      exceeded: progressState.exceeded,
    };
  }, [pocket, balanceRows, spentRows]);
}
