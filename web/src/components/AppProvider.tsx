"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Lang } from "@/i18n/messages";
import { flushAnalyticsQueue } from "@/lib/offline";

interface AuthUser {
  email: string;
  role?: string;
}

interface AppContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  isOnline: boolean;
  authUser: AuthUser | null;
  setAuthUser: (u: AuthUser | null) => void;
  aiEnabled: boolean;
  setAiEnabled: (v: boolean) => void;
  aiCostToday: number;
  addAiCost: (delta: number) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const LANG_STORAGE_KEY = "miras_lang";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("uz");
  const [isOnline, setIsOnline] = useState(true);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [aiEnabled, setAiEnabled] = useState(true);
  const [aiCostToday, setAiCostToday] = useState(0.18);

  useEffect(() => {
    const saved = localStorage.getItem(LANG_STORAGE_KEY) as Lang | null;
    if (saved && ["uz", "kaa", "ru", "en"].includes(saved)) {
      setLangState(saved);
    }
    setIsOnline(typeof navigator !== "undefined" ? navigator.onLine : true);
    const onOnline = () => {
      setIsOnline(true);
      void flushAnalyticsQueue();
    };
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  function setLang(l: Lang) {
    setLangState(l);
    if (typeof window !== "undefined") {
      localStorage.setItem(LANG_STORAGE_KEY, l);
    }
  }

  function addAiCost(delta: number) {
    setAiCostToday((c) => Number((c + delta).toFixed(3)));
  }

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        isOnline,
        authUser,
        setAuthUser,
        aiEnabled,
        setAiEnabled,
        aiCostToday,
        addAiCost,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
