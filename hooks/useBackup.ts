import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

import { db } from '@/db/client';
import { parseAndMigrateBackup } from '@/domain/backup';
import { isDomainError } from '@/domain/errors';
import { es } from '@/i18n/es';
import { triggerHaptic } from '@/lib/haptics';
import { restoreBackupSnapshot } from '@/services/backupService';
import { exportAndShareBackup, pickBackupJsonFile } from '@/services/shareBackupFile';
import { useSettingsStore } from '@/stores/settingsStore';

export function useBackup() {
  const lastBackupAt = useSettingsStore((state) => state.lastBackupAt);
  const hydrateSettings = useSettingsStore((state) => state.hydrate);
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const exportBackup = useCallback(async () => {
    if (isExporting || isImporting) {
      return;
    }

    setIsExporting(true);
    try {
      const result = await exportAndShareBackup(db);
      hydrateSettings(db);

      if (result.status === 'unavailable') {
        Alert.alert(es.settings.backupErrorTitle, es.settings.backupShareUnavailable);
        return;
      }

      triggerHaptic('success');
    } catch {
      Alert.alert(es.settings.backupErrorTitle, es.errors.unexpectedDescription);
    } finally {
      setIsExporting(false);
    }
  }, [hydrateSettings, isExporting, isImporting]);

  const importBackup = useCallback(async () => {
    if (isExporting || isImporting) {
      return;
    }

    setIsImporting(true);
    try {
      const rawJson = await pickBackupJsonFile();
      if (rawJson === null) {
        return;
      }

      // Pre-validate before asking confirmation so broken files fail fast without touching DB
      const { payload } = parseAndMigrateBackup(rawJson);
      const activePocketsCount = payload.data.pockets.filter((p) => p.deletedAt === null).length;
      const activeTxCount = payload.data.transactions.filter((t) => t.deletedAt === null).length;

      Alert.alert(
        es.settings.backupImportConfirmTitle,
        es.settings.backupImportConfirmMessage(activePocketsCount, activeTxCount),
        [
          { text: es.pockets.cancelAction, style: 'cancel' },
          {
            text: es.settings.backupImportConfirmAction,
            style: 'destructive',
            onPress: () => {
              try {
                const restored = restoreBackupSnapshot(db, rawJson);
                hydrateSettings(db);
                triggerHaptic('success');
                Alert.alert(
                  es.settings.backupImportSuccessTitle,
                  es.settings.backupImportSuccessMessage(
                    restored.pocketsCount,
                    restored.transactionsCount,
                  ),
                );
              } catch (restoreError) {
                const message = isDomainError(restoreError)
                  ? es.domainErrors[restoreError.code]
                  : es.errors.unexpectedDescription;
                Alert.alert(es.settings.backupErrorTitle, message);
              }
            },
          },
        ],
      );
    } catch (error) {
      const message = isDomainError(error)
        ? es.domainErrors[error.code]
        : es.domainErrors.INVALID_BACKUP_FORMAT;
      Alert.alert(es.settings.backupErrorTitle, message);
    } finally {
      setIsImporting(false);
    }
  }, [hydrateSettings, isExporting, isImporting]);

  return {
    lastBackupAt,
    isExporting,
    isImporting,
    exportBackup,
    importBackup,
  };
}
