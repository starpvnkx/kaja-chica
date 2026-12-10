import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import type { Db } from '@/db/client';
import { pocketRepository } from '@/db/repositories/pocketRepository';
import {
  type TransactionFilter,
  transactionRepository,
} from '@/db/repositories/transactionRepository';
import type { CurrencyCode } from '@/domain/money';
import { es } from '@/i18n/es';
import { buildTransactionsCsv } from '@/lib/csv';

export interface ExportTransactionsCsvInput {
  readonly filter?: TransactionFilter;
  readonly currencyCode: CurrencyCode;
  readonly now?: Date;
}

export interface ExportTransactionsCsvResult {
  readonly status: 'exported' | 'empty' | 'unavailable';
  readonly exportedCount: number;
  readonly fileUri?: string;
}

function buildFilename(now: Date): string {
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const day = String(now.getUTCDate()).padStart(2, '0');
  return `kaja-chica-movimientos-${year}-${month}-${day}.csv`;
}

export async function exportTransactionsCsv(
  db: Db,
  input: ExportTransactionsCsvInput,
): Promise<ExportTransactionsCsvResult> {
  const rows = transactionRepository.findFiltered(db, input.filter ?? {});
  if (rows.length === 0) {
    return { status: 'empty', exportedCount: 0 };
  }

  const allPockets = pocketRepository.findAll(db, { includeArchived: true });
  const pocketNamesById = new Map<string, string>(
    allPockets.map((pocket) => [pocket.id, pocket.name]),
  );

  const csvContent = buildTransactionsCsv(rows, {
    pocketNamesById,
    currencyCode: input.currencyCode,
  });

  const file = new File(Paths.cache, buildFilename(input.now ?? new Date()));
  file.create({ overwrite: true });
  file.write(csvContent);

  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) {
    return {
      status: 'unavailable',
      exportedCount: rows.length,
      fileUri: file.uri,
    };
  }

  await Sharing.shareAsync(file.uri, {
    mimeType: 'text/csv',
    UTI: 'public.comma-separated-values-text',
    dialogTitle: es.history.exportCsvAction,
  });

  return {
    status: 'exported',
    exportedCount: rows.length,
    fileUri: file.uri,
  };
}
