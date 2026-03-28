/**
 * Convex Streak Functions
 *
 * Server-side streak tracking. All data is per-user and private.
 * No public leaderboards or shared data.
 */

import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

/**
 * Get or create an anonymous user based on a client-generated ID.
 * This allows streak tracking without requiring account creation.
 */
export const getOrCreateUser = mutation({
  args: { anonymousId: v.string() },
  handler: async (ctx, { anonymousId }) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_anonymous_id", (q) => q.eq("anonymousId", anonymousId))
      .first();

    if (existing) return existing._id;

    return await ctx.db.insert("users", {
      anonymousId,
      createdAt: Date.now(),
    });
  },
});

export const getStreak = query({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    return await ctx.db
      .query("streaks")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();
  },
});

export const completeSession = mutation({
  args: {
    userId: v.id("users"),
    poseId: v.optional(v.string()),
  },
  handler: async (ctx, { userId, poseId }) => {
    const today = new Date().toISOString().split("T")[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];

    // Record the session
    await ctx.db.insert("sessions", {
      userId,
      poseId,
      completedAt: Date.now(),
      date: today,
    });

    // Update streak
    const existing = await ctx.db
      .query("streaks")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    if (!existing) {
      await ctx.db.insert("streaks", {
        userId,
        currentStreak: 1,
        bestStreak: 1,
        totalSessions: 1,
        lastSessionDate: today,
      });
      return;
    }

    const isNewDay = existing.lastSessionDate !== today;
    let newStreak = existing.currentStreak;

    if (isNewDay) {
      if (existing.lastSessionDate === yesterday) {
        newStreak = existing.currentStreak + 1;
      } else {
        newStreak = 1; // Reset streak if gap > 1 day
      }
    }

    await ctx.db.patch(existing._id, {
      currentStreak: newStreak,
      bestStreak: Math.max(existing.bestStreak, newStreak),
      totalSessions: existing.totalSessions + 1,
      lastSessionDate: today,
    });
  },
});

export const getUserSessions = query({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    return await ctx.db
      .query("sessions")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(50);
  },
});
