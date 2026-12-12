import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import type { Db } from '@/db/client';
import { es } from '@/i18n/es';

import { createBackupSnapshot } from './backupService';

export interface ExportAndShareBackupResult {
  readonly status: 'exported' | 'unavailable';
  readonly fileUri: string;
  readonly exportedAt: string;
}

function buildBackupFilename(now: Date): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `kaja-chica-respaldo-${year}-${month}-${day}.json`;
}

export async function exportAndShareBackup(
  db: Db,
  now: Date = new Date(),
): Promise<ExportAndShareBackupResult> {
  const { payload, json } = createBackupSnapshot(db, now);

  const file = new File(Paths.cache, buildBackupFilename(now));
  file.create({ overwrite: true });
  file.write(json);

  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) {
    return {
      status: 'unavailable',
      fileUri: file.uri,
      exportedAt: payload.exportedAt,
    };
  }

  await Sharing.shareAsync(file.uri, {
    mimeType: 'application/json',
    UTI: 'public.json',
    dialogTitle: es.settings.backupExportAction,
  });

  return {
    status: 'exported',
    fileUri: file.uri,
    exportedAt: payload.exportedAt,
  };
}

export async function pickBackupJsonFile(): Promise<string | null> {
  const picked = await File.pickFileAsync({
    multipleFiles: false,
    mimeTypes: ['application/json', 'text/plain'],
  });

  if (picked.canceled) {
    return null;
  }

  return await picked.result.text();
}
