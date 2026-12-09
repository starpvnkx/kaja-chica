import { useCallback } from 'react';

import { db } from '@/db/client';
import type { CurrencyCode } from '@/domain/money';
import { useSettingsStore } from '@/stores/settingsStore';

export function useSetCurrencyCode(): (currency: CurrencyCode) => void {
  const setCurrencyCode = useSettingsStore((state) => state.setCurrencyCode);
  return useCallback(
    (currency: CurrencyCode) => {
      setCurrencyCode(db, currency);
    },
    [setCurrencyCode],
  );
}
