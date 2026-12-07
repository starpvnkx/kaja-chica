import { and, asc, eq, isNull, max } from 'drizzle-orm';

import type { Db } from '@/db/client';
import { type NewPocketRow, pockets } from '@/db/schema';
import type { Cents } from '@/domain/money';
import type { PeriodType, Pocket } from '@/domain/types';
import { nowIso } from '@/lib/date';

export interface FindPocketsOptions {
  readonly includeArchived?: boolean;
}

export interface InsertPocketInput {
  readonly id: string;
  readonly name: string;
  readonly icon: string;
  readonly color: string;
  readonly budgetCents: Cents;
  readonly period?: PeriodType;
  readonly carryOver?: boolean;
  readonly sortOrder?: number;
  readonly createdAt?: string;
  readonly updatedAt?: string;
}

export interface UpdatePocketInput {
  readonly name?: string;
  readonly icon?: string;
  readonly color?: string;
  readonly budgetCents?: Cents;
  readonly period?: PeriodType;
  readonly carryOver?: boolean;
  readonly sortOrder?: number;
  readonly updatedAt?: string;
}

export const pocketRepository = {
  findAllActiveQuery: (db: Db) =>
    db
      .select()
      .from(pockets)
      .where(and(isNull(pockets.deletedAt), isNull(pockets.archivedAt)))
      .orderBy(asc(pockets.sortOrder), asc(pockets.createdAt)),

  findAllQuery: (db: Db, options: FindPocketsOptions = {}) => {
    const condition = options.includeArchived
      ? isNull(pockets.deletedAt)
      : and(isNull(pockets.deletedAt), isNull(pockets.archivedAt));

    return db
      .select()
      .from(pockets)
      .where(condition)
      .orderBy(asc(pockets.sortOrder), asc(pockets.createdAt));
  },

  findByIdQuery: (db: Db, id: string) =>
    db
      .select()
      .from(pockets)
      .where(and(eq(pockets.id, id), isNull(pockets.deletedAt)))
      .limit(1),

  findAll: (db: Db, options: FindPocketsOptions = {}): Pocket[] =>
    pocketRepository.findAllQuery(db, options).all(),

  findById: (db: Db, id: string): Pocket | undefined =>
    pocketRepository.findByIdQuery(db, id).get(),

  insert: (db: Db, input: InsertPocketInput): Pocket => {
    const now = nowIso();
    const row: NewPocketRow = {
      id: input.id,
      name: input.name,
      icon: input.icon,
      color: input.color,
      budgetCents: input.budgetCents,
      period: input.period ?? 'monthly',
      carryOver: input.carryOver ?? false,
      sortOrder: input.sortOrder ?? 0,
      archivedAt: null,
      createdAt: input.createdAt ?? now,
      updatedAt: input.updatedAt ?? input.createdAt ?? now,
      deletedAt: null,
    };

    const created = db.insert(pockets).values(row).returning().get();
    return created;
  },

  update: (db: Db, id: string, input: UpdatePocketInput): Pocket | undefined => {
    const { updatedAt, ...fields } = input;
    return db
      .update(pockets)
      .set({
        ...fields,
        updatedAt: updatedAt ?? nowIso(),
      })
      .where(and(eq(pockets.id, id), isNull(pockets.deletedAt)))
      .returning()
      .get();
  },

  archive: (db: Db, id: string, archivedAt: string = nowIso()): Pocket | undefined =>
    db
      .update(pockets)
      .set({
        archivedAt,
        updatedAt: archivedAt,
      })
      .where(and(eq(pockets.id, id), isNull(pockets.deletedAt)))
      .returning()
      .get(),

  unarchive: (db: Db, id: string, updatedAt: string = nowIso()): Pocket | undefined =>
    db
      .update(pockets)
      .set({
        archivedAt: null,
        updatedAt,
      })
      .where(and(eq(pockets.id, id), isNull(pockets.deletedAt)))
      .returning()
      .get(),

  softDelete: (db: Db, id: string, deletedAt: string = nowIso()): Pocket | undefined =>
    db
      .update(pockets)
      .set({
        deletedAt,
        updatedAt: deletedAt,
      })
      .where(and(eq(pockets.id, id), isNull(pockets.deletedAt)))
      .returning()
      .get(),

  getNextSortOrder: (db: Db): number => {
    const row = db
      .select({ maxSortOrder: max(pockets.sortOrder) })
      .from(pockets)
      .where(isNull(pockets.deletedAt))
      .get();

    return row?.maxSortOrder === null || row?.maxSortOrder === undefined ? 0 : row.maxSortOrder + 1;
  },
};
