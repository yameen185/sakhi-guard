/**
 * Convex Database Schema
 *
 * PRIVACY: All data is per-user. There are no public leaderboards
 * or shared data tables. Each user's streak and session data
 * is private and only accessible by that user.
 */

import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    anonymousId: v.string(),
    createdAt: v.number(),
  }).index("by_anonymous_id", ["anonymousId"]),

  sessions: defineTable({
    userId: v.id("users"),
    poseId: v.optional(v.string()),
    completedAt: v.number(),
    date: v.string(), // YYYY-MM-DD for streak tracking
  }).index("by_user", ["userId"]),

  streaks: defineTable({
    userId: v.id("users"),
    currentStreak: v.number(),
    bestStreak: v.number(),
    totalSessions: v.number(),
    lastSessionDate: v.optional(v.string()),
  }).index("by_user", ["userId"]),
});
