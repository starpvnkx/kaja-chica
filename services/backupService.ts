import type { Db } from '@/db/client';
import { settingsRepository } from '@/db/repositories/settingsRepository';
import {
  distributionRuleItems,
  distributionRules,
  pockets,
  settings,
  transactions,
} from '@/db/schema';
import {
  BACKUP_APP_ID,
  type BackupPayload,
  CURRENT_BACKUP_SCHEMA_VERSION,
  parseAndMigrateBackup,
  serializeBackupPayload,
} from '@/domain/backup';
import {
  BIOMETRIC_LOCK_KEY,
  LAST_BACKUP_AT_KEY,
  ONBOARDING_COMPLETED_KEY,
} from '@/stores/settingsStore';

export interface CreateBackupSnapshotResult {
  readonly payload: BackupPayload;
  readonly json: string;
}

export interface RestoreBackupSnapshotResult {
  readonly pocketsCount: number;
  readonly transactionsCount: number;
  readonly rulesCount: number;
  readonly migratedFromVersion: number;
}

export function createBackupSnapshot(db: Db, now: Date = new Date()): CreateBackupSnapshotResult {
  const exportedAt = now.toISOString();

  settingsRepository.set(db, LAST_BACKUP_AT_KEY, exportedAt);

  const allPockets = db.select().from(pockets).all();
  const allTransactions = db.select().from(transactions).all();
  const allRules = db.select().from(distributionRules).all();
  const allRuleItems = db.select().from(distributionRuleItems).all();
  const allSettings = db.select().from(settings).all();

  const payload: BackupPayload = {
    app: BACKUP_APP_ID,
    schemaVersion: CURRENT_BACKUP_SCHEMA_VERSION,
    exportedAt,
    data: {
      pockets: allPockets,
      transactions: allTransactions,
      distributionRules: allRules,
      distributionRuleItems: allRuleItems,
      settings: allSettings.map((row) => ({ key: row.key, value: row.value })),
    },
  };

  return {
    payload,
    json: serializeBackupPayload(payload),
  };
}

export function restoreBackupSnapshot(db: Db, rawJson: string): RestoreBackupSnapshotResult {
  // Validate and migrate BEFORE touching SQLite so corrupt files never alter user data
  const { payload, migratedFromVersion } = parseAndMigrateBackup(rawJson);
  const { data } = payload;

  db.transaction((tx) => {
    const txDb = tx as unknown as Db;

    txDb.delete(transactions).run();
    txDb.delete(distributionRuleItems).run();
    txDb.delete(distributionRules).run();
    txDb.delete(pockets).run();
    txDb.delete(settings).run();

    if (data.pockets.length > 0) {
      txDb
        .insert(pockets)
        .values([...data.pockets])
        .run();
    }

    if (data.distributionRules.length > 0) {
      txDb
        .insert(distributionRules)
        .values([...data.distributionRules])
        .run();
    }

    if (data.distributionRuleItems.length > 0) {
      txDb
        .insert(distributionRuleItems)
        .values([...data.distributionRuleItems])
        .run();
    }

    if (data.transactions.length > 0) {
      txDb
        .insert(transactions)
        .values([...data.transactions])
        .run();
    }

    for (const entry of data.settings) {
      settingsRepository.set(txDb, entry.key, entry.value);
    }

    // Never lock out a user restoring on a new device without biometrics enrolled
    settingsRepository.set(txDb, BIOMETRIC_LOCK_KEY, 'false');
    if (data.pockets.length > 0) {
      settingsRepository.set(txDb, ONBOARDING_COMPLETED_KEY, 'true');
    }
  });

  const activePocketsCount = data.pockets.filter((p) => p.deletedAt === null).length;
  const activeTransactionsCount = data.transactions.filter((t) => t.deletedAt === null).length;

  return {
    pocketsCount: activePocketsCount,
    transactionsCount: activeTransactionsCount,
    rulesCount: data.distributionRules.length,
    migratedFromVersion,
  };
}
