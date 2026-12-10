import { DomainError } from '@/domain/errors';
import {
  DEFAULT_CURRENCY,
  DEFAULT_LOCALE,
  NIO_PER_USD,
  ZERO_CENTS,
  add,
  cents,
  convertFromBaseNio,
  convertToBaseNio,
  formatBaseMoney,
  formatMoney,
  getCurrencySymbol,
  getLocaleForCurrency,
  percentOf,
  subtract,
  sum,
  toCents,
} from '@/domain/money';

describe('domain/money', () => {
  describe('defaults', () => {
    it('uses Nicaraguan Cordobas (NIO / es-NI) by default', () => {
      expect(DEFAULT_CURRENCY).toBe('NIO');
      expect(DEFAULT_LOCALE).toBe('es-NI');
      expect(ZERO_CENTS).toBe(0);
    });
  });

  describe('cents', () => {
    it('accepts safe integers and normalizes -0 to 0', () => {
      expect(cents(0)).toBe(0);
      expect(Object.is(cents(-0), 0)).toBe(true);
      expect(cents(1250)).toBe(1250);
      expect(cents(-500)).toBe(-500);
      expect(cents(Number.MAX_SAFE_INTEGER)).toBe(Number.MAX_SAFE_INTEGER);
    });

    it.each([12.5, 0.1, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])(
      'rejects non-integer or non-finite value %p',
      (invalid) => {
        expect(() => cents(invalid)).toThrow(DomainError);
        expect(() => cents(invalid)).toThrow('INVALID_AMOUNT');
      },
    );

    it('rejects values beyond MAX_SAFE_INTEGER', () => {
      expect(() => cents(Number.MAX_SAFE_INTEGER + 1)).toThrow('INVALID_AMOUNT');
    });
  });

  describe('toCents', () => {
    it.each([
      ['0', 0],
      ['0.00', 0],
      ['0.0', 0],
      ['0.01', 1],
      ['0.10', 10],
      ['0.20', 20],
      ['12.5', 1250],
      ['12.50', 1250],
      ['12,50', 1250],
      ['100', 10000],
      ['.50', 50],
      [',5', 50],
      ['  45.90  ', 4590],
      ['19.99', 1999],
      ['1.15', 115],
      ['10000000.00', 1000000000],
      ['90071992547409.91', Number.MAX_SAFE_INTEGER],
    ])('parses %p into %d cents without float rounding errors', (input, expected) => {
      expect(toCents(input)).toBe(expected);
    });

    it.each([
      '',
      '   ',
      'abc',
      '-10',
      '-0.01',
      '12.345',
      '12,345',
      '12.',
      '.',
      ',',
      '12..50',
      '1,000',
      '1,234.50',
      'C$10',
      '90071992547409.92',
      '99999999999999999999',
    ])('rejects invalid input %p with INVALID_AMOUNT', (invalid) => {
      expect(() => toCents(invalid)).toThrow(DomainError);
      expect(() => toCents(invalid)).toThrow('INVALID_AMOUNT');
    });
  });

  describe('arithmetic (add, subtract, sum)', () => {
    it('adds 0.10 + 0.20 to exactly 0.30', () => {
      const total = add(toCents('0.10'), toCents('0.20'));
      expect(total).toBe(30);
      expect(formatMoney(total)).toBe('C$0.30');
    });

    it('subtracts amounts and supports negative balances', () => {
      expect(subtract(toCents('50.00'), toCents('12.50'))).toBe(3750);
      expect(subtract(toCents('10.00'), toCents('15.50'))).toBe(-550);
    });

    it('sums empty, single, and multi-item lists accurately', () => {
      expect(sum([])).toBe(0);
      expect(sum([toCents('19.99')])).toBe(1999);
      expect(sum([toCents('0.10'), toCents('0.20'), toCents('19.99')])).toBe(2029);
      expect(sum([cents(5000), cents(-1250), cents(-750)])).toBe(3000);
    });

    it('throws INVALID_AMOUNT on integer overflow', () => {
      expect(() => add(cents(Number.MAX_SAFE_INTEGER), cents(1))).toThrow('INVALID_AMOUNT');
    });
  });

  describe('percentOf', () => {
    it('calculates percentages and floors fractional cents', () => {
      expect(percentOf(toCents('100.00'), 0)).toBe(0);
      expect(percentOf(toCents('100.00'), 50)).toBe(5000);
      expect(percentOf(toCents('100.00'), 100)).toBe(10000);
      expect(percentOf(toCents('100.00'), 33.33)).toBe(3333);
      expect(percentOf(cents(100), 33)).toBe(33);
      expect(percentOf(cents(1), 50)).toBe(0);
    });

    it.each([-1, -0.01, Number.NaN, Number.POSITIVE_INFINITY])(
      'rejects invalid percent %p',
      (invalidPercent) => {
        expect(() => percentOf(toCents('100.00'), invalidPercent)).toThrow('INVALID_AMOUNT');
      },
    );
  });

  describe('formatMoney', () => {
    it('formats amounts in NIO (es-NI) by default', () => {
      expect(formatMoney(ZERO_CENTS)).toBe('C$0.00');
      expect(formatMoney(toCents('0.30'))).toBe('C$0.30');
      expect(formatMoney(toCents('12.50'))).toBe('C$12.50');
      expect(formatMoney(toCents('1234.50'))).toBe('C$1,234.50');
      expect(formatMoney(cents(-1250))).toBe('-C$12.50');
    });

    it('supports formatting in other currencies such as USD', () => {
      expect(formatMoney(toCents('1234.50'), 'USD')).toBe('$1,234.50');
      expect(formatMoney(toCents('1234.50'), 'USD', 'en-US')).toBe('$1,234.50');
      expect(formatMoney(toCents('12.50'), 'USD', 'es-NI')).toMatch(/USD\s?12\.50/);
      expect(getLocaleForCurrency('USD')).toBe('en-US');
      expect(getLocaleForCurrency('NIO')).toBe('es-NI');
      expect(getCurrencySymbol('USD')).toBe('$');
      expect(getCurrencySymbol('NIO')).toBe('C$');
    });
  });

  describe('NIO / USD exchange conversion (1 USD = 36.62 NIO)', () => {
    it('converts base NIO cents to USD and back using 36.62 NIO per USD', () => {
      expect(NIO_PER_USD).toBe(36.62);
      expect(convertFromBaseNio(ZERO_CENTS, 'USD')).toBe(0);
      expect(convertFromBaseNio(toCents('9000'), 'NIO')).toBe(900000);
      expect(convertFromBaseNio(toCents('36.62'), 'USD')).toBe(100);
      expect(convertFromBaseNio(toCents('9000'), 'USD')).toBe(24577);
      expect(convertFromBaseNio(cents(-900000), 'USD')).toBe(-24577);

      expect(convertToBaseNio(ZERO_CENTS, 'USD')).toBe(0);
      expect(convertToBaseNio(toCents('9000'), 'NIO')).toBe(900000);
      expect(convertToBaseNio(toCents('1'), 'USD')).toBe(3662);
      expect(convertToBaseNio(toCents('100'), 'USD')).toBe(366200);
      expect(convertToBaseNio(cents(-100), 'USD')).toBe(-3662);
    });

    it('throws INVALID_AMOUNT if USD to NIO conversion overflows MAX_SAFE_INTEGER', () => {
      expect(() => convertToBaseNio(cents(Number.MAX_SAFE_INTEGER), 'USD')).toThrow(
        'INVALID_AMOUNT',
      );
    });

    it('formats base NIO amounts converted into the active display currency', () => {
      expect(formatBaseMoney(toCents('9000'))).toBe('C$9,000.00');
      expect(formatBaseMoney(toCents('9000'), 'NIO')).toBe('C$9,000.00');
      expect(formatBaseMoney(toCents('9000'), 'USD')).toBe('$245.77');
      expect(formatBaseMoney(toCents('36.62'), 'USD')).toBe('$1.00');
      expect(formatBaseMoney(cents(-900000), 'USD')).toBe('-$245.77');
    });
  });
});
