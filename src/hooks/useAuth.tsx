"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  UserProfile,
  getAccounts,
  saveAccounts,
  getStoredUser,
  storeUser,
  validateNewUser,
} from "@/lib/auth";

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  login: (username: string, password: string) => string | null;
  signup: (data: UserProfile) => string | null;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Hydrate from localStorage on first mount
  useEffect(() => {
    setUser(getStoredUser());
    setIsLoading(false);
  }, []);

  const login = useCallback((username: string, password: string): string | null => {
    const found = getAccounts().find(
      (a) =>
        a.username.toLowerCase() === username.trim().toLowerCase() &&
        a.password === password
    );
    if (!found) return "Username or password is incorrect.";
    storeUser(found);
    setUser(found);
    return null;
  }, []);

  const signup = useCallback((data: UserProfile): string | null => {
    const error = validateNewUser(data);
    if (error) return error;

    const accounts = getAccounts();
    const exists = accounts.some(
      (a) => a.username.toLowerCase() === data.username.trim().toLowerCase()
    );
    if (exists) return "That username already exists. Please choose another.";

    const newUser: UserProfile = { ...data, username: data.username.trim(), name: data.name.trim() };
    saveAccounts([...accounts, newUser]);
    storeUser(newUser);
    setUser(newUser);
    return null;
  }, []);

  const logout = useCallback(() => {
    storeUser(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
