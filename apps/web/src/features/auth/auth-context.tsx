"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { authService } from "@/services/auth-service";
import type { AuthUser } from "@/types/auth";

type AuthContextValue = { user?: AuthUser; loading: boolean; setUser: (user?: AuthUser) => void; signOut: () => Promise<void> };
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [user, setUser] = useState<AuthUser>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const publicAuthRoutes = new Set(["/login", "/register", "/forgot-password", "/partner/login"]);
    const isPublicAuthRoute = typeof window !== "undefined" && publicAuthRoutes.has(window.location.pathname);

    if (isPublicAuthRoute) {
      setLoading(false);
      return;
    }

    authService.restoreSession().then(setUser).finally(() => setLoading(false));
  }, []);

  const signOut = async () => { await authService.logout(); setUser(undefined); };
  return <AuthContext.Provider value={{ user, loading, setUser, signOut }}>{children}</AuthContext.Provider>;
}

export function useAuth() { const value = useContext(AuthContext); if (!value) throw new Error("useAuth must be used within AuthProvider"); return value; }