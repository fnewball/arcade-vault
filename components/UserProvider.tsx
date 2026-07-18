"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import {
  clearStoredUser,
  getServerStoredUser,
  getStoredUser,
  setStoredUser,
  subscribeToUser,
  type StoredUser,
} from "@/lib/storage";

interface UserContextValue {
  user: StoredUser | null;
  login: (user: StoredUser | null) => void;
  logout: () => void;
}

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  const user = useSyncExternalStore(subscribeToUser, getStoredUser, getServerStoredUser);

  const login = (nextUser: StoredUser | null) => {
    if (nextUser) {
      setStoredUser(nextUser);
    } else {
      clearStoredUser();
    }
  };

  const logout = () => {
    clearStoredUser();
  };

  return <UserContext.Provider value={{ user, login, logout }}>{children}</UserContext.Provider>;
}

export function useUser(): UserContextValue {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser debe usarse dentro de un UserProvider");
  return ctx;
}
