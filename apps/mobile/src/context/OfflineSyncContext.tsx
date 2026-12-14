import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { localStorage } from '@/storage/localStorage';
import { transactionsApi, CreateTransactionRequest } from '@/api/transactions';
import { ApiError, getApiBaseUrl } from '@/api/client';
import { useAuth } from '@/context/AuthContext';
import { haptics } from '@/utils/haptics';

export interface QueuedTransaction {
  id: string;
  accountId: string;
  accountName: string;
  currency: string;
  type: 'Expense' | 'Income' | 'Transfer';
  amount: number;
  category: string;
  categoryId?: string | null;
  description?: string;
  transactionDate: string;
  destinationAccountId?: string;
  destinationAccountName?: string;
  destinationAmount?: number | null;
  budgetSliceId?: string | null;
  accountAllocationId?: string | null;
  createdAt: string;
  syncStatus: 'pending' | 'syncing' | 'failed';
  errorMessage?: string;
  retryCount: number;
}

interface OfflineSyncContextValue {
  pendingQueue: QueuedTransaction[];
  pendingCount: number;
  failedCount: number;
  syncVersion: number;
  isSyncing: boolean;
  isOnline: boolean | null;
  lastSyncAt: Date | null;
  enqueueTransaction: (
    tx: Omit<QueuedTransaction, 'id' | 'createdAt' | 'syncStatus' | 'retryCount'>
  ) => Promise<QueuedTransaction>;
  syncQueue: () => Promise<{ synced: number; failed: number }>;
  syncNow: () => Promise<{ synced: number; failed: number }>;
  removeQueuedTransaction: (id: string) => Promise<void>;
  clearQueue: () => Promise<void>;
  checkConnectivity: () => Promise<boolean>;
}

const STORAGE_KEY = 'vaultz_offline_pending_transactions_v1';

const OfflineSyncContext = createContext<OfflineSyncContextValue | null>(null);

export function useOfflineSync() {
  const ctx = useContext(OfflineSyncContext);
  if (!ctx) {
    throw new Error('useOfflineSync must be used within an OfflineSyncProvider');
  }
  return ctx;
}

export const OfflineSyncProvider: React.FC<{
  children: React.ReactNode;
  onSyncSuccess?: () => Promise<void> | void;
}> = ({ children, onSyncSuccess }) => {
  const { token } = useAuth();
  const [queue, setQueue] = useState<QueuedTransaction[]>([]);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [isOnline, setIsOnline] = useState<boolean | null>(null);
  const [lastSyncAt, setLastSyncAt] = useState<Date | null>(null);
  const [syncVersion, setSyncVersion] = useState<number>(0);

  const isSyncingRef = useRef(false);
  const queueRef = useRef<QueuedTransaction[]>([]);

  const updateQueueState = useCallback((nextQueue: QueuedTransaction[]) => {
    queueRef.current = nextQueue;
    setQueue(nextQueue);
  }, []);

  // Clear in-memory queue when user logs out
  useEffect(() => {
    if (!token) {
      updateQueueState([]);
    }
  }, [token, updateQueueState]);

  // Load pending queue from storage on startup
  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const stored = await localStorage.getItem(STORAGE_KEY);
        if (stored && isMounted) {
          const parsed = JSON.parse(stored) as QueuedTransaction[];
          // Reset any items that were stuck in 'syncing' state
          const normalized = (parsed || []).map((item) => ({
            ...item,
            syncStatus: item.syncStatus === 'syncing' ? ('pending' as const) : item.syncStatus,
          }));
          updateQueueState(normalized);
        }
      } catch {
        // Ignore parsing errors
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [updateQueueState]);

  // Save queue to storage whenever it changes
  const persistQueue = async (newQueue: QueuedTransaction[]) => {
    try {
      await localStorage.setItem(STORAGE_KEY, JSON.stringify(newQueue));
    } catch {
      // Storage save error
    }
  };

  // Connectivity check helper
  const checkConnectivity = useCallback(async (): Promise<boolean> => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);
      const res = await fetch(`${getApiBaseUrl()}/health`, {
        method: 'GET',
        signal: controller.signal,
      }).catch(() => null);
      clearTimeout(timeoutId);

      const online = res !== null && res.ok;
      setIsOnline(online);
      return online;
    } catch {
      setIsOnline(false);
      return false;
    }
  }, []);

  // Sync the pending queue silently in the background
  const syncQueue = useCallback(async (): Promise<{ synced: number; failed: number }> => {
    if (isSyncingRef.current) {
      return { synced: 0, failed: 0 };
    }

    const currentQueue = queueRef.current;
    if (currentQueue.length === 0) {
      return { synced: 0, failed: 0 };
    }

    isSyncingRef.current = true;
    setIsSyncing(true);

    let syncedCount = 0;
    let failedCount = 0;
    const remainingQueue: QueuedTransaction[] = [...currentQueue];

    for (let i = 0; i < currentQueue.length; i++) {
      const item = currentQueue[i];

      try {
        const payload: CreateTransactionRequest = {
          accountId: item.accountId,
          type: item.type,
          amount: item.amount,
          currency: item.currency,
          category: item.category,
          categoryId: item.categoryId || null,
          description: item.description,
          transactionDate: item.transactionDate,
          occurredOn: item.transactionDate.split('T')[0],
          destinationAccountId: item.destinationAccountId || null,
          destinationAmount: item.destinationAmount || null,
          budgetSliceId: item.budgetSliceId || null,
          accountAllocationId: item.accountAllocationId || null,
        };

        // Post to API
        await transactionsApi.create(payload);

        // Success: remove this item from the remaining queue
        const itemIdx = remainingQueue.findIndex((q) => q.id === item.id);
        if (itemIdx !== -1) {
          remainingQueue.splice(itemIdx, 1);
        }
        syncedCount++;
        setIsOnline(true);
      } catch (err: unknown) {
        const isNetworkFailure =
          (err instanceof ApiError && err.status === 0) ||
          (err instanceof Error &&
            (err.message.includes('Cannot connect') ||
              err.message.includes('Network request failed') ||
              err.message.includes('NetworkError')));

        if (isNetworkFailure) {
          // Still offline. Abort syncing further items, leave remainder in queue
          setIsOnline(false);
          break;
        } else {
          // Server rejected transaction with business/validation error
          const itemIdx = remainingQueue.findIndex((q) => q.id === item.id);
          if (itemIdx !== -1) {
            remainingQueue[itemIdx] = {
              ...remainingQueue[itemIdx],
              syncStatus: 'failed',
              errorMessage:
                err instanceof Error ? err.message : 'Validation failed on server',
              retryCount: (remainingQueue[itemIdx].retryCount || 0) + 1,
            };
          }
          failedCount++;
        }
      }
    }

    // Persist and update state
    updateQueueState(remainingQueue);
    await persistQueue(remainingQueue);
    setLastSyncAt(new Date());

    isSyncingRef.current = false;
    setIsSyncing(false);

    if (syncedCount > 0) {
      setSyncVersion((v) => v + 1);
      haptics.success();
      if (onSyncSuccess) {
        await onSyncSuccess();
      }
    }

    return { synced: syncedCount, failed: failedCount };
  }, [onSyncSuccess, updateQueueState]);

  // Manual sync helper used by Settings row: runs connectivity check, syncs queue,
  // refreshes workspace data, and maintains a brief visible spin cycle (~500ms) for clear UI feedback.
  const syncNow = useCallback(async (): Promise<{ synced: number; failed: number }> => {
    if (isSyncingRef.current) {
      return { synced: 0, failed: 0 };
    }

    const startedAt = Date.now();
    setIsSyncing(true);

    try {
      const result = await syncQueue();
      const online = await checkConnectivity();
      if (online) {
        setLastSyncAt(new Date());
        if (onSyncSuccess) {
          await onSyncSuccess();
        }
      }
      return result;
    } finally {
      const elapsed = Date.now() - startedAt;
      if (elapsed < 500) {
        await new Promise((resolve) => setTimeout(resolve, 500 - elapsed));
      }
      if (!isSyncingRef.current) {
        setIsSyncing(false);
      }
    }
  }, [syncQueue, checkConnectivity, onSyncSuccess]);

  // Enqueue a new transaction locally
  const enqueueTransaction = useCallback(
    async (
      tx: Omit<QueuedTransaction, 'id' | 'createdAt' | 'syncStatus' | 'retryCount'>
    ): Promise<QueuedTransaction> => {
      const newItem: QueuedTransaction = {
        ...tx,
        id: `offline_tx_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        createdAt: new Date().toISOString(),
        syncStatus: 'pending',
        retryCount: 0,
      };

      const updatedQueue = [...queueRef.current, newItem];
      updateQueueState(updatedQueue);
      await persistQueue(updatedQueue);

      // Immediately attempt background sync if connectivity is alive
      void syncQueue();

      return newItem;
    },
    [syncQueue, updateQueueState]
  );

  // Remove a specific queued transaction
  const removeQueuedTransaction = useCallback(
    async (id: string): Promise<void> => {
      const updated = queueRef.current.filter((q) => q.id !== id);
      updateQueueState(updated);
      await persistQueue(updated);
    },
    [updateQueueState]
  );

  // Clear entire queue
  const clearQueue = useCallback(async (): Promise<void> => {
    updateQueueState([]);
    await localStorage.removeItem(STORAGE_KEY);
  }, [updateQueueState]);

  // Attempt silent background sync on startup once authenticated
  useEffect(() => {
    if (token && queue.length > 0 && !isSyncingRef.current) {
      void syncQueue();
    }
  }, [token, queue.length, syncQueue]);

  // Listen to AppState (when app comes back from background to active, attempt silent sync)
  useEffect(() => {
    const handleAppStateChange = (nextState: AppStateStatus) => {
      if (nextState === 'active' && queueRef.current.length > 0) {
        void syncQueue();
      }
    };

    const sub = AppState.addEventListener('change', handleAppStateChange);
    return () => sub.remove();
  }, [syncQueue]);

  // Periodic background sync check every 15 seconds while there are pending items
  useEffect(() => {
    if (queue.length === 0) return;

    const interval = setInterval(() => {
      if (!isSyncingRef.current) {
        void syncQueue();
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [queue.length, syncQueue]);

  return (
    <OfflineSyncContext.Provider
      value={{
        pendingQueue: queue,
        pendingCount: queue.filter((q) => q.syncStatus !== 'failed').length,
        failedCount: queue.filter((q) => q.syncStatus === 'failed').length,
        syncVersion,
        isSyncing,
        isOnline,
        lastSyncAt,
        enqueueTransaction,
        syncQueue,
        syncNow,
        removeQueuedTransaction,
        clearQueue,
        checkConnectivity,
      }}
    >
      {children}
    </OfflineSyncContext.Provider>
  );
};
