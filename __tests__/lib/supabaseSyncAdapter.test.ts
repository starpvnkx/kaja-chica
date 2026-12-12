import type { SyncChange } from '@/domain/sync';
import { SupabaseSyncAdapter } from '@/lib/sync/supabaseSyncAdapter';

describe('lib/sync/SupabaseSyncAdapter', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('pushes changes with merge-duplicates and pulls changes since timestamp', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce({ ok: true, status: 201 })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [
          {
            entity: 'pocket',
            record_id: 'p-1',
            updated_at: '2026-12-12T10:00:00.000Z',
            deleted_at: null,
            payload: { name: 'Comida' },
          },
        ],
      });
    global.fetch = fetchMock as unknown as typeof fetch;

    const adapter = new SupabaseSyncAdapter({
      url: 'https://example.supabase.co/',
      anonKey: 'anon-key',
      accessToken: 'jwt-token',
    });

    expect(adapter.name).toBe('supabase');

    // Empty push skips network call
    await adapter.push([]);
    expect(fetchMock).not.toHaveBeenCalled();

    const change: SyncChange = {
      entity: 'pocket',
      recordId: 'p-1',
      updatedAt: '2026-12-12T10:00:00.000Z',
      deletedAt: null,
      payload: { name: 'Comida' },
    };

    await adapter.push([change]);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://example.supabase.co/rest/v1/sync_changes',
      expect.objectContaining({ method: 'POST' }),
    );

    const pulled = await adapter.pull('2026-12-01T00:00:00.000Z');
    expect(pulled).toEqual([change]);
  });

  it('throws on non-OK HTTP responses during push and pull', async () => {
    global.fetch = jest
      .fn()
      .mockResolvedValue({ ok: false, status: 500 }) as unknown as typeof fetch;

    const adapter = new SupabaseSyncAdapter({
      url: 'https://example.supabase.co',
      anonKey: 'anon-key',
      accessToken: 'jwt-token',
    });

    await expect(
      adapter.push([
        {
          entity: 'setting',
          recordId: 'theme',
          updatedAt: '2026-12-12T10:00:00.000Z',
          deletedAt: null,
          payload: { value: 'dark' },
        },
      ]),
    ).rejects.toThrow('Supabase sync push failed (500)');

    await expect(adapter.pull(null)).rejects.toThrow('Supabase sync pull failed (500)');
  });
});
