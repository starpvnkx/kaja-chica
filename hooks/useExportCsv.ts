import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

import { db } from '@/db/client';
import type { TransactionFilter } from '@/db/repositories/transactionRepository';
import { useCurrencyCode } from '@/hooks/useCurrency';
import { es } from '@/i18n/es';
import { triggerHaptic } from '@/lib/haptics';
import { exportTransactionsCsv } from '@/services/exportTransactionsCsv';

export function useExportCsv() {
  const currencyCode = useCurrencyCode();
  const [isExporting, setIsExporting] = useState(false);

  const runExport = useCallback(
    async (filter?: TransactionFilter) => {
      if (isExporting) {
        return;
      }

      setIsExporting(true);
      try {
        const result = await exportTransactionsCsv(db, {
          filter,
          currencyCode,
        });

        if (result.status === 'empty') {
          Alert.alert(es.history.exportEmptyTitle, es.history.exportEmptyMessage);
          return;
        }

        if (result.status === 'unavailable') {
          Alert.alert(es.history.exportErrorTitle, es.history.exportUnavailableMessage);
          return;
        }

        triggerHaptic('success');
      } catch {
        Alert.alert(es.history.exportErrorTitle, es.errors.unexpectedDescription);
      } finally {
        setIsExporting(false);
      }
    },
    [currencyCode, isExporting],
  );

  return {
    exportCsv: runExport,
    isExporting,
  };
}
