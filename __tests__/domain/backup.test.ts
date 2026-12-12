import {
  BACKUP_APP_ID,
  BACKUP_REMINDER_DAYS,
  type BackupPayload,
  CURRENT_BACKUP_SCHEMA_VERSION,
  getDaysSinceLastBackup,
  isBackupOverdue,
  parseAndMigrateBackup,
  serializeBackupPayload,
} from '@/domain/backup';
import { DomainError } from '@/domain/errors';
import { toCents } from '@/domain/money';

function makeValidV3Payload(): BackupPayload {
  return {
    app: BACKUP_APP_ID,
    schemaVersion: CURRENT_BACKUP_SCHEMA_VERSION,
    exportedAt: '2026-12-12T12:00:00.000Z',
    data: {
      pockets: [
        {
          id: 'p-1',
          name: 'Comida',
          icon: 'utensils',
          color: 'rose',
          budgetCents: toCents('4500'),
          period: 'monthly',
          carryOver: true,
          sortOrder: 0,
          archivedAt: null,
          createdAt: '2026-12-01T00:00:00.000Z',
          updatedAt: '2026-12-01T00:00:00.000Z',
          deletedAt: null,
        },
      ],
      transactions: [
        {
          id: 'tx-1',
          type: 'expense',
          amountCents: toCents('250'),
          pocketId: 'p-1',
          toPocketId: null,
          groupId: null,
          occurredAt: '2026-12-10T12:00:00.000Z',
          note: 'Almuerzo',
          createdAt: '2026-12-10T12:00:00.000Z',
          updatedAt: '2026-12-10T12:00:00.000Z',
          deletedAt: null,
        },
      ],
      distributionRules: [
        {
          id: 'r-1',
          name: 'Quincena',
          createdAt: '2026-12-01T00:00:00.000Z',
          updatedAt: '2026-12-01T00:00:00.000Z',
          deletedAt: null,
        },
      ],
      distributionRuleItems: [
        {
          ruleId: 'r-1',
          pocketId: 'p-1',
          percent: 100,
        },
      ],
      settings: [{ key: 'currency', value: 'NIO' }],
    },
  };
}

describe('domain/backup', () => {
  it('serializes and parses a valid v3 backup payload cleanly', () => {
    const payload = makeValidV3Payload();
    const json = serializeBackupPayload(payload);
    const parsed = parseAndMigrateBackup(json);

    expect(parsed.migratedFromVersion).toBe(3);
    expect(parsed.payload).toEqual(payload);
  });

  it('migrates v1 and v2 backups to v3 including legacy colors and missing optional tables', () => {
    const v1Json = JSON.stringify({
      app: 'kaja-chica',
      schemaVersion: 1,
      exportedAt: '2026-06-01T00:00:00.000Z',
      data: {
        pockets: [
          {
            id: 'p-legacy',
            name: 'Ahorro',
            icon: 'piggy-bank',
            color: 'lime',
            budgetCents: 300000,
            createdAt: '2026-06-01T00:00:00.000Z',
            updatedAt: '2026-06-01T00:00:00.000Z',
          },
          {
            id: 'p-custom',
            name: 'Otros',
            icon: 'gift',
            color: 'white',
            budgetCents: 100000,
            createdAt: '2026-06-01T00:00:00.000Z',
            updatedAt: '2026-06-01T00:00:00.000Z',
          },
        ],
        transactions: [
          {
            id: 'tx-legacy',
            type: 'income',
            amountCents: 500000,
            pocketId: null,
            occurredAt: '2026-06-01T00:00:00.000Z',
            createdAt: '2026-06-01T00:00:00.000Z',
            updatedAt: '2026-06-01T00:00:00.000Z',
          },
        ],
      },
    });

    const migratedV1 = parseAndMigrateBackup(v1Json);
    expect(migratedV1.migratedFromVersion).toBe(1);
    expect(migratedV1.payload.schemaVersion).toBe(3);
    expect(migratedV1.payload.data.pockets[0]?.color).toBe('volt');
    expect(migratedV1.payload.data.pockets[1]?.color).toBe('white');
    expect(migratedV1.payload.data.pockets[0]?.period).toBe('monthly');
    expect(migratedV1.payload.data.pockets[0]?.carryOver).toBe(false);
    expect(migratedV1.payload.data.distributionRules).toEqual([]);
    expect(migratedV1.payload.data.distributionRuleItems).toEqual([]);
    expect(migratedV1.payload.data.settings).toEqual([]);

    const v2Json = JSON.stringify({
      app: 'kaja-chica',
      schemaVersion: 2,
      exportedAt: '2026-09-01T00:00:00.000Z',
      data: {
        pockets: [
          {
            id: 'p-2',
            name: 'Ocio',
            icon: 'sparkles',
            color: 'royal',
            budgetCents: 200000,
            createdAt: '2026-09-01T00:00:00.000Z',
            updatedAt: '2026-09-01T00:00:00.000Z',
          },
        ],
        transactions: [],
      },
    });
    const migratedV2 = parseAndMigrateBackup(v2Json);
    expect(migratedV2.migratedFromVersion).toBe(2);
    expect(migratedV2.payload.data.pockets[0]?.color).toBe('rose');
    expect(migratedV2.payload.data.distributionRules).toEqual([]);
  });

  it('rejects corrupt JSON, non-Kaja Chica files, unsupported future versions, and broken FKs', () => {
    expect(() => parseAndMigrateBackup('{bad json')).toThrow(DomainError);
    expect(() => parseAndMigrateBackup('{bad json')).toThrow('INVALID_BACKUP_FORMAT');

    expect(() =>
      parseAndMigrateBackup(JSON.stringify({ app: 'other-app', schemaVersion: 1 })),
    ).toThrow('INVALID_BACKUP_FORMAT');

    const futurePayload = { ...makeValidV3Payload(), schemaVersion: 99 };
    expect(() => parseAndMigrateBackup(JSON.stringify(futurePayload))).toThrow(
      'UNSUPPORTED_BACKUP_VERSION',
    );

    const brokenTxPocket = makeValidV3Payload();
    const brokenTxJson = JSON.stringify({
      ...brokenTxPocket,
      data: {
        ...brokenTxPocket.data,
        transactions: [{ ...brokenTxPocket.data.transactions[0], pocketId: 'missing-pocket' }],
      },
    });
    expect(() => parseAndMigrateBackup(brokenTxJson)).toThrow('INVALID_BACKUP_FORMAT');

    const brokenTransferPocket = JSON.stringify({
      ...brokenTxPocket,
      data: {
        ...brokenTxPocket.data,
        transactions: [{ ...brokenTxPocket.data.transactions[0], toPocketId: 'missing-to' }],
      },
    });
    expect(() => parseAndMigrateBackup(brokenTransferPocket)).toThrow('INVALID_BACKUP_FORMAT');

    const brokenRuleItem = JSON.stringify({
      ...brokenTxPocket,
      data: {
        ...brokenTxPocket.data,
        distributionRuleItems: [
          { ...brokenTxPocket.data.distributionRuleItems[0], ruleId: 'missing-rule' },
        ],
      },
    });
    expect(() => parseAndMigrateBackup(brokenRuleItem)).toThrow('INVALID_BACKUP_FORMAT');
  });

  it('calculates days since last backup and 30-day overdue reminder accurately', () => {
    const now = new Date('2026-12-12T12:00:00.000Z');
    expect(BACKUP_REMINDER_DAYS).toBe(30);
    expect(getDaysSinceLastBackup(null, now)).toBeNull();
    expect(getDaysSinceLastBackup('not-a-date', now)).toBeNull();
    expect(getDaysSinceLastBackup('2026-12-20T00:00:00.000Z', now)).toBe(0);
    expect(getDaysSinceLastBackup('2026-11-12T12:00:00.000Z', now)).toBe(30);
    expect(getDaysSinceLastBackup('2026-11-11T11:59:59.000Z', now)).toBe(31);
    expect(getDaysSinceLastBackup('2026-12-12T00:00:00.000Z')).not.toBeNull();

    expect(isBackupOverdue(null, now)).toBe(false);
    expect(isBackupOverdue('invalid', now)).toBe(false);
    expect(isBackupOverdue('2026-11-12T12:00:00.000Z', now)).toBe(false); // exactly 30 days
    expect(isBackupOverdue('2026-11-12T11:59:59.000Z', now)).toBe(true); // > 30 days
    expect(isBackupOverdue('2026-12-10T00:00:00.000Z', now, 1)).toBe(true);
    expect(isBackupOverdue('2020-01-01T00:00:00.000Z')).toBe(true);
  });
});
