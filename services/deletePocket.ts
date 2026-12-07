import type { Db } from '@/db/client';
import { pocketRepository } from '@/db/repositories/pocketRepository';
import { DomainError } from '@/domain/errors';
import type { Pocket } from '@/domain/types';

export function deletePocket(db: Db, id: string): Pocket {
  return db.transaction((tx) => {
    const deleted = pocketRepository.softDelete(tx, id);
    if (!deleted) {
      throw new DomainError('POCKET_NOT_FOUND');
    }
    return deleted;
  });
}
