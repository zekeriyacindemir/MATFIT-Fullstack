import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, TOKEN_KEY } from "../lib/api";
import type { User } from "../lib/types";

interface AuthState {
  user: User | null;
  /** İlk oturum kontrolü bitene kadar true */
  loading: boolean;
  isAuthed: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refresh: () => Promise<void>;
  setUser: (u: User | null) => void;
  /** Profil resmi değişince önbelleği kırmak için */
  avatarVersion: number;
  bumpAvatar: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(() => !!localStorage.getItem(TOKEN_KEY));
  const [avatarVersion, setAvatarVersion] = useState(() => Date.now());

  const refresh = useCallback(async () => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await api.get<User>("/profile/me");
      setUser(res.data);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const onLogout = () => setUser(null);
    window.addEventListener("matfit:logout", onLogout);
    return () => window.removeEventListener("matfit:logout", onLogout);
  }, [refresh]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await api.post<{ token: string }>("/auth/login", { email, password });
      localStorage.setItem(TOKEN_KEY, res.data.token);
      setLoading(true);
      await refresh();
    },
    [refresh]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      user,
      loading,
      isAuthed: !!user,
      login,
      logout,
      refresh,
      setUser,
      avatarVersion,
      bumpAvatar: () => setAvatarVersion(Date.now()),
    }),
    [user, loading, login, logout, refresh, avatarVersion]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth, AuthProvider içinde kullanılmalı");
  return ctx;
}
