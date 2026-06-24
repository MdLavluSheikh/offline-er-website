"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { loginUser, logoutUser, getStoredUser, getStoredRole } from "@/lib/auth";

interface User { id: string; username: string; full_name?: string; email?: string; role: string; [k: string]: any; }

interface AuthCtx {
  user: User | null; role: string | null; token: string | null; portalId: string | null;
  isAuthenticated: boolean; isLoading: boolean;
  needsPortalSetup: boolean;
  login: (u: string, p: string) => Promise<{ role: string; needsPortalSetup: boolean }>;
  setPortalId: (id: string) => void; logout: () => void;
}

const defaultCtx: AuthCtx = {
  user: null, role: null, token: null, portalId: null,
  isAuthenticated: false, isLoading: true, needsPortalSetup: false,
  login: async () => ({ role: "", needsPortalSetup: false }),
  setPortalId: () => {}, logout: () => {},
};

const AuthContext = createContext<AuthCtx>(defaultCtx);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [portalId, setPortalIdState] = useState<string | null>(null);
  const [needsPortalSetup, setNeedsPortalSetup] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const tok = localStorage.getItem("access_token");
    const r = getStoredRole();
    const u = getStoredUser();
    const pid = localStorage.getItem("portal_id");
    if (tok) { setToken(tok); setRole(r); setPortalIdState(pid); if (u) setUser(u); }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const userData = await loginUser(username, password);
    const userRole = userData.role || "student";
    setToken(localStorage.getItem("access_token"));
    setRole(userRole);
    setUser(userData);

    let needsSetup = false;
    let pId: string | null = null;

    if (userRole === "teacher") {
      const stored = localStorage.getItem("portal_id");
      if (stored) pId = stored; else needsSetup = true;
    } else if (userRole === "parent") {
      const phone = userData.phone || "";
      if (phone) { pId = phone; localStorage.setItem("portal_id", phone); }
      else needsSetup = true;
    } else if (userRole === "student") {
      const code = userData.student_code || "";
      if (code) { pId = code; localStorage.setItem("portal_id", code); }
      else needsSetup = true;
    }
    if (pId) setPortalIdState(pId);
    setNeedsPortalSetup(needsSetup);
    return { role: userRole, needsPortalSetup: needsSetup };
  }, []);

  const setPortalId = useCallback((id: string) => {
    localStorage.setItem("portal_id", id);
    setPortalIdState(id); setNeedsPortalSetup(false);
  }, []);

  const logout = useCallback(() => {
    logoutUser(); setToken(null); setRole(null); setUser(null); setPortalIdState(null);
    router.push("/login");
  }, [router]);

  return (
    <AuthContext.Provider value={{
      user, role, token, portalId, isAuthenticated: !!token, isLoading, needsPortalSetup,
      login, setPortalId, logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() { return useContext(AuthContext); }
