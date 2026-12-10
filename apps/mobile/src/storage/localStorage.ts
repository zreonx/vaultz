import AsyncStorage from "@react-native-async-storage/async-storage";
import { secureStore } from "@/security/secureStore";

const QUICK_LOG_PREFIX = "vaultz_quick_log_presets_";
const USER_CACHE_KEYS = [
  "vaultz_cached_accounts",
  "vaultz_active_account_id",
  "vaultz_offline_pending_transactions_v1",
];

/**
 * Persistent non-secret storage backed by AsyncStorage (unbounded capacity).
 * Used for account caches, offline transaction queues, quick-log presets,
 * theme, and onboarding flags so Android SecureStore's 2048-byte limit is never hit.
 */
export const localStorage = {
  async getItem(key: string): Promise<string | null> {
    try {
      const value = await AsyncStorage.getItem(key);
      if (value !== null) {
        return value;
      }

      // One-time transparent migration from legacy SecureStore entries
      const legacy = await secureStore.getItemAsync(key);
      if (legacy !== null) {
        await AsyncStorage.setItem(key, legacy);
        await secureStore.deleteItemAsync(key);
        return legacy;
      }

      return null;
    } catch {
      return null;
    }
  },

  async setItem(key: string, value: string): Promise<void> {
    try {
      await AsyncStorage.setItem(key, value);
    } catch {
      // Ignore transient storage errors
    }
  },

  async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
      await secureStore.deleteItemAsync(key);
    } catch {
      // Ignore
    }
  },

  async clearUserData(accountIds: string[] = []): Promise<void> {
    try {
      const allKeys = await AsyncStorage.getAllKeys();
      const quickLogKeys = allKeys.filter((k) => k.startsWith(QUICK_LOG_PREFIX));
      const keysToRemove = Array.from(
        new Set([
          ...USER_CACHE_KEYS,
          ...quickLogKeys,
          ...accountIds.map((id) => `${QUICK_LOG_PREFIX}${id}`),
        ])
      );

      if (keysToRemove.length > 0) {
        await AsyncStorage.multiRemove(keysToRemove);
      }

      // Ensure legacy SecureStore keys are also purged so stale data cannot resurrect
      await Promise.all(
        keysToRemove.map((k) => secureStore.deleteItemAsync(k))
      );
    } catch {
      // Ignore cleanup errors
    }
  },
};
