import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useMemo } from 'react';

import { db } from '@/db/client';
import { pocketRepository } from '@/db/repositories/pocketRepository';
import { transactionRepository } from '@/db/repositories/transactionRepository';
import {
  calculatePeriodBudget,
  calculatePocketProgress,
  calculateTotalBudget,
} from '@/domain/balance';
import { type Cents, ZERO_CENTS, cents, sum } from '@/domain/money';
import { getCurrentPeriod, getPreviousPeriod, periodToIsoRange } from '@/domain/period';
import type { Pocket } from '@/domain/types';

export interface PocketSummary {
  readonly pocket: Pocket;
  readonly balanceCents: Cents;
  readonly spentCents: Cents;
  readonly carryOverCents: Cents;
  readonly effectiveBudgetCents: Cents;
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

function usePeriodIsoWindows() {
  return useMemo(() => {
    const now = new Date();
    const monthlyCurrent = getCurrentPeriod('monthly', now);
    const monthlyPrevious = getPreviousPeriod('monthly', monthlyCurrent);
    const weeklyCurrent = getCurrentPeriod('weekly', now);
    const weeklyPrevious = getPreviousPeriod('weekly', weeklyCurrent);

    return {
      monthlyCurrent: periodToIsoRange(monthlyCurrent),
      monthlyPrevious: periodToIsoRange(monthlyPrevious),
      weeklyCurrent: periodToIsoRange(weeklyCurrent),
      weeklyPrevious: periodToIsoRange(weeklyPrevious),
    };
  }, []);
}

function toCentsMap(
  rows: readonly { readonly pocketId: string; readonly spentCents: number }[],
): Map<string, Cents> {
  const map = new Map<string, Cents>();
  for (const row of rows) {
    map.set(row.pocketId, cents(Number(row.spentCents)));
  }
  return map;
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
  const windows = usePeriodIsoWindows();

  const { data: pockets = [] } = useLiveQuery(pocketRepository.findAllActiveQuery(db));
  const { data: balanceRows = [] } = useLiveQuery(
    transactionRepository.findPocketBalancesQuery(db),
  );
  const { data: monthlySpentRows = [] } = useLiveQuery(
    transactionRepository.findPocketSpentInRangeQuery(
      db,
      windows.monthlyCurrent.startIso,
      windows.monthlyCurrent.endIso,
    ),
    [windows.monthlyCurrent.startIso, windows.monthlyCurrent.endIso],
  );
  const { data: monthlyPrevSpentRows = [] } = useLiveQuery(
    transactionRepository.findPocketSpentInRangeQuery(
      db,
      windows.monthlyPrevious.startIso,
      windows.monthlyPrevious.endIso,
    ),
    [windows.monthlyPrevious.startIso, windows.monthlyPrevious.endIso],
  );
  const { data: weeklySpentRows = [] } = useLiveQuery(
    transactionRepository.findPocketSpentInRangeQuery(
      db,
      windows.weeklyCurrent.startIso,
      windows.weeklyCurrent.endIso,
    ),
    [windows.weeklyCurrent.startIso, windows.weeklyCurrent.endIso],
  );
  const { data: weeklyPrevSpentRows = [] } = useLiveQuery(
    transactionRepository.findPocketSpentInRangeQuery(
      db,
      windows.weeklyPrevious.startIso,
      windows.weeklyPrevious.endIso,
    ),
    [windows.weeklyPrevious.startIso, windows.weeklyPrevious.endIso],
  );

  return useMemo(() => {
    const balanceByPocket = new Map<string, Cents>();
    for (const row of balanceRows) {
      balanceByPocket.set(row.pocketId, cents(Number(row.balanceCents)));
    }

    const monthlySpent = toCentsMap(monthlySpentRows);
    const monthlyPrevSpent = toCentsMap(monthlyPrevSpentRows);
    const weeklySpent = toCentsMap(weeklySpentRows);
    const weeklyPrevSpent = toCentsMap(weeklyPrevSpentRows);

    const summaries: PocketSummary[] = pockets.map((pocket) => {
      const balanceCents = balanceByPocket.get(pocket.id) ?? ZERO_CENTS;
      const spentCents =
        (pocket.period === 'weekly' ? weeklySpent.get(pocket.id) : monthlySpent.get(pocket.id)) ??
        ZERO_CENTS;
      const previousSpentCents =
        (pocket.period === 'weekly'
          ? weeklyPrevSpent.get(pocket.id)
          : monthlyPrevSpent.get(pocket.id)) ?? ZERO_CENTS;

      const periodState = calculatePeriodBudget(
        pocket.budgetCents,
        spentCents,
        previousSpentCents,
        pocket.carryOver,
      );

      return {
        pocket,
        balanceCents,
        spentCents: periodState.spentCents,
        carryOverCents: periodState.carryOverCents,
        effectiveBudgetCents: periodState.effectiveBudgetCents,
        remainingCents: periodState.remainingCents,
        progress: periodState.progress,
        exceeded: periodState.exceeded,
      };
    });

    const totalBudgetCents = calculateTotalBudget(
      summaries.map((item) => item.effectiveBudgetCents),
    );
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
  }, [
    pockets,
    balanceRows,
    monthlySpentRows,
    monthlyPrevSpentRows,
    weeklySpentRows,
    weeklyPrevSpentRows,
  ]);
}

export function usePocketSummary(id: string | undefined): PocketSummary | undefined {
  const windows = usePeriodIsoWindows();
  const pocket = usePocket(id);
  const currentRange = pocket?.period === 'weekly' ? windows.weeklyCurrent : windows.monthlyCurrent;
  const previousRange =
    pocket?.period === 'weekly' ? windows.weeklyPrevious : windows.monthlyPrevious;

  const { data: balanceRows = [] } = useLiveQuery(
    transactionRepository.findPocketBalancesQuery(db, { includeArchived: true }),
    [id],
  );
  const { data: spentRows = [] } = useLiveQuery(
    transactionRepository.findPocketSpentInRangeQuery(
      db,
      currentRange.startIso,
      currentRange.endIso,
    ),
    [currentRange.startIso, currentRange.endIso, id],
  );
  const { data: prevSpentRows = [] } = useLiveQuery(
    transactionRepository.findPocketSpentInRangeQuery(
      db,
      previousRange.startIso,
      previousRange.endIso,
    ),
    [previousRange.startIso, previousRange.endIso, id],
  );

  return useMemo(() => {
    if (!pocket) {
      return undefined;
    }

    const balanceRow = balanceRows.find((row) => row.pocketId === pocket.id);
    const spentRow = spentRows.find((row) => row.pocketId === pocket.id);
    const prevSpentRow = prevSpentRows.find((row) => row.pocketId === pocket.id);
    const balanceCents = balanceRow ? cents(Number(balanceRow.balanceCents)) : ZERO_CENTS;
    const spentCents = spentRow ? cents(Number(spentRow.spentCents)) : ZERO_CENTS;
    const previousSpentCents = prevSpentRow ? cents(Number(prevSpentRow.spentCents)) : ZERO_CENTS;

    const periodState = calculatePeriodBudget(
      pocket.budgetCents,
      spentCents,
      previousSpentCents,
      pocket.carryOver,
    );

    return {
      pocket,
      balanceCents,
      spentCents: periodState.spentCents,
      carryOverCents: periodState.carryOverCents,
      effectiveBudgetCents: periodState.effectiveBudgetCents,
      remainingCents: periodState.remainingCents,
      progress: periodState.progress,
      exceeded: periodState.exceeded,
    };
  }, [pocket, balanceRows, spentRows, prevSpentRows]);
}
