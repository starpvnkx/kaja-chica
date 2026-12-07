import type { Db } from '@/db/client';
import { pocketRepository } from '@/db/repositories/pocketRepository';
import { DomainError } from '@/domain/errors';
import type { Pocket } from '@/domain/types';

export function archivePocket(db: Db, id: string): Pocket {
  return db.transaction((tx) => {
    const archived = pocketRepository.archive(tx, id);
    if (!archived) {
      throw new DomainError('POCKET_NOT_FOUND');
    }
    return archived;
  });
}
