"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiFetch, AuthMeResponse } from "@/lib/api";

interface AuthContextValue {
  session: AuthMeResponse | null;
  loading: boolean;
  refreshMe: () => Promise<AuthMeResponse | null>;
  logout: () => Promise<void>;
  setSession: React.Dispatch<React.SetStateAction<AuthMeResponse | null>>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthMeResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshMe = useCallback(async () => {
    try {
      const me = await apiFetch<AuthMeResponse>("/auth/me");
      setSession(me);
      return me;
    } catch {
      setSession(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshMe();
  }, [refreshMe]);

  const logout = useCallback(async () => {
    try {
      await apiFetch("/auth/logout", { method: "POST" }, false);
    } catch {
      // clear local state even if network error
    }
    setSession(null);
  }, []);

  return (
    <AuthContext.Provider value={{ session, loading, refreshMe, logout, setSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
