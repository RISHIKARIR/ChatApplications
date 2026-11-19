"use client";

import { Apifetch } from "@/lib/apifetch";
import { createContext, useEffect, useState, useCallback } from "react";

export const userAuthContext = createContext();

export function Authprovider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    try {
      const response = await Apifetch("auth/me", {
        method: "GET",
      });

      if (!response.ok) {
        setUser(null);
        return;
      }

      const data = await response.json();
      setUser(data.User || data.user || null);
    } catch (err) {
      console.error("Auth check failed:", err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <userAuthContext.Provider value={{ user, setUser, loading, checkAuth }}>
      {children}
    </userAuthContext.Provider>
  );
}
