import { type Cents, type CurrencyCode, convertFromBaseNio } from '@/domain/money';
import type { Transaction, TransactionType } from '@/domain/types';
import { es } from '@/i18n/es';

export interface BuildTransactionsCsvOptions {
  readonly pocketNamesById: ReadonlyMap<string, string>;
  readonly currencyCode: CurrencyCode;
}

const UTF8_BOM = '\uFEFF';
const CSV_LINE_ENDING = '\r\n';

export function escapeCsvField(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function formatCsvDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }

  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  const hours = String(date.getUTCHours()).padStart(2, '0');
  const minutes = String(date.getUTCMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

function formatTransactionType(type: TransactionType): string {
  switch (type) {
    case 'income':
      return es.expenses.defaultIncomeLabel;
    case 'transfer':
      return es.expenses.defaultTransferLabel;
    case 'expense':
    default:
      return es.expenses.defaultExpenseLabel;
  }
}

function resolvePocketLabel(
  transaction: Transaction,
  pocketNamesById: ReadonlyMap<string, string>,
): string {
  const fromName = transaction.pocketId
    ? (pocketNamesById.get(transaction.pocketId) ?? es.home.generalLabel)
    : es.home.generalLabel;

  if (transaction.type === 'transfer' && transaction.toPocketId) {
    const toName = pocketNamesById.get(transaction.toPocketId) ?? es.home.generalLabel;
    return `${fromName} → ${toName}`;
  }

  return fromName;
}

function formatCsvAmount(
  amountCents: Cents,
  type: TransactionType,
  currencyCode: CurrencyCode,
): string {
  const converted = convertFromBaseNio(amountCents, currencyCode);
  const signed = type === 'expense' ? -Math.abs(converted) : Math.abs(converted);
  return (signed / 100).toFixed(2);
}

export function buildTransactionsCsv(
  rows: readonly Transaction[],
  options: BuildTransactionsCsvOptions,
): string {
  const headers = [
    es.history.csvHeaders.date,
    es.history.csvHeaders.type,
    es.history.csvHeaders.pocket,
    es.history.csvHeaders.amount,
    es.history.csvHeaders.currency,
    es.history.csvHeaders.note,
  ];

  const lines: string[] = [headers.map(escapeCsvField).join(',')];

  for (const tx of rows) {
    const fields = [
      formatCsvDate(tx.occurredAt),
      formatTransactionType(tx.type),
      resolvePocketLabel(tx, options.pocketNamesById),
      formatCsvAmount(tx.amountCents, tx.type, options.currencyCode),
      options.currencyCode,
      tx.note ?? '',
    ];
    lines.push(fields.map(escapeCsvField).join(','));
  }

  return `${UTF8_BOM}${lines.join(CSV_LINE_ENDING)}`;
}
