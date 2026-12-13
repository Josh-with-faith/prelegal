"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "@/lib/api";

export type User = { id: number; email: string };

type AuthState = {
  user: User | null;
  loading: boolean;
  signin: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  signout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

const post = (path: string, email: string, password: string) =>
  api<User>(`/api/auth/${path}`, { method: "POST", body: JSON.stringify({ email, password }) });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<User>("/api/auth/me").then(setUser, () => setUser(null)).finally(() => setLoading(false));
  }, []);

  const signin = useCallback(async (e: string, p: string) => setUser(await post("signin", e, p)), []);
  const signup = useCallback(async (e: string, p: string) => setUser(await post("signup", e, p)), []);
  const signout = useCallback(async () => {
    await api("/api/auth/signout", { method: "POST" });
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, signin, signup, signout }), [user, loading, signin, signup, signout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
