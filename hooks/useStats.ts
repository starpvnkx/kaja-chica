import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useMemo } from 'react';

import { db } from '@/db/client';
import { transactionRepository } from '@/db/repositories/transactionRepository';
import { type Cents, ZERO_CENTS, cents, sum } from '@/domain/money';
import {
  getCurrentPeriod,
  getPreviousPeriod,
  getRecentMonths,
  getRecentMonthsIsoRange,
  periodToIsoRange,
} from '@/domain/period';
import { usePocketSummaries } from '@/hooks/usePockets';

export type StatsPeriodFilter = 'monthly' | 'weekly';

const TREND_MONTHS_COUNT = 6;

export interface PocketSpendingItem {
  readonly id: string;
  readonly pocketId: string | null;
  readonly pocketName: string | null;
  readonly pocketIcon: string | null;
  readonly pocketColor: string | null;
  readonly spentCents: Cents;
  readonly share: number;
  readonly sharePercent: number;
}

export interface PreviousPeriodStats {
  readonly period: StatsPeriodFilter;
  readonly spentCents: Cents;
  readonly savedCents: Cents;
}

export interface MonthlyTrendPoint {
  readonly monthKey: string;
  readonly year: number;
  readonly monthIndex: number;
  readonly spentCents: Cents;
  readonly isCurrentMonth: boolean;
}

export interface StatsOverview {
  readonly period: StatsPeriodFilter;
  readonly totalSpentCents: Cents;
  readonly items: readonly PocketSpendingItem[];
  readonly previousPeriod: PreviousPeriodStats;
  readonly monthlyTrend: readonly MonthlyTrendPoint[];
  readonly sixMonthTotalCents: Cents;
  readonly hasMonthlyTrendData: boolean;
}

export function useStats(period: StatsPeriodFilter): StatsOverview {
  const ranges = useMemo(() => {
    const now = new Date();
    const current = getCurrentPeriod(period, now);
    const previous = getPreviousPeriod(period, current);
    const recentMonths = getRecentMonths(TREND_MONTHS_COUNT, now);
    const sixMonthsRange = getRecentMonthsIsoRange(TREND_MONTHS_COUNT, now);
    return {
      current: periodToIsoRange(current),
      previous: periodToIsoRange(previous),
      recentMonths,
      sixMonthsRange,
    };
  }, [period]);

  const { data: spendingRows = [] } = useLiveQuery(
    transactionRepository.findSpendingByPocketInRangeQuery(
      db,
      ranges.current.startIso,
      ranges.current.endIso,
    ),
    [ranges.current.startIso, ranges.current.endIso],
  );

  const { data: previousTotalsRows = [] } = useLiveQuery(
    transactionRepository.findPeriodTotalsQuery(
      db,
      ranges.previous.startIso,
      ranges.previous.endIso,
    ),
    [ranges.previous.startIso, ranges.previous.endIso],
  );

  const { data: monthlySeriesRows = [] } = useLiveQuery(
    transactionRepository.findMonthlySpendingSeriesQuery(
      db,
      ranges.sixMonthsRange.startIso,
      ranges.sixMonthsRange.endIso,
    ),
    [ranges.sixMonthsRange.startIso, ranges.sixMonthsRange.endIso],
  );

  const { summaries, totalSavedFromPreviousCents } = usePocketSummaries();

  return useMemo(() => {
    const parsedRows = spendingRows
      .map((row) => ({
        pocketId: row.pocketId,
        pocketName: row.pocketName,
        pocketIcon: row.pocketIcon,
        pocketColor: row.pocketColor,
        spentCents: cents(Number(row.spentCents)),
      }))
      .filter((row) => row.spentCents > ZERO_CENTS);

    const totalSpentCents = sum(parsedRows.map((row) => row.spentCents));

    const items: PocketSpendingItem[] = parsedRows.map((row) => {
      const share = totalSpentCents > ZERO_CENTS ? row.spentCents / totalSpentCents : 0;
      return {
        id: row.pocketId ?? 'general',
        pocketId: row.pocketId,
        pocketName: row.pocketName,
        pocketIcon: row.pocketIcon,
        pocketColor: row.pocketColor,
        spentCents: row.spentCents,
        share,
        sharePercent: Math.round(share * 100),
      };
    });

    const previousSpentCents = cents(Number(previousTotalsRows[0]?.expenseCents ?? 0));
    const matchingPeriodSummaries = summaries.filter((item) => item.pocket.period === period);
    const previousSavedCents =
      matchingPeriodSummaries.length > 0
        ? sum(matchingPeriodSummaries.map((item) => item.savedFromPreviousCents))
        : period === 'monthly'
          ? totalSavedFromPreviousCents
          : ZERO_CENTS;

    const seriesMap = new Map<string, Cents>();
    for (const row of monthlySeriesRows) {
      seriesMap.set(row.month, cents(Number(row.spentCents)));
    }

    const lastIndex = ranges.recentMonths.length - 1;
    const monthlyTrend: MonthlyTrendPoint[] = ranges.recentMonths.map((bucket, index) => ({
      monthKey: bucket.key,
      year: bucket.year,
      monthIndex: bucket.monthIndex,
      spentCents: seriesMap.get(bucket.key) ?? ZERO_CENTS,
      isCurrentMonth: index === lastIndex,
    }));

    const sixMonthTotalCents = sum(monthlyTrend.map((point) => point.spentCents));
    const hasMonthlyTrendData = sixMonthTotalCents > ZERO_CENTS;

    return {
      period,
      totalSpentCents,
      items,
      previousPeriod: {
        period,
        spentCents: previousSpentCents,
        savedCents: previousSavedCents,
      },
      monthlyTrend,
      sixMonthTotalCents,
      hasMonthlyTrendData,
    };
  }, [
    monthlySeriesRows,
    period,
    previousTotalsRows,
    ranges.recentMonths,
    spendingRows,
    summaries,
    totalSavedFromPreviousCents,
  ]);
}
