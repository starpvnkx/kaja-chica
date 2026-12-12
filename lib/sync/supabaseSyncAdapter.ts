import type { SyncChange, SyncPort } from '@/domain/sync';

export interface SupabaseSyncConfig {
  readonly url: string;
  readonly anonKey: string;
  readonly accessToken: string;
  readonly tableName?: string;
}

interface SupabaseSyncRow {
  readonly entity: SyncChange['entity'];
  readonly record_id: string;
  readonly updated_at: string;
  readonly deleted_at: string | null;
  readonly payload: Record<string, unknown>;
}

/**
 * Proof-of-concept adapter implementing SyncPort over Supabase PostgREST.
 * Uses standard fetch with zero additional runtime SDK dependencies, keeping
 * Kaja Chica 100% local-first until the user opts in to cloud sync.
 */
export class SupabaseSyncAdapter implements SyncPort {
  readonly name = 'supabase';
  private readonly endpoint: string;
  private readonly headers: Record<string, string>;

  constructor(config: SupabaseSyncConfig) {
    const baseUrl = config.url.replace(/\/+$/, '');
    const table = config.tableName ?? 'sync_changes';
    this.endpoint = `${baseUrl}/rest/v1/${table}`;
    this.headers = {
      apikey: config.anonKey,
      Authorization: `Bearer ${config.accessToken}`,
      'Content-Type': 'application/json',
    };
  }

  async push(changes: readonly SyncChange[]): Promise<void> {
    if (changes.length === 0) {
      return;
    }

    const rows: SupabaseSyncRow[] = changes.map((change) => ({
      entity: change.entity,
      record_id: change.recordId,
      updated_at: change.updatedAt,
      deleted_at: change.deletedAt,
      payload: { ...change.payload },
    }));

    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: {
        ...this.headers,
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify(rows),
    });

    if (!response.ok) {
      throw new Error(`Supabase sync push failed (${response.status})`);
    }
  }

  async pull(sinceIso: string | null): Promise<readonly SyncChange[]> {
    const query = sinceIso
      ? `?updated_at=gt.${encodeURIComponent(sinceIso)}&order=updated_at.asc`
      : '?order=updated_at.asc';

    const response = await fetch(`${this.endpoint}${query}`, {
      method: 'GET',
      headers: this.headers,
    });

    if (!response.ok) {
      throw new Error(`Supabase sync pull failed (${response.status})`);
    }

    const rows = (await response.json()) as SupabaseSyncRow[];
    return rows.map((row) => ({
      entity: row.entity,
      recordId: row.record_id,
      updatedAt: row.updated_at,
      deletedAt: row.deleted_at,
      payload: row.payload,
    }));
  }
}
