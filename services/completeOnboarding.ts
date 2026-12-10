import type { Db } from '@/db/client';
import { pocketRepository } from '@/db/repositories/pocketRepository';
import { settingsRepository } from '@/db/repositories/settingsRepository';
import type { Cents, CurrencyCode } from '@/domain/money';
import type { PocketColorToken, PocketIconId } from '@/domain/schemas';
import type { PeriodType, Pocket } from '@/domain/types';
import { newId } from '@/lib/id';
import { CURRENCY_SETTING_KEY, ONBOARDING_COMPLETED_KEY } from '@/stores/settingsStore';

export interface SuggestedPocketPreset {
  readonly id: string;
  readonly name: string;
  readonly icon: PocketIconId;
  readonly color: PocketColorToken;
  readonly budgetNioCents: Cents;
  readonly period: PeriodType;
}

export interface CompleteOnboardingInput {
  readonly currencyCode: CurrencyCode;
  readonly selectedPresets: readonly SuggestedPocketPreset[];
  readonly generateId?: () => string;
}

export function completeOnboarding(db: Db, input: CompleteOnboardingInput): Pocket[] {
  const nextId = input.generateId ?? newId;
  return db.transaction((tx) => {
    const txDb = tx as unknown as Db;

    settingsRepository.set(txDb, CURRENCY_SETTING_KEY, input.currencyCode);
    settingsRepository.set(txDb, ONBOARDING_COMPLETED_KEY, 'true');

    let sortOrder = pocketRepository.getNextSortOrder(txDb);
    const created: Pocket[] = [];

    for (const preset of input.selectedPresets) {
      const pocket = pocketRepository.insert(txDb, {
        id: nextId(),
        name: preset.name,
        icon: preset.icon,
        color: preset.color,
        budgetCents: preset.budgetNioCents,
        period: preset.period,
        carryOver: false,
        sortOrder,
      });
      created.push(pocket);
      sortOrder += 1;
    }

    return created;
  });
}
