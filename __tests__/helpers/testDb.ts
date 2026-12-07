/// <reference types="node" />

import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

import { drizzle } from 'drizzle-orm/expo-sqlite';
import type { SQLiteDatabase } from 'expo-sqlite';

import type { Db } from '@/db/client';
import * as schema from '@/db/schema';

interface MigrationJournal {
  entries: { tag: string }[];
}

function normalizeParams(params: unknown[]): SQLInputValue[] {
  return params.map((param) => {
    if (typeof param === 'boolean') {
      return param ? 1 : 0;
    }
    if (
      param === null ||
      typeof param === 'number' ||
      typeof param === 'string' ||
      param instanceof Uint8Array
    ) {
      return param;
    }
    throw new Error(`Unsupported SQLite parameter type: ${typeof param}`);
  });
}

function createExpoSqliteAdapter(nativeDb: DatabaseSync): SQLiteDatabase {
  const adapter = {
    prepareSync(sqlText: string) {
      return {
        executeSync(params: unknown[] = []) {
          const bound = normalizeParams(params);
          const trimmed = sqlText.trimStart().toUpperCase();
          const hasResultRows =
            trimmed.startsWith('SELECT') ||
            trimmed.startsWith('PRAGMA') ||
            trimmed.includes('RETURNING');

          if (hasResultRows) {
            const stmt = nativeDb.prepare(sqlText);
            const rows = stmt.all(...bound);
            return {
              changes: 0,
              lastInsertRowId: 0,
              getAllSync: () => rows,
              getFirstSync: () => rows[0] ?? null,
            };
          }

          const stmt = nativeDb.prepare(sqlText);
          const result = stmt.run(...bound);
          return {
            changes: Number(result.changes),
            lastInsertRowId: Number(result.lastInsertRowid),
            getAllSync: () => [],
            getFirstSync: () => null,
          };
        },
        executeForRawResultSync(params: unknown[] = []) {
          const bound = normalizeParams(params);
          const stmt = nativeDb.prepare(sqlText);
          stmt.setReturnArrays(true);
          const rows = stmt.all(...bound);
          return {
            getAllSync: () => rows,
          };
        },
      };
    },
  };

  return adapter as unknown as SQLiteDatabase;
}

function applyMigrations(nativeDb: DatabaseSync): void {
  const migrationsDir = path.resolve(process.cwd(), 'db/migrations');
  const journalPath = path.join(migrationsDir, 'meta/_journal.json');
  const journal = JSON.parse(fs.readFileSync(journalPath, 'utf8')) as MigrationJournal;

  for (const entry of journal.entries) {
    const sqlPath = path.join(migrationsDir, `${entry.tag}.sql`);
    const content = fs.readFileSync(sqlPath, 'utf8');
    const statements = content
      .split('--> statement-breakpoint')
      .map((stmt) => stmt.trim())
      .filter((stmt) => stmt.length > 0);

    for (const statement of statements) {
      nativeDb.exec(statement);
    }
  }
}

export interface TestDbContext {
  readonly db: Db;
  readonly close: () => void;
}

export function createTestDb(): TestDbContext {
  const nativeDb = new DatabaseSync(':memory:');
  nativeDb.exec('PRAGMA foreign_keys = ON;');
  applyMigrations(nativeDb);

  const client = createExpoSqliteAdapter(nativeDb);
  const db = drizzle(client, { schema });

  return {
    db,
    close: () => {
      nativeDb.close();
    },
  };
}
