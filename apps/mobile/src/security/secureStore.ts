import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "vaultz_auth_token";
const USER_KEY = "vaultz_user_profile";
const BIOMETRIC_ENABLED_KEY = "vaultz_biometric_enabled";
const HIDE_BALANCE_KEY = "vaultz_hide_balance";
const AUTO_LOCK_TIMEOUT_KEY = "vaultz_auto_lock_timeout_ms";
const LAST_ACTIVE_AT_KEY = "vaultz_last_active_at";
const DEFAULT_AUTO_LOCK_TIMEOUT_MS = 5 * 60 * 1000;

export const secureStore = {
  async saveToken(token: string): Promise<void> {
    await SecureStore.setItemAsync(TOKEN_KEY, token, {
      keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
    });
  },

  async getToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(TOKEN_KEY);
    } catch {
      return null;
    }
  },

  async removeToken(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    } catch {
      // Ignore
    }
  },

  async saveUserProfile(userJson: string): Promise<void> {
    await SecureStore.setItemAsync(USER_KEY, userJson);
  },

  async getUserProfile(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(USER_KEY);
    } catch {
      return null;
    }
  },

  async isBiometricEnabled(): Promise<boolean> {
    try {
      const val = await SecureStore.getItemAsync(BIOMETRIC_ENABLED_KEY);
      return val === "true";
    } catch {
      return false;
    }
  },

  async setBiometricEnabled(enabled: boolean): Promise<void> {
    await SecureStore.setItemAsync(BIOMETRIC_ENABLED_KEY, String(enabled));
  },

  async isHideBalanceEnabled(): Promise<boolean> {
    try {
      const val = await SecureStore.getItemAsync(HIDE_BALANCE_KEY);
      return val === "true";
    } catch {
      return false;
    }
  },

  async setHideBalanceEnabled(enabled: boolean): Promise<void> {
    await SecureStore.setItemAsync(HIDE_BALANCE_KEY, String(enabled));
  },

  async getAutoLockTimeoutMs(): Promise<number> {
    try {
      const val = await SecureStore.getItemAsync(AUTO_LOCK_TIMEOUT_KEY);
      if (!val) return DEFAULT_AUTO_LOCK_TIMEOUT_MS;
      const parsed = Number(val);
      return Number.isFinite(parsed) && parsed > 0
        ? parsed
        : DEFAULT_AUTO_LOCK_TIMEOUT_MS;
    } catch {
      return DEFAULT_AUTO_LOCK_TIMEOUT_MS;
    }
  },

  async setAutoLockTimeoutMs(ms: number): Promise<void> {
    await SecureStore.setItemAsync(AUTO_LOCK_TIMEOUT_KEY, String(ms));
  },

  async getLastActiveAt(): Promise<number | null> {
    try {
      const val = await SecureStore.getItemAsync(LAST_ACTIVE_AT_KEY);
      if (!val) return null;
      const parsed = Number(val);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
    } catch {
      return null;
    }
  },

  async setLastActiveAt(timestamp: number): Promise<void> {
    try {
      await SecureStore.setItemAsync(LAST_ACTIVE_AT_KEY, String(timestamp));
    } catch {
      // Ignore storage write errors
    }
  },

  async clearAll(): Promise<void> {
    await secureStore.removeToken();
    try {
      await SecureStore.deleteItemAsync(USER_KEY);
      await SecureStore.deleteItemAsync(BIOMETRIC_ENABLED_KEY);
      await SecureStore.deleteItemAsync(HIDE_BALANCE_KEY);
      await SecureStore.deleteItemAsync(AUTO_LOCK_TIMEOUT_KEY);
      await SecureStore.deleteItemAsync(LAST_ACTIVE_AT_KEY);
    } catch {
      // Ignore
    }
  },

  async getItemAsync(key: string): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  },

  async setItemAsync(key: string, value: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch {
      // Ignore
    }
  },

  async deleteItemAsync(key: string): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch {
      // Ignore
    }
  },
};
