import { drizzle } from 'drizzle-orm/expo-sqlite';
import type { BaseSQLiteDatabase } from 'drizzle-orm/sqlite-core';
import { type SQLiteRunResult, openDatabaseSync } from 'expo-sqlite';

import * as schema from './schema';

const DATABASE_NAME = 'kaja_chica.db';

export const expoDb = openDatabaseSync(DATABASE_NAME, {
  enableChangeListener: true,
});

expoDb.execSync('PRAGMA foreign_keys = ON;');

export const db = drizzle(expoDb, { schema });

export type Db = BaseSQLiteDatabase<'sync', SQLiteRunResult, typeof schema>;
