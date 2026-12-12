import { NoopSyncAdapter, type SyncChange, filterChangesSince } from '@/domain/sync';

describe('domain/sync', () => {
  it('provides a local-only NoopSyncAdapter implementing SyncPort', async () => {
    const adapter = new NoopSyncAdapter();
    expect(adapter.name).toBe('local-only');
    await expect(adapter.push([])).resolves.toBeUndefined();
    await expect(adapter.pull(null)).resolves.toEqual([]);
  });

  it('filters sync changes strictly newer than sinceIso', () => {
    const changes: readonly SyncChange[] = [
      {
        entity: 'pocket',
        recordId: 'p-1',
        updatedAt: '2026-12-01T10:00:00.000Z',
        deletedAt: null,
        payload: { name: 'Comida' },
      },
      {
        entity: 'transaction',
        recordId: 'tx-1',
        updatedAt: '2026-12-10T10:00:00.000Z',
        deletedAt: null,
        payload: { amountCents: 15000 },
      },
    ];

    expect(filterChangesSince(changes, null)).toHaveLength(2);
    expect(filterChangesSince(changes, 'not-a-date')).toHaveLength(2);
    expect(filterChangesSince(changes, '2026-12-01T10:00:00.000Z').map((c) => c.recordId)).toEqual([
      'tx-1',
    ]);
  });
});
