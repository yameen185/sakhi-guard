/**
 * Auth utilities — localStorage-based account management.
 * All data stays on the user's device. Zero server calls.
 */

export interface UserProfile {
  name: string;
  username: string;
  password: string;
  age: number;
  weight: number;
  height: number;
}

const KEYS = {
  accounts: "sakhiguard.accounts",
  currentUser: "sakhiguard.currentUser",
};

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function getAccounts(): UserProfile[] {
  return safeRead<UserProfile[]>(KEYS.accounts, []);
}

export function saveAccounts(accounts: UserProfile[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEYS.accounts, JSON.stringify(accounts));
}

export function getStoredUser(): UserProfile | null {
  return safeRead<UserProfile | null>(KEYS.currentUser, null);
}

export function storeUser(user: UserProfile | null): void {
  if (typeof window === "undefined") return;
  if (user) {
    localStorage.setItem(KEYS.currentUser, JSON.stringify(user));
  } else {
    localStorage.removeItem(KEYS.currentUser);
  }
}

export function validateNewUser(u: UserProfile): string | null {
  if (!u.name.trim() || !u.username.trim() || !u.password) {
    return "Please fill in every field.";
  }
  if ([u.age, u.weight, u.height].some((v) => v <= 0)) {
    return "Age, weight, and height must be greater than zero.";
  }
  return null;
}
