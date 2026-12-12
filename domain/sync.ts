export type SyncEntity = 'pocket' | 'transaction' | 'distribution_rule' | 'setting';

export interface SyncChange {
  readonly entity: SyncEntity;
  readonly recordId: string;
  readonly updatedAt: string;
  readonly deletedAt: string | null;
  readonly payload: Readonly<Record<string, unknown>>;
}

export interface SyncPort {
  readonly name: string;
  push(changes: readonly SyncChange[]): Promise<void>;
  pull(sinceIso: string | null): Promise<readonly SyncChange[]>;
}

export class NoopSyncAdapter implements SyncPort {
  readonly name = 'local-only';

  async push(_changes: readonly SyncChange[]): Promise<void> {
    return;
  }

  async pull(_sinceIso: string | null): Promise<readonly SyncChange[]> {
    return [];
  }
}

export function filterChangesSince(
  changes: readonly SyncChange[],
  sinceIso: string | null,
): readonly SyncChange[] {
  if (!sinceIso) {
    return [...changes];
  }
  const sinceMs = Date.parse(sinceIso);
  if (Number.isNaN(sinceMs)) {
    return [...changes];
  }
  return changes.filter((change) => Date.parse(change.updatedAt) > sinceMs);
}
