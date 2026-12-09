import { DomainError } from './errors';

export type Cents = number & { readonly __brand: 'Cents' };

export type CurrencyCode = 'NIO' | 'USD';

export const DEFAULT_CURRENCY: CurrencyCode = 'NIO';
export const DEFAULT_LOCALE = 'es-NI';
export const ZERO_CENTS = 0 as Cents;

export function getLocaleForCurrency(currency: string): string {
  return currency === 'USD' ? 'en-US' : DEFAULT_LOCALE;
}

export function getCurrencySymbol(currency: CurrencyCode): string {
  return currency === 'USD' ? '$' : 'C$';
}

const AMOUNT_PATTERN = /^(?:\d+(?:[.,]\d{1,2})?|[.,]\d{1,2})$/;
const MAX_SAFE_CENTS = BigInt(Number.MAX_SAFE_INTEGER);

export function cents(value: number): Cents {
  if (!Number.isSafeInteger(value)) {
    throw new DomainError('INVALID_AMOUNT');
  }
  return value === 0 ? ZERO_CENTS : (value as Cents);
}

export function toCents(input: string): Cents {
  const normalized = input.trim();
  if (!AMOUNT_PATTERN.test(normalized)) {
    throw new DomainError('INVALID_AMOUNT');
  }

  const [wholeRaw, fractionRaw = ''] = normalized.split(/[.,]/);
  const whole = wholeRaw === '' ? '0' : wholeRaw;
  const fraction = fractionRaw.padEnd(2, '0');
  const total = BigInt(whole) * 100n + BigInt(fraction);

  if (total > MAX_SAFE_CENTS) {
    throw new DomainError('INVALID_AMOUNT');
  }

  return cents(Number(total));
}

export function add(a: Cents, b: Cents): Cents {
  return cents(a + b);
}

export function subtract(a: Cents, b: Cents): Cents {
  return cents(a - b);
}

export function sum(values: readonly Cents[]): Cents {
  return values.reduce((acc, value) => add(acc, value), ZERO_CENTS);
}

export function percentOf(total: Cents, percent: number): Cents {
  if (!Number.isFinite(percent) || percent < 0) {
    throw new DomainError('INVALID_AMOUNT');
  }
  return cents(Math.floor((total * percent) / 100));
}

export function formatMoney(
  value: Cents,
  currency: string = DEFAULT_CURRENCY,
  locale: string = getLocaleForCurrency(currency),
): string {
  const amount = value === 0 ? 0 : value / 100;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount);
}
