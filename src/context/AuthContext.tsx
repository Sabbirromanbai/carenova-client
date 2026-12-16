"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";

interface AuthCtx {
  user: User | null;
  loading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  setUser: (u: User) => void;
}

const Ctx = createContext<AuthCtx>({ user: null, loading: true, login: () => {}, logout: () => {}, setUser: () => {} });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const persist = useCallback((token: string, u: User) => {
    localStorage.setItem("carenova_token", token);
    localStorage.setItem("carenova_user", JSON.stringify(u));
    setUserState(u);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("carenova_token");
    localStorage.removeItem("carenova_user");
    setUserState(null);
  }, []);

  const setUser = useCallback((u: User) => {
    localStorage.setItem("carenova_user", JSON.stringify(u));
    setUserState(u);
  }, []);

  useEffect(() => {
    // Rehydrate instantly so private routes survive a refresh, then validate.
    try {
      const raw = localStorage.getItem("carenova_user");
      const token = localStorage.getItem("carenova_token");
      if (raw && token) setUserState(JSON.parse(raw) as User);
      if (!token) { setLoading(false); return; }
      api<{ user: User }>("/api/auth/me")
        .then((d) => { if (d.user) setUser(d.user); })
        .catch((e: Error & { status?: number }) => {
          if (e.status === 401 || e.status === 403) logout();
          // Network error: keep the cached session, server may be waking up.
        })
        .finally(() => setLoading(false));
    } catch {
      setLoading(false);
    }
  }, [logout, setUser]);

  return <Ctx.Provider value={{ user, loading, login: persist, logout, setUser }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
