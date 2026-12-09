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
import type { PeriodType, Pocket } from '@/domain/types';

export interface PocketSummary {
  readonly pocket: Pocket;
  readonly balanceCents: Cents;
  readonly spentCents: Cents;
  readonly carryOverCents: Cents;
  readonly savedFromPreviousCents: Cents;
  readonly effectiveBudgetCents: Cents;
  readonly remainingCents: Cents;
  readonly progress: number;
  readonly nearLimit: boolean;
  readonly critical: boolean;
  readonly exceeded: boolean;
}

export interface PocketsOverview {
  readonly summaries: readonly PocketSummary[];
  readonly totalBudgetCents: Cents;
  readonly totalSpentCents: Cents;
  readonly totalSavedFromPreviousCents: Cents;
  readonly totalRemainingCents: Cents;
  readonly totalProgress: number;
  readonly totalNearLimit: boolean;
  readonly totalCritical: boolean;
  readonly totalExceeded: boolean;
  readonly exceededCount: number;
  readonly nearLimitCount: number;
}

function usePeriodIsoWindows() {
  return useMemo(() => {
    const now = new Date();
    const monthlyCurrent = getCurrentPeriod('monthly', now);
    const monthlyPrevious = getPreviousPeriod('monthly', monthlyCurrent);
    const biweeklyCurrent = getCurrentPeriod('biweekly', now);
    const biweeklyPrevious = getPreviousPeriod('biweekly', biweeklyCurrent);
    const weeklyCurrent = getCurrentPeriod('weekly', now);
    const weeklyPrevious = getPreviousPeriod('weekly', weeklyCurrent);

    return {
      monthlyCurrent: periodToIsoRange(monthlyCurrent),
      monthlyPrevious: periodToIsoRange(monthlyPrevious),
      biweeklyCurrent: periodToIsoRange(biweeklyCurrent),
      biweeklyPrevious: periodToIsoRange(biweeklyPrevious),
      weeklyCurrent: periodToIsoRange(weeklyCurrent),
      weeklyPrevious: periodToIsoRange(weeklyPrevious),
    };
  }, []);
}

function toSpentMap(
  rows: readonly { readonly pocketId: string | null; readonly spentCents: number }[],
): Map<string, Cents> {
  const map = new Map<string, Cents>();
  for (const row of rows) {
    if (row.pocketId) {
      map.set(row.pocketId, cents(Number(row.spentCents)));
    }
  }
  return map;
}

function toTransferDeltaMap(
  rows: readonly {
    readonly fromPocketId: string | null;
    readonly toPocketId: string | null;
    readonly amountCents: number;
  }[],
): Map<string, Cents> {
  const map = new Map<string, Cents>();
  for (const row of rows) {
    const amount = Number(row.amountCents);
    if (row.fromPocketId) {
      const prev = map.get(row.fromPocketId) ?? ZERO_CENTS;
      map.set(row.fromPocketId, cents(prev - amount));
    }
    if (row.toPocketId) {
      const prev = map.get(row.toPocketId) ?? ZERO_CENTS;
      map.set(row.toPocketId, cents(prev + amount));
    }
  }
  return map;
}

function selectByPeriod<T>(
  period: PeriodType,
  maps: { readonly weekly: T; readonly biweekly: T; readonly monthly: T },
): T {
  switch (period) {
    case 'weekly':
      return maps.weekly;
    case 'biweekly':
      return maps.biweekly;
    case 'monthly':
    default:
      return maps.monthly;
  }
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

  const { data: biweeklySpentRows = [] } = useLiveQuery(
    transactionRepository.findPocketSpentInRangeQuery(
      db,
      windows.biweeklyCurrent.startIso,
      windows.biweeklyCurrent.endIso,
    ),
    [windows.biweeklyCurrent.startIso, windows.biweeklyCurrent.endIso],
  );
  const { data: biweeklyPrevSpentRows = [] } = useLiveQuery(
    transactionRepository.findPocketSpentInRangeQuery(
      db,
      windows.biweeklyPrevious.startIso,
      windows.biweeklyPrevious.endIso,
    ),
    [windows.biweeklyPrevious.startIso, windows.biweeklyPrevious.endIso],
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

  const { data: monthlyTransferRows = [] } = useLiveQuery(
    transactionRepository.findTransfersInRangeQuery(
      db,
      windows.monthlyCurrent.startIso,
      windows.monthlyCurrent.endIso,
    ),
    [windows.monthlyCurrent.startIso, windows.monthlyCurrent.endIso],
  );
  const { data: biweeklyTransferRows = [] } = useLiveQuery(
    transactionRepository.findTransfersInRangeQuery(
      db,
      windows.biweeklyCurrent.startIso,
      windows.biweeklyCurrent.endIso,
    ),
    [windows.biweeklyCurrent.startIso, windows.biweeklyCurrent.endIso],
  );
  const { data: weeklyTransferRows = [] } = useLiveQuery(
    transactionRepository.findTransfersInRangeQuery(
      db,
      windows.weeklyCurrent.startIso,
      windows.weeklyCurrent.endIso,
    ),
    [windows.weeklyCurrent.startIso, windows.weeklyCurrent.endIso],
  );

  return useMemo(() => {
    const balanceByPocket = new Map<string, Cents>();
    for (const row of balanceRows) {
      balanceByPocket.set(row.pocketId, cents(Number(row.balanceCents)));
    }

    const spentMaps = {
      monthly: toSpentMap(monthlySpentRows),
      biweekly: toSpentMap(biweeklySpentRows),
      weekly: toSpentMap(weeklySpentRows),
    };
    const prevSpentMaps = {
      monthly: toSpentMap(monthlyPrevSpentRows),
      biweekly: toSpentMap(biweeklyPrevSpentRows),
      weekly: toSpentMap(weeklyPrevSpentRows),
    };
    const transferDeltaMaps = {
      monthly: toTransferDeltaMap(monthlyTransferRows),
      biweekly: toTransferDeltaMap(biweeklyTransferRows),
      weekly: toTransferDeltaMap(weeklyTransferRows),
    };

    const summaries: PocketSummary[] = pockets.map((pocket) => {
      const balanceCents = balanceByPocket.get(pocket.id) ?? ZERO_CENTS;
      const spentCents = selectByPeriod(pocket.period, spentMaps).get(pocket.id) ?? ZERO_CENTS;
      const previousSpentCents =
        selectByPeriod(pocket.period, prevSpentMaps).get(pocket.id) ?? ZERO_CENTS;
      const transferDeltaCents =
        selectByPeriod(pocket.period, transferDeltaMaps).get(pocket.id) ?? ZERO_CENTS;

      const periodState = calculatePeriodBudget(
        pocket.budgetCents,
        spentCents,
        previousSpentCents,
        pocket.carryOver,
        transferDeltaCents,
      );

      return {
        pocket,
        balanceCents,
        spentCents: periodState.spentCents,
        carryOverCents: periodState.carryOverCents,
        savedFromPreviousCents: periodState.savedFromPreviousCents,
        effectiveBudgetCents: periodState.effectiveBudgetCents,
        remainingCents: periodState.remainingCents,
        progress: periodState.progress,
        nearLimit: periodState.nearLimit,
        critical: periodState.critical,
        exceeded: periodState.exceeded,
      };
    });

    const totalBudgetCents = calculateTotalBudget(
      summaries.map((item) => item.effectiveBudgetCents),
    );
    const totalSpentCents = sum(summaries.map((item) => item.spentCents));
    const totalSavedFromPreviousCents = sum(summaries.map((item) => item.savedFromPreviousCents));
    const totalProgressState = calculatePocketProgress(totalSpentCents, totalBudgetCents);
    const exceededCount = summaries.filter((item) => item.exceeded).length;
    const nearLimitCount = summaries.filter((item) => item.nearLimit).length;

    return {
      summaries,
      totalBudgetCents,
      totalSpentCents,
      totalSavedFromPreviousCents,
      totalRemainingCents: totalProgressState.remainingCents,
      totalProgress: totalProgressState.progress,
      totalNearLimit: totalProgressState.nearLimit,
      totalCritical: totalProgressState.critical,
      totalExceeded: totalProgressState.exceeded,
      exceededCount,
      nearLimitCount,
    };
  }, [
    pockets,
    balanceRows,
    monthlySpentRows,
    monthlyPrevSpentRows,
    biweeklySpentRows,
    biweeklyPrevSpentRows,
    weeklySpentRows,
    weeklyPrevSpentRows,
    monthlyTransferRows,
    biweeklyTransferRows,
    weeklyTransferRows,
  ]);
}

export function usePocketSummary(id: string | undefined): PocketSummary | undefined {
  const windows = usePeriodIsoWindows();
  const pocket = usePocket(id);
  const currentRange = selectByPeriod(pocket?.period ?? 'monthly', {
    weekly: windows.weeklyCurrent,
    biweekly: windows.biweeklyCurrent,
    monthly: windows.monthlyCurrent,
  });
  const previousRange = selectByPeriod(pocket?.period ?? 'monthly', {
    weekly: windows.weeklyPrevious,
    biweekly: windows.biweeklyPrevious,
    monthly: windows.monthlyPrevious,
  });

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
  const { data: transferRows = [] } = useLiveQuery(
    transactionRepository.findTransfersInRangeQuery(db, currentRange.startIso, currentRange.endIso),
    [currentRange.startIso, currentRange.endIso, id],
  );

  return useMemo(() => {
    if (!pocket) {
      return undefined;
    }

    const balanceRow = balanceRows.find((row) => row.pocketId === pocket.id);
    const spentRow = spentRows.find((row) => row.pocketId === pocket.id);
    const prevSpentRow = prevSpentRows.find((row) => row.pocketId === pocket.id);
    const transferDeltaCents = toTransferDeltaMap(transferRows).get(pocket.id) ?? ZERO_CENTS;

    const balanceCents = balanceRow ? cents(Number(balanceRow.balanceCents)) : ZERO_CENTS;
    const spentCents = spentRow ? cents(Number(spentRow.spentCents)) : ZERO_CENTS;
    const previousSpentCents = prevSpentRow ? cents(Number(prevSpentRow.spentCents)) : ZERO_CENTS;

    const periodState = calculatePeriodBudget(
      pocket.budgetCents,
      spentCents,
      previousSpentCents,
      pocket.carryOver,
      transferDeltaCents,
    );

    return {
      pocket,
      balanceCents,
      spentCents: periodState.spentCents,
      carryOverCents: periodState.carryOverCents,
      savedFromPreviousCents: periodState.savedFromPreviousCents,
      effectiveBudgetCents: periodState.effectiveBudgetCents,
      remainingCents: periodState.remainingCents,
      progress: periodState.progress,
      nearLimit: periodState.nearLimit,
      critical: periodState.critical,
      exceeded: periodState.exceeded,
    };
  }, [pocket, balanceRows, spentRows, prevSpentRows, transferRows]);
}
