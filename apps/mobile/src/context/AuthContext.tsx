import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { AppState, AppStateStatus } from "react-native";
import { authApi } from "@/api/auth";
import { ApiError, setOnUnauthorizedCallback } from "@/api/client";
import { biometrics } from "@/security/biometrics";
import { secureStore } from "@/security/secureStore";
import { localStorage } from "@/storage/localStorage";
import { AuthResponse, UserResponse } from "@/types/api";

export const AUTO_LOCK_OPTIONS = [
  { label: "1m", ms: 60_000 },
  { label: "5m", ms: 300_000 },
  { label: "15m", ms: 900_000 },
  { label: "30m", ms: 1_800_000 },
] as const;

export interface LoginOutcome {
  requiresTwoFactor: boolean;
  twoFactorType?: string | null;
  twoFactorToken?: string | null;
}

interface AuthContextValue {
  user: UserResponse | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isBiometricLocked: boolean;
  isBiometricSupported: boolean;
  isBiometricEnabled: boolean;
  isHideBalance: boolean;
  autoLockTimeoutMs: number;
  setAutoLockTimeoutMs: (ms: number) => Promise<void>;
  recordUserActivity: () => void;
  login: (email: string, pass: string) => Promise<LoginOutcome>;
  verifyTwoFactor: (
    email: string,
    code: string,
    twoFactorToken: string,
    isRecoveryCode?: boolean
  ) => Promise<void>;
  register: (
    emailOrName: string,
    passOrEmail: string,
    nameOrPass?: string,
    curr?: string
  ) => Promise<void>;
  logout: () => Promise<void>;
  unlockWithBiometrics: () => Promise<boolean>;
  unlockWithPassword: (password: string) => Promise<void>;
  toggleBiometrics: (enabled: boolean) => Promise<void>;
  setBiometricEnabled: (enabled: boolean) => Promise<boolean>;
  toggleHideBalance: () => Promise<void>;
  applyAuthResult: (res: AuthResponse) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBiometricLocked, setIsBiometricLocked] = useState(false);
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);
  const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);
  const [isHideBalance, setIsHideBalance] = useState(false);
  const [autoLockTimeoutMs, setAutoLockTimeoutMsState] = useState(300_000);

  const userRef = useRef<UserResponse | null>(null);
  const lastActiveAtRef = useRef<number>(Date.now());
  const backgroundedAtRef = useRef<number | null>(null);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const markActiveNow = useCallback(() => {
    const now = Date.now();
    lastActiveAtRef.current = now;
    backgroundedAtRef.current = null;
    void secureStore.setLastActiveAt(now);
  }, []);

  const recordUserActivity = useCallback(() => {
    const now = Date.now();
    // Throttle AsyncStorage writes while updating ref immediately at 60fps
    const shouldPersist = now - lastActiveAtRef.current >= 15_000;
    lastActiveAtRef.current = now;
    if (shouldPersist) {
      void secureStore.setLastActiveAt(now);
    }
  }, []);

  const applyAuthResult = useCallback(
    async (res: AuthResponse) => {
      if (res.token) {
        await secureStore.saveToken(res.token);
        setToken(res.token);
      }
      const prev = userRef.current;
      const mergedUser: UserResponse = {
        ...res.user,
        twoFactorEnabled: res.user.twoFactorEnabled ?? prev?.twoFactorEnabled,
        twoFactorType: res.user.twoFactorType ?? prev?.twoFactorType,
      };
      userRef.current = mergedUser;
      setUser(mergedUser);
      await secureStore.saveUserProfile(JSON.stringify(mergedUser));
      markActiveNow();
      setIsBiometricLocked(false);
    },
    [markActiveNow]
  );

  // Load session on startup
  const bootstrapAsync = useCallback(async () => {
    try {
      const [storedToken, bioSupported, bioEnabled, hideBal, timeoutMs, storedLastActive] =
        await Promise.all([
          secureStore.getToken(),
          biometrics.isAvailable(),
          secureStore.isBiometricEnabled(),
          secureStore.isHideBalanceEnabled(),
          secureStore.getAutoLockTimeoutMs(),
          secureStore.getLastActiveAt(),
        ]);

      setIsBiometricSupported(bioSupported);
      setIsBiometricEnabled(bioEnabled);
      setIsHideBalance(hideBal);
      setAutoLockTimeoutMsState(timeoutMs);

      if (storedToken) {
        setToken(storedToken);
        const profileJson = await secureStore.getUserProfile();
        if (profileJson) {
          try {
            setUser(JSON.parse(profileJson));
          } catch {
            // Ignore
          }
        }

        // Only require unlock on cold startup when elapsed time exceeds configured timeout
        if (bioSupported && bioEnabled) {
          const isExpired =
            !storedLastActive || Date.now() - storedLastActive >= timeoutMs;
          if (isExpired) {
            setIsBiometricLocked(true);
          } else {
            markActiveNow();
          }
        }

        // Verify token and refresh profile against server
        try {
          const freshUser = await authApi.getCurrentUser();
          if (!freshUser) {
            // Expired/invalid session (204 from /api/v1/auth/me)
            await secureStore.removeToken();
            setToken(null);
            setUser(null);
            setIsBiometricLocked(false);
          } else {
            setUser(freshUser);
            await secureStore.saveUserProfile(JSON.stringify(freshUser));
          }
        } catch (err) {
          // Only keep offline cached session on genuine network errors
          const isOfflineNetwork = err instanceof ApiError && err.status === 0;
          if (!isOfflineNetwork) {
            await secureStore.removeToken();
            setToken(null);
            setUser(null);
            setIsBiometricLocked(false);
          }
        }
      }
    } catch {
      // Ignore bootstrap errors
    } finally {
      setIsLoading(false);
    }
  }, [markActiveNow]);

  useEffect(() => {
    void bootstrapAsync();
  }, [bootstrapAsync]);

  // Handle automatic logout on 401
  useEffect(() => {
    setOnUnauthorizedCallback(() => {
      void Promise.all([
        secureStore.clearAll(),
        localStorage.clearUserData(),
      ]);
      setToken(null);
      setUser(null);
      setIsBiometricLocked(false);
    });
  }, []);

  // Lock only after user has been away or inactive longer than autoLockTimeoutMs
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState: AppStateStatus) => {
      if (nextState === "background") {
        const now = Date.now();
        backgroundedAtRef.current = now;
        lastActiveAtRef.current = now;
        void secureStore.setLastActiveAt(now);
      } else if (
        nextState === "active" &&
        isBiometricEnabled &&
        isBiometricSupported &&
        token &&
        !isBiometricLocked
      ) {
        const awayMs = backgroundedAtRef.current
          ? Date.now() - backgroundedAtRef.current
          : 0;
        if (awayMs >= autoLockTimeoutMs) {
          setIsBiometricLocked(true);
        } else {
          markActiveNow();
        }
      }
    });
    return () => subscription.remove();
  }, [isBiometricEnabled, isBiometricSupported, token, isBiometricLocked, autoLockTimeoutMs, markActiveNow]);

  // Lightweight foreground inactivity check
  useEffect(() => {
    if (!isBiometricEnabled || !isBiometricSupported || !token || isBiometricLocked) {
      return;
    }

    const interval = setInterval(() => {
      if (Date.now() - lastActiveAtRef.current >= autoLockTimeoutMs) {
        setIsBiometricLocked(true);
      }
    }, 15_000);

    return () => clearInterval(interval);
  }, [isBiometricEnabled, isBiometricSupported, token, isBiometricLocked, autoLockTimeoutMs]);

  const setAutoLockTimeoutMs = async (ms: number): Promise<void> => {
    setAutoLockTimeoutMsState(ms);
    await secureStore.setAutoLockTimeoutMs(ms);
    markActiveNow();
  };

  const unlockWithBiometrics = async (): Promise<boolean> => {
    const success = await biometrics.authenticate("Unlock Vaultz");
    if (success) {
      markActiveNow();
      setIsBiometricLocked(false);
      return true;
    }
    return false;
  };

  const unlockWithPassword = async (password: string): Promise<void> => {
    const email = userRef.current?.email;
    if (!email) {
      throw new Error("Session user email unavailable. Please sign in again.");
    }
    const res = await authApi.login(email, password);
    if (res.token && !res.requiresTwoFactor) {
      await applyAuthResult(res);
    } else {
      // Password verified for existing authenticated session (2FA already verified on sign-in)
      markActiveNow();
      setIsBiometricLocked(false);
    }
  };

  const login = async (email: string, pass: string): Promise<LoginOutcome> => {
    const res = await authApi.login(email, pass);
    if (res.requiresTwoFactor && res.twoFactorToken) {
      return {
        requiresTwoFactor: true,
        twoFactorType: res.twoFactorType,
        twoFactorToken: res.twoFactorToken,
      };
    }

    await applyAuthResult(res);
    return { requiresTwoFactor: false };
  };

  const verifyTwoFactor = async (
    email: string,
    code: string,
    twoFactorToken: string,
    isRecoveryCode = false
  ): Promise<void> => {
    const res = await authApi.verifyTwoFactor(email, code, twoFactorToken, isRecoveryCode);
    await applyAuthResult(res);
  };

  const register = async (
    emailOrName: string,
    passOrEmail: string,
    nameOrPass?: string,
    curr = "USD"
  ): Promise<void> => {
    let email = emailOrName;
    let pass = passOrEmail;
    let name = nameOrPass || emailOrName.split("@")[0];

    if (emailOrName.includes("@")) {
      email = emailOrName;
      pass = passOrEmail;
      name = nameOrPass || email.split("@")[0];
    } else {
      name = emailOrName;
      email = passOrEmail;
      pass = nameOrPass || "";
    }

    const res = await authApi.register(name, email, pass, curr);
    await applyAuthResult(res);
  };

  const setBiometricEnabled = async (enabled: boolean): Promise<boolean> => {
    if (enabled) {
      const available = await biometrics.isAvailable();
      setIsBiometricSupported(available);
      if (!available) return false;
      const authenticated = await biometrics.authenticate(
        "Confirm device lock or biometrics to enable"
      );
      if (authenticated) {
        await secureStore.setBiometricEnabled(true);
        setIsBiometricEnabled(true);
        markActiveNow();
        return true;
      }
      return false;
    } else {
      await secureStore.setBiometricEnabled(false);
      setIsBiometricEnabled(false);
      setIsBiometricLocked(false);
      return true;
    }
  };

  const logout = async (): Promise<void> => {
    await authApi.logout();
    await Promise.all([
      secureStore.clearAll(),
      localStorage.clearUserData(),
    ]);
    setToken(null);
    setUser(null);
    setIsBiometricLocked(false);
  };

  const toggleBiometrics = async (enabled: boolean): Promise<void> => {
    await setBiometricEnabled(enabled);
  };

  const toggleHideBalance = async (): Promise<void> => {
    const next = !isHideBalance;
    setIsHideBalance(next);
    await secureStore.setHideBalanceEnabled(next);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        isLoading,
        isBiometricLocked,
        isBiometricSupported,
        isBiometricEnabled,
        isHideBalance,
        autoLockTimeoutMs,
        setAutoLockTimeoutMs,
        recordUserActivity,
        login,
        verifyTwoFactor,
        register,
        logout,
        unlockWithBiometrics,
        unlockWithPassword,
        toggleBiometrics,
        setBiometricEnabled,
        toggleHideBalance,
        applyAuthResult,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
