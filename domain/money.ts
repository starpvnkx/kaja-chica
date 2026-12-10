import { DomainError } from './errors';

export type Cents = number & { readonly __brand: 'Cents' };

export type CurrencyCode = 'NIO' | 'USD';

export const DEFAULT_CURRENCY: CurrencyCode = 'NIO';
export const DEFAULT_LOCALE = 'es-NI';
export const ZERO_CENTS = 0 as Cents;
export const NIO_PER_USD = 36.62;

const NIO_PER_USD_NUMERATOR = 3662n;
const NIO_PER_USD_DENOMINATOR = 100n;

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

export function convertFromBaseNio(nioCents: Cents, currency: CurrencyCode): Cents {
  if (currency === 'NIO' || nioCents === ZERO_CENTS) {
    return nioCents;
  }

  const sign = nioCents < 0 ? -1 : 1;
  const abs = BigInt(Math.abs(nioCents));
  const converted =
    (abs * NIO_PER_USD_DENOMINATOR + NIO_PER_USD_NUMERATOR / 2n) / NIO_PER_USD_NUMERATOR;

  return cents(sign * Number(converted));
}

export function convertToBaseNio(displayCents: Cents, currency: CurrencyCode): Cents {
  if (currency === 'NIO' || displayCents === ZERO_CENTS) {
    return displayCents;
  }

  const sign = displayCents < 0 ? -1 : 1;
  const abs = BigInt(Math.abs(displayCents));
  const converted =
    (abs * NIO_PER_USD_NUMERATOR + NIO_PER_USD_DENOMINATOR / 2n) / NIO_PER_USD_DENOMINATOR;

  if (converted > MAX_SAFE_CENTS) {
    throw new DomainError('INVALID_AMOUNT');
  }

  return cents(sign * Number(converted));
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

export function formatBaseMoney(
  nioCents: Cents,
  currency: CurrencyCode = DEFAULT_CURRENCY,
  locale: string = getLocaleForCurrency(currency),
): string {
  return formatMoney(convertFromBaseNio(nioCents, currency), currency, locale);
}
