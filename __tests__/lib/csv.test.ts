import { toCents } from '@/domain/money';
import type { Transaction } from '@/domain/types';
import { buildTransactionsCsv, escapeCsvField, formatCsvDate } from '@/lib/csv';

function makeTx(overrides: Partial<Transaction>): Transaction {
  return {
    id: 'tx-1',
    type: 'expense',
    amountCents: toCents('100'),
    pocketId: 'p-food',
    toPocketId: null,
    groupId: null,
    occurredAt: '2026-12-10T14:30:00.000Z',
    note: null,
    createdAt: '2026-12-10T14:30:00.000Z',
    updatedAt: '2026-12-10T14:30:00.000Z',
    deletedAt: null,
    ...overrides,
  };
}

describe('lib/csv', () => {
  it('escapes RFC 4180 special characters properly', () => {
    expect(escapeCsvField('Comida')).toBe('Comida');
    expect(escapeCsvField('Almuerzo, café')).toBe('"Almuerzo, café"');
    expect(escapeCsvField('Dijo "hola"')).toBe('"Dijo ""hola"""');
    expect(escapeCsvField('Línea 1\nLínea 2')).toBe('"Línea 1\nLínea 2"');
  });

  it('formats ISO timestamps into spreadsheet-friendly YYYY-MM-DD HH:mm', () => {
    expect(formatCsvDate('2026-12-10T14:05:00.000Z')).toBe('2026-12-10 14:05');
    expect(formatCsvDate('not-a-date')).toBe('not-a-date');
  });

  it('builds UTF-8 BOM CSV with fecha, tipo, bolsillo, monto, moneda, and nota in NIO and USD', () => {
    const pocketNamesById = new Map<string, string>([
      ['p-food', 'Comida'],
      ['p-fun', 'Ocio'],
    ]);

    const rows: readonly Transaction[] = [
      makeTx({
        id: 'tx-expense',
        type: 'expense',
        amountCents: toCents('9000'),
        pocketId: 'p-food',
        note: 'Súper, mercado "central"',
      }),
      makeTx({
        id: 'tx-income',
        type: 'income',
        amountCents: toCents('3662'),
        pocketId: null,
        note: 'Quincena',
      }),
      makeTx({
        id: 'tx-transfer',
        type: 'transfer',
        amountCents: toCents('366.20'),
        pocketId: 'p-fun',
        toPocketId: 'p-food',
        note: 'Ajuste',
      }),
    ];

    const nioCsv = buildTransactionsCsv(rows, { pocketNamesById, currencyCode: 'NIO' });
    expect(nioCsv.startsWith('\uFEFFFecha,Tipo,Bolsillo,Monto,Moneda,Nota\r\n')).toBe(true);
    const nioLines = nioCsv.slice(1).split('\r\n');
    expect(nioLines).toEqual([
      'Fecha,Tipo,Bolsillo,Monto,Moneda,Nota',
      '2026-12-10 14:30,Gasto,Comida,-9000.00,NIO,"Súper, mercado ""central"""',
      '2026-12-10 14:30,Ingreso,General,3662.00,NIO,Quincena',
      '2026-12-10 14:30,Transferencia,Ocio → Comida,366.20,NIO,Ajuste',
    ]);

    const usdCsv = buildTransactionsCsv(rows, { pocketNamesById, currencyCode: 'USD' });
    const usdLines = usdCsv.slice(1).split('\r\n');
    expect(usdLines).toEqual([
      'Fecha,Tipo,Bolsillo,Monto,Moneda,Nota',
      '2026-12-10 14:30,Gasto,Comida,-245.77,USD,"Súper, mercado ""central"""',
      '2026-12-10 14:30,Ingreso,General,100.00,USD,Quincena',
      '2026-12-10 14:30,Transferencia,Ocio → Comida,10.00,USD,Ajuste',
    ]);
  });
});
