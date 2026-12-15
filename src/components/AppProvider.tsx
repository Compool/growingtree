"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { DaycareClass, PublicUser, SiteSettings } from "@/lib/types";

interface AppContextValue {
  user: PublicUser | null;
  classes: DaycareClass[];
  settings: SiteSettings | null;
  loading: boolean;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextValue>({
  user: null,
  classes: [],
  settings: null,
  loading: true,
  refresh: async () => {},
  logout: async () => {},
});

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [classes, setClasses] = useState<DaycareClass[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/auth", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          user: PublicUser | null;
          classes: DaycareClass[];
          settings: SiteSettings;
        };
        setUser(data.user);
        setClasses(data.classes || []);
        setSettings(data.settings || null);
      }
    } catch (err) {
      console.error("Failed to fetch app state:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const logout = useCallback(async () => {
    await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setUser(null);
    await refresh();
  }, [refresh]);

  return (
    <AppContext.Provider value={{ user, classes, settings, loading, refresh, logout }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
