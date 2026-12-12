import { z } from 'zod';

import { DomainError } from './errors';
import { type Cents, cents } from './money';
import type {
  DistributionRule,
  DistributionRuleItem,
  PeriodType,
  Pocket,
  Transaction,
  TransactionType,
} from './types';

export const BACKUP_APP_ID = 'kaja-chica' as const;
export const CURRENT_BACKUP_SCHEMA_VERSION = 3 as const;
export const BACKUP_REMINDER_DAYS = 30;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export interface BackupSettingEntry {
  readonly key: string;
  readonly value: string;
}

export interface BackupData {
  readonly pockets: readonly Pocket[];
  readonly transactions: readonly Transaction[];
  readonly distributionRules: readonly DistributionRule[];
  readonly distributionRuleItems: readonly DistributionRuleItem[];
  readonly settings: readonly BackupSettingEntry[];
}

export interface BackupPayload {
  readonly app: typeof BACKUP_APP_ID;
  readonly schemaVersion: typeof CURRENT_BACKUP_SCHEMA_VERSION;
  readonly exportedAt: string;
  readonly data: BackupData;
}

export interface ParsedBackupResult {
  readonly payload: BackupPayload;
  readonly migratedFromVersion: number;
}

const isoDateString = z.string().refine((value) => !Number.isNaN(Date.parse(value)));
const safeInt = z
  .number()
  .int()
  .refine((value) => Number.isSafeInteger(value));

const rawPocketSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(40),
  icon: z.string().min(1),
  color: z.string().min(1),
  budgetCents: safeInt.nonnegative(),
  period: z.enum(['weekly', 'biweekly', 'monthly']).optional().default('monthly'),
  carryOver: z.boolean().optional().default(false),
  sortOrder: safeInt.optional().default(0),
  archivedAt: isoDateString.nullable().optional().default(null),
  createdAt: isoDateString,
  updatedAt: isoDateString,
  deletedAt: isoDateString.nullable().optional().default(null),
});

const rawTransactionSchema = z.object({
  id: z.string().min(1),
  type: z.enum(['expense', 'income', 'transfer']),
  amountCents: safeInt.positive(),
  pocketId: z.string().min(1).nullable(),
  toPocketId: z.string().min(1).nullable().optional().default(null),
  groupId: z.string().min(1).nullable().optional().default(null),
  occurredAt: isoDateString,
  note: z.string().nullable().optional().default(null),
  createdAt: isoDateString,
  updatedAt: isoDateString,
  deletedAt: isoDateString.nullable().optional().default(null),
});

const rawRuleSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(40),
  createdAt: isoDateString,
  updatedAt: isoDateString,
  deletedAt: isoDateString.nullable().optional().default(null),
});

const rawRuleItemSchema = z.object({
  ruleId: z.string().min(1),
  pocketId: z.string().min(1),
  percent: z.number().int().min(1).max(100),
});

const rawSettingSchema = z.object({
  key: z.string().min(1),
  value: z.string(),
});

const backupEnvelopeSchema = z.object({
  app: z.literal(BACKUP_APP_ID),
  schemaVersion: z.number().int().min(1),
  exportedAt: isoDateString,
  data: z.object({
    pockets: z.array(rawPocketSchema),
    transactions: z.array(rawTransactionSchema),
    distributionRules: z.array(rawRuleSchema).optional(),
    distributionRuleItems: z.array(rawRuleItemSchema).optional(),
    settings: z.array(rawSettingSchema).optional(),
  }),
});

const LEGACY_COLOR_MAP: Record<string, string> = {
  lime: 'volt',
  emerald: 'volt',
  mint: 'volt',
  royal: 'rose',
  blueberry: 'rose',
  coral: 'rose',
  scarlet: 'rose',
  sunglow: 'rose',
  beer: 'rose',
  navy: 'ink',
};

function migrateLegacyColor(color: string): string {
  return LEGACY_COLOR_MAP[color] ?? color;
}

function validateForeignKeys(data: BackupData): void {
  const pocketIds = new Set(data.pockets.map((pocket) => pocket.id));
  const ruleIds = new Set(data.distributionRules.map((rule) => rule.id));

  for (const tx of data.transactions) {
    if (tx.pocketId !== null && !pocketIds.has(tx.pocketId)) {
      throw new DomainError('INVALID_BACKUP_FORMAT');
    }
    if (tx.toPocketId !== null && !pocketIds.has(tx.toPocketId)) {
      throw new DomainError('INVALID_BACKUP_FORMAT');
    }
  }

  for (const item of data.distributionRuleItems) {
    if (!ruleIds.has(item.ruleId) || !pocketIds.has(item.pocketId)) {
      throw new DomainError('INVALID_BACKUP_FORMAT');
    }
  }
}

export function serializeBackupPayload(payload: BackupPayload): string {
  return JSON.stringify(payload, null, 2);
}

export function parseAndMigrateBackup(rawJson: string): ParsedBackupResult {
  let decoded: unknown;
  try {
    decoded = JSON.parse(rawJson);
  } catch {
    throw new DomainError('INVALID_BACKUP_FORMAT');
  }

  const parsed = backupEnvelopeSchema.safeParse(decoded);
  if (!parsed.success) {
    throw new DomainError('INVALID_BACKUP_FORMAT');
  }

  const { schemaVersion, exportedAt, data } = parsed.data;
  if (schemaVersion > CURRENT_BACKUP_SCHEMA_VERSION) {
    throw new DomainError('UNSUPPORTED_BACKUP_VERSION');
  }

  // Apply schema migrations from v1/v2 -> v3
  const migratedPockets: Pocket[] = data.pockets.map((pocket) => ({
    id: pocket.id,
    name: pocket.name,
    icon: pocket.icon,
    color:
      schemaVersion < CURRENT_BACKUP_SCHEMA_VERSION
        ? migrateLegacyColor(pocket.color)
        : pocket.color,
    budgetCents: cents(pocket.budgetCents),
    period: pocket.period as PeriodType,
    carryOver: pocket.carryOver,
    sortOrder: pocket.sortOrder,
    archivedAt: pocket.archivedAt,
    createdAt: pocket.createdAt,
    updatedAt: pocket.updatedAt,
    deletedAt: pocket.deletedAt,
  }));

  const migratedTransactions: Transaction[] = data.transactions.map((tx) => ({
    id: tx.id,
    type: tx.type as TransactionType,
    amountCents: cents(tx.amountCents) as Cents,
    pocketId: tx.pocketId,
    toPocketId: tx.toPocketId,
    groupId: tx.groupId,
    occurredAt: tx.occurredAt,
    note: tx.note,
    createdAt: tx.createdAt,
    updatedAt: tx.updatedAt,
    deletedAt: tx.deletedAt,
  }));

  const migratedData: BackupData = {
    pockets: migratedPockets,
    transactions: migratedTransactions,
    distributionRules: schemaVersion >= 2 ? (data.distributionRules ?? []) : [],
    distributionRuleItems: schemaVersion >= 2 ? (data.distributionRuleItems ?? []) : [],
    settings: data.settings ?? [],
  };

  validateForeignKeys(migratedData);

  return {
    migratedFromVersion: schemaVersion,
    payload: {
      app: BACKUP_APP_ID,
      schemaVersion: CURRENT_BACKUP_SCHEMA_VERSION,
      exportedAt,
      data: migratedData,
    },
  };
}

export function getDaysSinceLastBackup(
  lastBackupAtIso: string | null,
  now: Date = new Date(),
): number | null {
  if (!lastBackupAtIso) {
    return null;
  }
  const lastMs = Date.parse(lastBackupAtIso);
  if (Number.isNaN(lastMs)) {
    return null;
  }
  const elapsedMs = now.getTime() - lastMs;
  return elapsedMs <= 0 ? 0 : Math.floor(elapsedMs / MS_PER_DAY);
}

export function isBackupOverdue(
  lastBackupAtIso: string | null,
  now: Date = new Date(),
  thresholdDays: number = BACKUP_REMINDER_DAYS,
): boolean {
  if (!lastBackupAtIso) {
    return false;
  }
  const lastMs = Date.parse(lastBackupAtIso);
  if (Number.isNaN(lastMs)) {
    return false;
  }
  return now.getTime() - lastMs > thresholdDays * MS_PER_DAY;
}
