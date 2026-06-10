"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
  type ReactNode,
} from "react";
import { getMeAction, getSessionAction } from "@/actions/auth.action";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
};

type AuthContextValue = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  accessToken: string | null;
  setAuth: (user: AuthUser, accessToken: string) => void;
  clearAuth: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([getMeAction(), getSessionAction()])
      .then(([meRes, sessionRes]) => {
        if (meRes && meRes.success && meRes.data) {
          setUser(meRes.data as AuthUser);
          setAccessToken(sessionRes.accessToken);
        } else {
          setUser(null);
          setAccessToken(null);
        }
      })
      .catch((err) => {
        console.error("Lỗi khi fetch user tại Context:", err);
        setUser(null);
        setAccessToken(null);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      accessToken,
      setAuth: (u, token) => {
        setUser(u);
        setAccessToken(token);
      },
      clearAuth: () => {
        setUser(null);
        setAccessToken(null);
      },
    }),
    [user, isLoading, accessToken],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
