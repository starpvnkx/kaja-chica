import { useCallback } from 'react';

import { type Cents, type CurrencyCode, formatMoney } from '@/domain/money';
import { useSettingsStore } from '@/stores/settingsStore';

export function useCurrencyCode(): CurrencyCode {
  return useSettingsStore((state) => state.currencyCode);
}

export function useFormatMoney(): (value: Cents) => string {
  const currencyCode = useCurrencyCode();
  return useCallback((value: Cents) => formatMoney(value, currencyCode), [currencyCode]);
}
