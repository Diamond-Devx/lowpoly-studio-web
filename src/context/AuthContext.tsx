"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { DiscordUser } from "@/lib/auth/discord";
import { useLanguage } from "@/context/LanguageContext";
import type { TranslationDictionary } from "@/lib/i18n/translations";

type AuthErrorCode = keyof TranslationDictionary["authErrors"];

interface AuthContextType {
  user: DiscordUser | null;
  isLoading: boolean;
  isConfigured: boolean;
  authNotice: string | null;
  clearAuthNotice: () => void;
  loginWithDiscord: (nextPath?: string) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function isAuthErrorCode(val: string): val is AuthErrorCode {
  return (
    val === "not_configured" ||
    val === "cancelled" ||
    val === "invalid_state" ||
    val === "token_exchange_failed" ||
    val === "user_fetch_failed" ||
    val === "oauth_failed"
  );
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();
  const [user, setUser] = useState<DiscordUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isConfigured, setIsConfigured] = useState(false);
  const [authErrorCode, setAuthErrorCode] = useState<AuthErrorCode | null>(null);

  useEffect(() => {
    let active = true;

    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { user?: DiscordUser | null; configured?: boolean } | null) => {
        if (!active || !data) return;
        setUser(data.user ?? null);
        setIsConfigured(Boolean(data.configured));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsLoading(false);
      });

    // Surface friendly OAuth callback errors then clean the URL query param
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const err = params.get("auth_error");
      if (err) {
        setAuthErrorCode(isAuthErrorCode(err) ? err : "oauth_failed");
        params.delete("auth_error");
        const cleanQuery = params.toString();
        const cleanUrl = `${window.location.pathname}${cleanQuery ? `?${cleanQuery}` : ""}${window.location.hash}`;
        window.history.replaceState(window.history.state, "", cleanUrl);
      }
    }

    return () => {
      active = false;
    };
  }, []);

  const clearAuthNotice = useCallback(() => setAuthErrorCode(null), []);

  const loginWithDiscord = useCallback(
    (nextPath?: string) => {
      if (typeof window === "undefined") return;
      if (!isConfigured) {
        setAuthErrorCode("not_configured");
        return;
      }
      const target = nextPath ?? `${window.location.pathname}${window.location.search}`;
      window.location.assign(`/api/auth/discord?next=${encodeURIComponent(target)}`);
    },
    [isConfigured]
  );

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
    }
  }, []);

  const authNotice = authErrorCode ? t.authErrors[authErrorCode] : null;

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isConfigured,
        authNotice,
        clearAuthNotice,
        loginWithDiscord,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
