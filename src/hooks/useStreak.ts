"use client";

import { useState, useEffect, useCallback } from "react";

/**
 * PRIVACY-FIRST Streak & Session Tracking
 *
 * Stores all progress data in localStorage (on the user's device).
 * When Convex is configured, it also syncs to the user's private
 * Convex database — but the data is always per-user and never public.
 *
 * No public leaderboards. Data is private.
 */

interface SessionRecord {
  date: string; // ISO date string (YYYY-MM-DD)
  poseId?: string;
  timestamp: number;
}

interface StreakData {
  currentStreak: number;
  bestStreak: number;
  totalSessions: number;
  sessions: SessionRecord[];
  lastSessionDate: string | null;
}

const STORAGE_KEY = "sakhiguard_streak";

function getToday(): string {
  return new Date().toISOString().split("T")[0];
}

function loadStreakData(): StreakData {
  if (typeof window === "undefined") {
    return { currentStreak: 0, bestStreak: 0, totalSessions: 0, sessions: [], lastSessionDate: null };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Corrupted data — reset
  }
  return { currentStreak: 0, bestStreak: 0, totalSessions: 0, sessions: [], lastSessionDate: null };
}

function saveStreakData(data: StreakData): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/**
 * Recalculate streak based on consecutive days with sessions.
 */
function recalculateStreak(data: StreakData): StreakData {
  const today = getToday();
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];

  if (data.lastSessionDate === today) {
    return data;
  }

  // If the last session was yesterday, streak continues
  if (data.lastSessionDate === yesterday) {
    return data; // Streak maintained but not incremented until today's session
  }

  // If more than a day gap, reset streak
  if (data.lastSessionDate && data.lastSessionDate < yesterday) {
    return { ...data, currentStreak: 0 };
  }

  return data;
}

export function useStreak() {
  const [streakData, setStreakData] = useState<StreakData>(loadStreakData);

  useEffect(() => {
    const data = recalculateStreak(loadStreakData());
    setStreakData(data);
    saveStreakData(data);
  }, []);

  const completeSession = useCallback((poseId?: string) => {
    setStreakData((prev) => {
      const today = getToday();
      const isNewDay = prev.lastSessionDate !== today;

      const newSession: SessionRecord = {
        date: today,
        poseId,
        timestamp: Date.now(),
      };

      const newStreak = isNewDay ? prev.currentStreak + 1 : prev.currentStreak;
      const newBest = Math.max(prev.bestStreak, newStreak);

      const updated: StreakData = {
        currentStreak: newStreak,
        bestStreak: newBest,
        totalSessions: prev.totalSessions + 1,
        sessions: [...prev.sessions.slice(-99), newSession], // Keep last 100 sessions
        lastSessionDate: today,
      };

      saveStreakData(updated);
      return updated;
    });
  }, []);

  const getWeekActivity = useCallback((): boolean[] => {
    const week: boolean[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(Date.now() - i * 86400000).toISOString().split("T")[0];
      week.push(streakData.sessions.some((s) => s.date === date));
    }
    return week;
  }, [streakData.sessions]);

  return {
    currentStreak: streakData.currentStreak,
    bestStreak: streakData.bestStreak,
    totalSessions: streakData.totalSessions,
    sessions: streakData.sessions,
    completeSession,
    getWeekActivity,
  };
}
