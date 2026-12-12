import { and, asc, desc, eq, gte, isNotNull, isNull, lt, lte, or, sql } from 'drizzle-orm';

import type { Db } from '@/db/client';
import { type NewTransactionRow, pockets, transactions } from '@/db/schema';
import { type Cents, cents } from '@/domain/money';
import type { Transaction, TransactionType } from '@/domain/types';
import { nowIso } from '@/lib/date';

export interface PaginationOptions {
  readonly limit?: number;
  readonly offset?: number;
}

export interface TransactionFilter {
  readonly search?: string;
  readonly pocketId?: string | null;
  readonly startIso?: string;
  readonly endIso?: string;
  readonly minAmountCents?: Cents;
  readonly maxAmountCents?: Cents;
  readonly type?: TransactionType;
}

export interface FindBalancesOptions {
  readonly includeArchived?: boolean;
}

export interface PocketBalanceRow {
  readonly pocketId: string;
  readonly balanceCents: Cents;
}

export interface PocketSpentRow {
  readonly pocketId: string | null;
  readonly spentCents: Cents;
}

export interface PocketIncomeRow {
  readonly pocketId: string | null;
  readonly incomeCents: Cents;
}

export interface PocketSpendingRow {
  readonly pocketId: string | null;
  readonly pocketName: string | null;
  readonly pocketIcon: string | null;
  readonly pocketColor: string | null;
  readonly spentCents: Cents;
}

export interface MonthlySpendingRow {
  readonly month: string;
  readonly spentCents: Cents;
}

export interface InsertTransactionInput {
  readonly id: string;
  readonly type: TransactionType;
  readonly amountCents: Cents;
  readonly pocketId: string | null;
  readonly toPocketId?: string | null;
  readonly groupId?: string | null;
  readonly occurredAt: string;
  readonly note?: string | null;
  readonly createdAt?: string;
  readonly updatedAt?: string;
}

export interface UpdateTransactionInput {
  readonly amountCents?: Cents;
  readonly pocketId?: string | null;
  readonly toPocketId?: string | null;
  readonly occurredAt?: string;
  readonly note?: string | null;
  readonly updatedAt?: string;
}

function buildTransactionFilterConditions(filter: TransactionFilter) {
  const conditions = [isNull(transactions.deletedAt)];

  const normalizedSearch = filter.search?.trim().toLowerCase();
  if (normalizedSearch && normalizedSearch.length > 0) {
    const escaped = normalizedSearch.replace(/[\\%_]/g, '\\$&');
    conditions.push(
      sql`LOWER(COALESCE(${transactions.note}, '')) LIKE ${`%${escaped}%`} ESCAPE '\\'`,
    );
  }

  if (filter.pocketId !== undefined) {
    if (filter.pocketId === null) {
      conditions.push(isNull(transactions.pocketId));
    } else {
      const pocketCondition = or(
        eq(transactions.pocketId, filter.pocketId),
        eq(transactions.toPocketId, filter.pocketId),
      );
      if (pocketCondition) {
        conditions.push(pocketCondition);
      }
    }
  }

  if (filter.startIso) {
    conditions.push(gte(transactions.occurredAt, filter.startIso));
  }

  if (filter.endIso) {
    conditions.push(lt(transactions.occurredAt, filter.endIso));
  }

  if (filter.minAmountCents !== undefined) {
    conditions.push(gte(transactions.amountCents, filter.minAmountCents));
  }

  if (filter.maxAmountCents !== undefined) {
    conditions.push(lte(transactions.amountCents, filter.maxAmountCents));
  }

  if (filter.type) {
    conditions.push(eq(transactions.type, filter.type));
  }

  return and(...conditions);
}

export const transactionRepository = {
  findByIdQuery: (db: Db, id: string) =>
    db
      .select()
      .from(transactions)
      .where(and(eq(transactions.id, id), isNull(transactions.deletedAt)))
      .limit(1),

  findByPocketQuery: (db: Db, pocketId: string, options: PaginationOptions = {}) => {
    const baseQuery = db
      .select()
      .from(transactions)
      .where(
        and(
          isNull(transactions.deletedAt),
          or(eq(transactions.pocketId, pocketId), eq(transactions.toPocketId, pocketId)),
        ),
      )
      .orderBy(desc(transactions.occurredAt), desc(transactions.createdAt));

    if (options.limit !== undefined && options.offset !== undefined) {
      return baseQuery.limit(options.limit).offset(options.offset);
    }
    if (options.limit !== undefined) {
      return baseQuery.limit(options.limit);
    }
    if (options.offset !== undefined) {
      return baseQuery.offset(options.offset);
    }
    return baseQuery;
  },

  findAllQuery: (db: Db, options: PaginationOptions = {}) => {
    const baseQuery = db
      .select()
      .from(transactions)
      .where(isNull(transactions.deletedAt))
      .orderBy(desc(transactions.occurredAt), desc(transactions.createdAt));

    if (options.limit !== undefined && options.offset !== undefined) {
      return baseQuery.limit(options.limit).offset(options.offset);
    }
    if (options.limit !== undefined) {
      return baseQuery.limit(options.limit);
    }
    if (options.offset !== undefined) {
      return baseQuery.offset(options.offset);
    }
    return baseQuery;
  },

  findFilteredQuery: (db: Db, filter: TransactionFilter = {}, options: PaginationOptions = {}) => {
    const baseQuery = db
      .select()
      .from(transactions)
      .where(buildTransactionFilterConditions(filter))
      .orderBy(desc(transactions.occurredAt), desc(transactions.createdAt));

    if (options.limit !== undefined && options.offset !== undefined) {
      return baseQuery.limit(options.limit).offset(options.offset);
    }
    if (options.limit !== undefined) {
      return baseQuery.limit(options.limit);
    }
    if (options.offset !== undefined) {
      return baseQuery.offset(options.offset);
    }
    return baseQuery;
  },

  countFilteredQuery: (db: Db, filter: TransactionFilter = {}) =>
    db
      .select({
        count: sql<number>`COUNT(*)`,
      })
      .from(transactions)
      .where(buildTransactionFilterConditions(filter)),

  findByGroupIdQuery: (db: Db, groupId: string) =>
    db
      .select()
      .from(transactions)
      .where(and(eq(transactions.groupId, groupId), isNull(transactions.deletedAt)))
      .orderBy(desc(transactions.occurredAt), desc(transactions.createdAt)),

  findPocketBalancesQuery: (db: Db, options: FindBalancesOptions = {}) => {
    const pocketCondition = options.includeArchived
      ? isNull(pockets.deletedAt)
      : and(isNull(pockets.deletedAt), isNull(pockets.archivedAt));

    const balanceExpr = sql<number>`COALESCE(SUM(
      CASE
        WHEN ${transactions.type} = 'income' AND ${transactions.pocketId} = ${pockets.id}
          THEN ${transactions.amountCents}
        ELSE 0
      END
      + CASE
        WHEN ${transactions.type} = 'transfer' AND ${transactions.toPocketId} = ${pockets.id}
          THEN ${transactions.amountCents}
        ELSE 0
      END
      - CASE
        WHEN ${transactions.type} IN ('expense', 'transfer') AND ${transactions.pocketId} = ${pockets.id}
          THEN ${transactions.amountCents}
        ELSE 0
      END
    ), 0)`;

    return db
      .select({
        pocketId: pockets.id,
        balanceCents: balanceExpr,
      })
      .from(pockets)
      .leftJoin(
        transactions,
        and(
          isNull(transactions.deletedAt),
          or(eq(transactions.pocketId, pockets.id), eq(transactions.toPocketId, pockets.id)),
        ),
      )
      .where(pocketCondition)
      .groupBy(pockets.id);
  },

  findPocketSpentInRangeQuery: (db: Db, startIso: string, endIso: string) => {
    const spentExpr = sql<number>`COALESCE(SUM(${transactions.amountCents}), 0)`;

    return db
      .select({
        pocketId: transactions.pocketId,
        spentCents: spentExpr,
      })
      .from(transactions)
      .where(
        and(
          isNull(transactions.deletedAt),
          isNotNull(transactions.pocketId),
          eq(transactions.type, 'expense'),
          gte(transactions.occurredAt, startIso),
          lt(transactions.occurredAt, endIso),
        ),
      )
      .groupBy(transactions.pocketId);
  },

  findPocketIncomeInRangeQuery: (db: Db, startIso: string, endIso: string) => {
    const incomeExpr = sql<number>`COALESCE(SUM(${transactions.amountCents}), 0)`;

    return db
      .select({
        pocketId: transactions.pocketId,
        incomeCents: incomeExpr,
      })
      .from(transactions)
      .where(
        and(
          isNull(transactions.deletedAt),
          isNotNull(transactions.pocketId),
          eq(transactions.type, 'income'),
          gte(transactions.occurredAt, startIso),
          lt(transactions.occurredAt, endIso),
        ),
      )
      .groupBy(transactions.pocketId);
  },

  findPeriodTotalsQuery: (db: Db, startIso: string, endIso: string) => {
    const incomeExpr = sql<number>`COALESCE(SUM(CASE WHEN ${transactions.type} = 'income' THEN ${transactions.amountCents} ELSE 0 END), 0)`;
    const expenseExpr = sql<number>`COALESCE(SUM(CASE WHEN ${transactions.type} = 'expense' THEN ${transactions.amountCents} ELSE 0 END), 0)`;

    return db
      .select({
        incomeCents: incomeExpr,
        expenseCents: expenseExpr,
      })
      .from(transactions)
      .where(
        and(
          isNull(transactions.deletedAt),
          gte(transactions.occurredAt, startIso),
          lt(transactions.occurredAt, endIso),
        ),
      );
  },

  findTransfersInRangeQuery: (db: Db, startIso: string, endIso: string) =>
    db
      .select({
        fromPocketId: transactions.pocketId,
        toPocketId: transactions.toPocketId,
        amountCents: transactions.amountCents,
      })
      .from(transactions)
      .where(
        and(
          isNull(transactions.deletedAt),
          isNotNull(transactions.pocketId),
          isNotNull(transactions.toPocketId),
          eq(transactions.type, 'transfer'),
          gte(transactions.occurredAt, startIso),
          lt(transactions.occurredAt, endIso),
        ),
      ),

  findRecentInRangeQuery: (db: Db, startIso: string, endIso: string, limit = 10) =>
    db
      .select()
      .from(transactions)
      .where(
        and(
          isNull(transactions.deletedAt),
          gte(transactions.occurredAt, startIso),
          lt(transactions.occurredAt, endIso),
        ),
      )
      .orderBy(desc(transactions.occurredAt), desc(transactions.createdAt))
      .limit(limit),

  findSpendingByPocketInRangeQuery: (db: Db, startIso: string, endIso: string) => {
    const spentExpr = sql<number>`COALESCE(SUM(${transactions.amountCents}), 0)`;

    return db
      .select({
        pocketId: transactions.pocketId,
        pocketName: pockets.name,
        pocketIcon: pockets.icon,
        pocketColor: pockets.color,
        spentCents: spentExpr,
      })
      .from(transactions)
      .leftJoin(pockets, eq(transactions.pocketId, pockets.id))
      .where(
        and(
          isNull(transactions.deletedAt),
          eq(transactions.type, 'expense'),
          gte(transactions.occurredAt, startIso),
          lt(transactions.occurredAt, endIso),
        ),
      )
      .groupBy(transactions.pocketId, pockets.name, pockets.icon, pockets.color)
      .orderBy(desc(spentExpr));
  },

  findMonthlySpendingSeriesQuery: (db: Db, startIso: string, endIso: string) => {
    const monthExpr = sql<string>`strftime('%Y-%m', ${transactions.occurredAt}, 'localtime')`;
    const spentExpr = sql<number>`COALESCE(SUM(${transactions.amountCents}), 0)`;

    return db
      .select({
        month: monthExpr,
        spentCents: spentExpr,
      })
      .from(transactions)
      .where(
        and(
          isNull(transactions.deletedAt),
          eq(transactions.type, 'expense'),
          gte(transactions.occurredAt, startIso),
          lt(transactions.occurredAt, endIso),
        ),
      )
      .groupBy(monthExpr)
      .orderBy(asc(monthExpr));
  },

  findById: (db: Db, id: string): Transaction | undefined =>
    transactionRepository.findByIdQuery(db, id).get(),

  findByPocket: (db: Db, pocketId: string, options: PaginationOptions = {}): Transaction[] =>
    transactionRepository.findByPocketQuery(db, pocketId, options).all(),

  findByGroupId: (db: Db, groupId: string): Transaction[] =>
    transactionRepository.findByGroupIdQuery(db, groupId).all(),

  findFiltered: (
    db: Db,
    filter: TransactionFilter = {},
    options: PaginationOptions = {},
  ): Transaction[] => transactionRepository.findFilteredQuery(db, filter, options).all(),

  countFiltered: (db: Db, filter: TransactionFilter = {}): number =>
    Number(transactionRepository.countFilteredQuery(db, filter).get()?.count ?? 0),

  insert: (db: Db, input: InsertTransactionInput): Transaction => {
    const now = nowIso();
    const row: NewTransactionRow = {
      id: input.id,
      type: input.type,
      amountCents: input.amountCents,
      pocketId: input.pocketId,
      toPocketId: input.toPocketId ?? null,
      groupId: input.groupId ?? null,
      occurredAt: input.occurredAt,
      note: input.note ?? null,
      createdAt: input.createdAt ?? now,
      updatedAt: input.updatedAt ?? input.createdAt ?? now,
      deletedAt: null,
    };

    return db.insert(transactions).values(row).returning().get();
  },

  insertMany: (db: Db, items: readonly InsertTransactionInput[]): Transaction[] => {
    if (items.length === 0) {
      return [];
    }
    const now = nowIso();
    const rows: NewTransactionRow[] = items.map((input) => ({
      id: input.id,
      type: input.type,
      amountCents: input.amountCents,
      pocketId: input.pocketId,
      toPocketId: input.toPocketId ?? null,
      groupId: input.groupId ?? null,
      occurredAt: input.occurredAt,
      note: input.note ?? null,
      createdAt: input.createdAt ?? now,
      updatedAt: input.updatedAt ?? input.createdAt ?? now,
      deletedAt: null,
    }));

    return db.insert(transactions).values(rows).returning().all();
  },

  update: (db: Db, id: string, input: UpdateTransactionInput): Transaction | undefined => {
    const { updatedAt, ...fields } = input;
    return db
      .update(transactions)
      .set({
        ...fields,
        updatedAt: updatedAt ?? nowIso(),
      })
      .where(and(eq(transactions.id, id), isNull(transactions.deletedAt)))
      .returning()
      .get();
  },

  softDelete: (db: Db, id: string, deletedAt: string = nowIso()): Transaction | undefined =>
    db
      .update(transactions)
      .set({
        deletedAt,
        updatedAt: deletedAt,
      })
      .where(and(eq(transactions.id, id), isNull(transactions.deletedAt)))
      .returning()
      .get(),

  softDeleteByGroupId: (db: Db, groupId: string, deletedAt: string = nowIso()): Transaction[] =>
    db
      .update(transactions)
      .set({
        deletedAt,
        updatedAt: deletedAt,
      })
      .where(and(eq(transactions.groupId, groupId), isNull(transactions.deletedAt)))
      .returning()
      .all(),

  getPocketBalanceCents: (db: Db, pocketId: string): Cents => {
    const balanceExpr = sql<number>`COALESCE(SUM(
      CASE
        WHEN ${transactions.type} = 'income' AND ${transactions.pocketId} = ${pocketId}
          THEN ${transactions.amountCents}
        ELSE 0
      END
      + CASE
        WHEN ${transactions.type} = 'transfer' AND ${transactions.toPocketId} = ${pocketId}
          THEN ${transactions.amountCents}
        ELSE 0
      END
      - CASE
        WHEN ${transactions.type} IN ('expense', 'transfer') AND ${transactions.pocketId} = ${pocketId}
          THEN ${transactions.amountCents}
        ELSE 0
      END
    ), 0)`;

    const row = db
      .select({ balanceCents: balanceExpr })
      .from(transactions)
      .where(
        and(
          isNull(transactions.deletedAt),
          or(eq(transactions.pocketId, pocketId), eq(transactions.toPocketId, pocketId)),
        ),
      )
      .get();

    return cents(Number(row?.balanceCents ?? 0));
  },

  getPocketSpentInRangeCents: (
    db: Db,
    pocketId: string,
    startIso: string,
    endIso: string,
  ): Cents => {
    const spentExpr = sql<number>`COALESCE(SUM(${transactions.amountCents}), 0)`;

    const row = db
      .select({ spentCents: spentExpr })
      .from(transactions)
      .where(
        and(
          isNull(transactions.deletedAt),
          eq(transactions.type, 'expense'),
          eq(transactions.pocketId, pocketId),
          gte(transactions.occurredAt, startIso),
          lt(transactions.occurredAt, endIso),
        ),
      )
      .get();

    return cents(Number(row?.spentCents ?? 0));
  },

  getAllPocketBalances: (db: Db, options: FindBalancesOptions = {}): PocketBalanceRow[] =>
    transactionRepository
      .findPocketBalancesQuery(db, options)
      .all()
      .map((row) => ({
        pocketId: row.pocketId,
        balanceCents: cents(Number(row.balanceCents)),
      })),

  getAllPocketSpentInRange: (db: Db, startIso: string, endIso: string): PocketSpentRow[] =>
    transactionRepository
      .findPocketSpentInRangeQuery(db, startIso, endIso)
      .all()
      .map((row) => ({
        pocketId: row.pocketId,
        spentCents: cents(Number(row.spentCents)),
      })),

  getSpendingByPocketInRange: (db: Db, startIso: string, endIso: string): PocketSpendingRow[] =>
    transactionRepository
      .findSpendingByPocketInRangeQuery(db, startIso, endIso)
      .all()
      .map((row) => ({
        pocketId: row.pocketId,
        pocketName: row.pocketName,
        pocketIcon: row.pocketIcon,
        pocketColor: row.pocketColor,
        spentCents: cents(Number(row.spentCents)),
      })),

  getMonthlySpendingSeries: (db: Db, startIso: string, endIso: string): MonthlySpendingRow[] =>
    transactionRepository
      .findMonthlySpendingSeriesQuery(db, startIso, endIso)
      .all()
      .map((row) => ({
        month: row.month,
        spentCents: cents(Number(row.spentCents)),
      })),
};
