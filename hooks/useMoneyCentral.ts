import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useMemo } from 'react';

import { db } from '@/db/client';
import { transactionRepository } from '@/db/repositories/transactionRepository';
import { type Cents, cents, subtract } from '@/domain/money';
import { getCurrentPeriod, periodToIsoRange } from '@/domain/period';
import type { Transaction } from '@/domain/types';

import { usePocketSummaries } from './usePockets';

export interface MoneyCentralOverview {
  readonly monthlyIncomeCents: Cents;
  readonly monthlyExpenseCents: Cents;
  readonly monthlyBalanceCents: Cents;
  readonly unallocatedCents: Cents;
  readonly totalBudgetCents: Cents;
  readonly totalSpentCents: Cents;
  readonly totalProgress: number;
  readonly totalNearLimit: boolean;
  readonly totalCritical: boolean;
  readonly totalExceeded: boolean;
  readonly exceededCount: number;
  readonly nearLimitCount: number;
  readonly pocketCount: number;
  readonly recentTransactions: readonly Transaction[];
}

export function useMoneyCentral(): MoneyCentralOverview {
  const monthlyRange = useMemo(() => periodToIsoRange(getCurrentPeriod('monthly', new Date())), []);

  const pocketsOverview = usePocketSummaries();
  const { data: totalsRows = [] } = useLiveQuery(
    transactionRepository.findPeriodTotalsQuery(db, monthlyRange.startIso, monthlyRange.endIso),
    [monthlyRange.startIso, monthlyRange.endIso],
  );
  const { data: recentTransactions = [] } = useLiveQuery(
    transactionRepository.findRecentInRangeQuery(
      db,
      monthlyRange.startIso,
      monthlyRange.endIso,
      50,
    ),
    [monthlyRange.startIso, monthlyRange.endIso],
  );

  return useMemo(() => {
    const totals = totalsRows[0];
    const monthlyIncomeCents = cents(Number(totals?.incomeCents ?? 0));
    const monthlyExpenseCents = cents(Number(totals?.expenseCents ?? 0));
    const monthlyBalanceCents = subtract(monthlyIncomeCents, monthlyExpenseCents);
    const unallocatedCents = subtract(monthlyIncomeCents, pocketsOverview.totalBudgetCents);

    return {
      monthlyIncomeCents,
      monthlyExpenseCents,
      monthlyBalanceCents,
      unallocatedCents,
      totalBudgetCents: pocketsOverview.totalBudgetCents,
      totalSpentCents: pocketsOverview.totalSpentCents,
      totalProgress: pocketsOverview.totalProgress,
      totalNearLimit: pocketsOverview.totalNearLimit,
      totalCritical: pocketsOverview.totalCritical,
      totalExceeded: pocketsOverview.totalExceeded,
      exceededCount: pocketsOverview.exceededCount,
      nearLimitCount: pocketsOverview.nearLimitCount,
      pocketCount: pocketsOverview.summaries.length,
      recentTransactions,
    };
  }, [totalsRows, recentTransactions, pocketsOverview]);
}
