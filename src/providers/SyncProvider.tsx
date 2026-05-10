import React, { createContext, useContext, useEffect, type PropsWithChildren } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { useSync } from '../hooks/useSync';
import { useNetInfo } from '../hooks/useNetInfo';

interface SyncContextValue {
  isSyncing: boolean;
  lastSyncedAt: number | null;
  lastError: string | null;
  triggerSync: () => Promise<void>;
}

const SyncContext = createContext<SyncContextValue | null>(null);

export const SyncProvider = ({ children }: PropsWithChildren) => {
  const { sync, isSyncing, lastSyncedAt, lastError } = useSync();
  const { isOnline } = useNetInfo();

  // Sync when connectivity is restored
  useEffect(() => {
    if (isOnline) {
      sync();
    }
  }, [isOnline]);

  // Sync when app returns to foreground
  useEffect(() => {
    const handleAppState = (state: AppStateStatus): void => {
      if (state === 'active') {
        sync();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppState);
    return () => subscription.remove();
  }, [sync]);

  // Initial sync on mount
  useEffect(() => {
    sync();
  }, []);

  const triggerSync = async (): Promise<void> => {
    await sync();
  };

  return (
    <SyncContext.Provider value={{ isSyncing, lastSyncedAt, lastError, triggerSync }}>
      {children}
    </SyncContext.Provider>
  );
};

export const useSyncContext = (): SyncContextValue => {
  const context = useContext(SyncContext);
  if (!context) {
    throw new Error('useSyncContext must be used within SyncProvider');
  }
  return context;
};
