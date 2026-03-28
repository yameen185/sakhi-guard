"use client";

import { useLanguage } from "@/hooks/useLanguage";
import { useAuth } from "@/hooks/useAuth";
import { useStreak } from "@/hooks/useStreak";
import { Flame, Trophy, Target, Calendar } from "lucide-react";
import clsx from "clsx";

export default function DashboardPage() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { currentStreak, bestStreak, totalSessions, sessions, getWeekActivity } = useStreak();
  const weekActivity = getWeekActivity();

  const weekDayLabels = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86400000);
    return d.toLocaleDateString("en-US", { weekday: "short" });
  });

  const stats = [
    {
      icon: Flame,
      label: t.dashboard.streak,
      value: currentStreak,
      suffix: t.dashboard.days,
      accent: "text-orange-400",
      ring: "border-orange-500/30",
      bg: "bg-orange-500/10",
      glow: currentStreak > 0,
    },
    {
      icon: Target,
      label: t.dashboard.sessions,
      value: totalSessions,
      suffix: "",
      accent: "text-blue-400",
      ring: "border-blue-500/30",
      bg: "bg-blue-500/10",
      glow: false,
    },
    {
      icon: Trophy,
      label: t.dashboard.best_streak,
      value: bestStreak,
      suffix: t.dashboard.days,
      accent: "text-amber-400",
      ring: "border-amber-500/30",
      bg: "bg-amber-500/10",
      glow: false,
    },
  ];

  const recentSessions = sessions.slice(-10).reverse();

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Greeting */}
      <div className="pt-2">
        <p className="text-gray-500 text-sm font-medium uppercase tracking-wide mb-1">
          {t.dashboard.subtitle}
        </p>
        <h1 className="text-2xl font-bold text-white">
          {user ? `Welcome back, ${user.name.split(" ")[0]}` : t.dashboard.title}
        </h1>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((stat, i) => (
          <div
            key={i}
            className={clsx(
              "rounded-2xl border p-5 text-center",
              "bg-white/5 backdrop-blur-sm",
              stat.ring,
              stat.glow && "streak-glow"
            )}
          >
            <div className={clsx("w-11 h-11 rounded-xl mx-auto mb-3 flex items-center justify-center", stat.bg)}>
              <stat.icon className={clsx("w-6 h-6", stat.accent)} />
            </div>
            <div className="text-3xl font-bold text-white mb-0.5">
              {stat.value}
              {stat.suffix && (
                <span className="text-base font-normal text-gray-500 ml-1">{stat.suffix}</span>
              )}
            </div>
            <p className="text-gray-400 text-sm font-medium">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Week activity */}
      <div className="bg-white/5 backdrop-blur-sm border border-white/8 rounded-2xl p-5">
        <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-gray-500" />
          {t.dashboard.this_week}
        </h2>
        <div className="flex justify-between gap-2">
          {weekActivity.map((active, i) => (
            <div key={i} className="flex-1 text-center">
              <div
                className={clsx(
                  "w-full aspect-square max-w-[3.5rem] mx-auto rounded-xl flex items-center justify-center transition-all",
                  active
                    ? "bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-lg"
                    : "bg-white/5 border border-white/10 text-gray-700"
                )}
              >
                {active ? "✓" : "·"}
              </div>
              <p className="text-xs text-gray-600 mt-1.5 font-medium">{weekDayLabels[i]}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Recent sessions */}
      <div className="bg-white/5 backdrop-blur-sm border border-white/8 rounded-2xl p-5">
        <h2 className="text-base font-semibold text-white mb-4">{t.dashboard.recent_activity}</h2>
        {recentSessions.length === 0 ? (
          <p className="text-gray-600 text-center py-8">{t.dashboard.no_sessions}</p>
        ) : (
          <div className="space-y-2">
            {recentSessions.map((session, i) => (
              <div
                key={i}
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 border border-white/8 hover:bg-white/8 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-sm flex-shrink-0">
                  ✓
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-200 text-sm">{t.dashboard.completed_session}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {new Date(session.timestamp).toLocaleDateString(undefined, {
                      weekday: "long", month: "short", day: "numeric",
                    })}
                  </p>
                </div>
                {session.poseId && (
                  <span className="px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-400 text-xs font-medium border border-rose-500/20 flex-shrink-0">
                    {session.poseId}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
