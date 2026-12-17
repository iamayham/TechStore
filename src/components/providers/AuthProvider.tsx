"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { User } from "@/types";
import { api } from "@/lib/api";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<OtpStartResponse>;
  register: (name: string, email: string, password: string) => Promise<OtpStartResponse>;
  verifyOtp: (email: string, code: string, purpose: "LOGIN" | "REGISTER") => Promise<User>;
  startDemo: (role: "shopper" | "admin") => Promise<User>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

interface OtpStartResponse {
  requiresOtp: true;
  email: string;
  expiresIn: number;
  resendCooldown: number;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await api<{ user: User }>("/api/auth/me");
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = async (email: string, password: string) => {
    return api<OtpStartResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  };

  const register = async (name: string, email: string, password: string) => {
    return api<OtpStartResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    });
  };

  const verifyOtp = async (email: string, code: string, purpose: "LOGIN" | "REGISTER") => {
    const data = await api<{ user: User }>("/api/auth/otp/verify", {
      method: "POST",
      body: JSON.stringify({ email, code, purpose }),
    });
    setUser(data.user);
    return data.user;
  };

  const startDemo = async (role: "shopper" | "admin") => {
    const data = await api<{ user: User }>("/api/auth/demo", {
      method: "POST",
      body: JSON.stringify({ role }),
    });
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    await api("/api/auth/logout", { method: "POST" });
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, verifyOtp, startDemo, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
