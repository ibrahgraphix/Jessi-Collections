// src/contexts/AuthContext.tsx
import React, { createContext, useContext, useEffect, useState } from "react";
import {
  getAuthToken,
  getSeller,
  setAuthToken,
  setSeller,
  clearAuthToken,
  clearSeller,
} from "../services/api";

type Seller = any;

type AuthContextValue = {
  token: string | null;
  user: Seller | null;
  loading: boolean;
  login: (token: string, seller: Seller) => void;
  logout: (redirect?: boolean) => void;
  setUser: (u: Seller | null) => void;
  setToken: (t: string | null) => void;
  isAuthenticated: boolean;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [token, setTokenState] = useState<string | null>(null);
  const [user, setUserState] = useState<Seller | null>(null);
  const [loading, setLoading] = useState(true);

  // Initialize from localStorage on mount
  useEffect(() => {
    const t = getAuthToken();
    const s = getSeller();
    setTokenState(t);
    setUserState(s);
    setLoading(false);
  }, []);

  // Sync across tabs (listens for storage events)
  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key === null) return;
      if (e.key === "mtaamarket_token") {
        const newToken = e.newValue;
        setTokenState(newToken);
      }
      if (e.key === "mtaamarket_seller") {
        try {
          const parsed = e.newValue ? JSON.parse(e.newValue) : null;
          setUserState(parsed);
        } catch {
          setUserState(null);
        }
      }
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  const login = (tok: string, seller: Seller) => {
    // persist using existing helpers
    setAuthToken(tok);
    setSeller(seller);
    setTokenState(tok);
    setUserState(seller);
  };

  const logout = (redirect = true) => {
    clearAuthToken();
    clearSeller();
    setTokenState(null);
    setUserState(null);
    if (redirect) {
      window.location.href = "/login";
    }
  };

  const setUser = (u: Seller | null) => {
    if (u) setSeller(u);
    else clearSeller();
    setUserState(u);
  };

  const setToken = (t: string | null) => {
    if (t) setAuthToken(t);
    else clearAuthToken();
    setTokenState(t);
  };

  const value: AuthContextValue = {
    token,
    user,
    loading,
    login,
    logout,
    setUser,
    setToken,
    isAuthenticated: !!token && !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
