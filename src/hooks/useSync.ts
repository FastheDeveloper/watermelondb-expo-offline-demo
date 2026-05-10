import { useCallback, useRef, useState } from 'react';
import { synchronize } from '@nozbe/watermelondb/sync';
import { database } from '../database';
import { useNetInfo } from './useNetInfo';
import { SCHEMA_VERSION } from '../database/schema';
import { MAX_SYNC_RETRIES, API_BASE_URL } from '../constants/config';
import type { SyncPullResponse } from '../types';

interface SyncState {
  isSyncing: boolean;
  lastSyncedAt: number | null;
  lastError: string | null;
}

interface UseSyncReturn extends SyncState {
  sync: () => Promise<{ success: boolean; retries: number }>;
}

export const useSync = (): UseSyncReturn => {
  const { isOnline } = useNetInfo();
  const isSyncingRef = useRef(false);
  const [state, setState] = useState<SyncState>({
    isSyncing: false,
    lastSyncedAt: null,
    lastError: null,
  });

  const performSync = useCallback(async (): Promise<void> => {
    await synchronize({
      database,

      pullChanges: async ({ lastPulledAt }) => {
        const response = await fetch(
          `${API_BASE_URL}/api/sync/pull?last_pulled_at=${lastPulledAt ?? 0}`,
        );

        if (!response.ok) {
          throw new Error(`Pull failed: ${response.status} ${response.statusText}`);
        }

        const result: SyncPullResponse = await response.json();
        return result;
      },

      pushChanges: async ({ changes, lastPulledAt }) => {
        const response = await fetch(`${API_BASE_URL}/api/sync/push`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            changes,
            last_pulled_at: lastPulledAt,
          }),
        });

        if (!response.ok) {
          const errorBody = await response.text();
          throw new Error(`Push failed: ${response.status} — ${errorBody}`);
        }
      },

      migrationsEnabledAtVersion: SCHEMA_VERSION,
    });

    if (__DEV__) {
      console.log('[Sync] completed successfully');
    }
  }, []);

  const sync = useCallback(async (): Promise<{ success: boolean; retries: number }> => {
    if (!isOnline) {
      return { success: false, retries: 0 };
    }

    // Prevent concurrent syncs — WatermelonDB's synchronize is not re-entrant
    if (isSyncingRef.current) {
      return { success: false, retries: 0 };
    }

    isSyncingRef.current = true;
    setState((prev) => ({ ...prev, isSyncing: true, lastError: null }));

    let retries = 0;

    while (retries < MAX_SYNC_RETRIES) {
      try {
        await performSync();

        setState({
          isSyncing: false,
          lastSyncedAt: Date.now(),
          lastError: null,
        });
        isSyncingRef.current = false;
        return { success: true, retries };
      } catch (error) {
        retries++;

        if (retries >= MAX_SYNC_RETRIES) {
          const message = error instanceof Error ? error.message : 'Unknown sync error';
          setState((prev) => ({
            ...prev,
            isSyncing: false,
            lastError: message,
          }));
          isSyncingRef.current = false;
          return { success: false, retries };
        }

        // Exponential backoff: 1s, 2s, 4s
        await new Promise((r) => setTimeout(r, 1000 * Math.pow(2, retries - 1)));
      }
    }

    isSyncingRef.current = false;
    setState((prev) => ({ ...prev, isSyncing: false }));
    return { success: false, retries };
  }, [isOnline, performSync]);

  return {
    sync,
    isSyncing: state.isSyncing,
    lastSyncedAt: state.lastSyncedAt,
    lastError: state.lastError,
  };
};
