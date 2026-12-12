import type { Db } from '@/db/client';
import { settingsRepository } from '@/db/repositories/settingsRepository';
import { distributionRuleItems, distributionRules, pockets, transactions } from '@/db/schema';
import {
  BIOMETRIC_LOCK_KEY,
  ONBOARDING_COMPLETED_KEY,
  REMINDER_ENABLED_KEY,
} from '@/stores/settingsStore';

export interface ResetLocalDataOptions {
  readonly resetOnboarding?: boolean;
}

export function resetLocalData(db: Db, options: ResetLocalDataOptions = {}): void {
  const shouldResetOnboarding = options.resetOnboarding ?? true;

  db.transaction((tx) => {
    const txDb = tx as unknown as Db;
    txDb.delete(transactions).run();
    txDb.delete(distributionRuleItems).run();
    txDb.delete(distributionRules).run();
    txDb.delete(pockets).run();

    settingsRepository.set(txDb, BIOMETRIC_LOCK_KEY, 'false');
    settingsRepository.set(txDb, REMINDER_ENABLED_KEY, 'false');
    if (shouldResetOnboarding) {
      settingsRepository.set(txDb, ONBOARDING_COMPLETED_KEY, 'false');
    }
  });
}
