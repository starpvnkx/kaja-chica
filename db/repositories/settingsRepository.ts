import { eq } from 'drizzle-orm';

import type { Db } from '@/db/client';
import { settings } from '@/db/schema';

export const settingsRepository = {
  get: (db: Db, key: string): string | undefined => {
    const row = db.select().from(settings).where(eq(settings.key, key)).limit(1).get();
    return row?.value;
  },

  set: (db: Db, key: string, value: string): void => {
    db.insert(settings)
      .values({ key, value })
      .onConflictDoUpdate({
        target: settings.key,
        set: { value },
      })
      .run();
  },
};
