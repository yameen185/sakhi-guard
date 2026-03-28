"use client";

import { useState, useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";

const FOODS = [
  { key: "milk",      name: "Milk",           portion: "1 glass (250 ml)", protein: 8,  calcium: 300, iron: 0.1 },
  { key: "curd",      name: "Curd / Yogurt",  portion: "1 bowl (200 g)",   protein: 7,  calcium: 250, iron: 0.2 },
  { key: "eggs",      name: "Eggs",           portion: "1 egg",            protein: 6,  calcium: 28,  iron: 0.9 },
  { key: "paneer",    name: "Paneer",         portion: "1 serving (100 g)",protein: 18, calcium: 200, iron: 0.3 },
  { key: "chickpeas", name: "Chickpeas",      portion: "1 bowl cooked",    protein: 9,  calcium: 80,  iron: 2.9 },
  { key: "spinach",   name: "Spinach",        portion: "1 cup cooked",     protein: 5,  calcium: 245, iron: 6.4 },
] as const;

type FoodKey = (typeof FOODS)[number]["key"];

function getTargets(weight: number, age: number) {
  return {
    protein: Math.max(weight * 1.2, 45),
    calcium: age > 0 && age <= 18 ? 1300 : 1000,
    iron:    age > 0 && age <= 18 ? 15 : 18,
  };
}

function pct(total: number, target: number) {
  return Math.min(100, Math.round((total / target) * 100));
}

function fmt(val: number, dec = 1) {
  return dec === 0 ? String(Math.round(val)) : val.toFixed(dec).replace(/\.0$/, "");
}

export default function MacroPage() {
  const { user } = useAuth();
  const [weight, setWeight] = useState(() => String(user?.weight ?? ""));
  const [servings, setServings] = useState<Record<FoodKey, string>>(
    () => Object.fromEntries(FOODS.map((f) => [f.key, "0"])) as Record<FoodKey, string>
  );

  const totals = useMemo(() => {
    let protein = 0, calcium = 0, iron = 0;
    FOODS.forEach((f) => {
      const s = Math.max(0, Number(servings[f.key]) || 0);
      protein += s * f.protein;
      calcium += s * f.calcium;
      iron    += s * f.iron;
    });
    return { protein, calcium, iron };
  }, [servings]);

  const w = Math.max(0, Number(weight) || 0);
  const targets = getTargets(w, user?.age ?? 0);
  const consumed = FOODS.filter((f) => (Number(servings[f.key]) || 0) > 0);

  const metrics = [
    {
      label: "Protein",
      total: fmt(totals.protein),
      unit: "g",
      target: fmt(targets.protein),
      fill: w > 0 ? pct(totals.protein, targets.protein) : 0,
      bar: "bg-emerald-500",
      text: "text-emerald-400",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
    },
    {
      label: "Calcium",
      total: fmt(totals.calcium, 0),
      unit: "mg",
      target: fmt(targets.calcium, 0),
      fill: w > 0 ? pct(totals.calcium, targets.calcium) : 0,
      bar: "bg-yellow-500",
      text: "text-yellow-400",
      bg: "bg-yellow-500/10",
      border: "border-yellow-500/20",
    },
    {
      label: "Iron",
      total: fmt(totals.iron),
      unit: "mg",
      target: fmt(targets.iron),
      fill: w > 0 ? pct(totals.iron, targets.iron) : 0,
      bar: "bg-red-500",
      text: "text-red-400",
      bg: "bg-red-500/10",
      border: "border-red-500/20",
    },
  ];

  const summaryText = () => {
    if (!w) return "Enter your weight to calculate daily targets.";
    if (!consumed.length) return "Log food servings below to see your daily estimate.";
    const short = [];
    if (totals.protein < targets.protein) short.push(`${fmt(targets.protein - totals.protein)} g protein`);
    if (totals.calcium < targets.calcium) short.push(`${fmt(targets.calcium - totals.calcium, 0)} mg calcium`);
    if (totals.iron < targets.iron)    short.push(`${fmt(targets.iron - totals.iron)} mg iron`);
    if (!short.length) return "All daily targets reached. Great work today!";
    return `Still need ${short.join(", ")} to reach your targets.`;
  };

  return (
    <div className="space-y-5 animate-fade-in">

      <div>
        <h1 className="text-2xl font-bold text-white">Macro Estimator</h1>
        <p className="text-gray-400 mt-1 text-sm">
          Track your daily protein, calcium &amp; iron intake.
        </p>
      </div>

      {/* Weight */}
      <div className="bg-white/5 backdrop-blur-sm border border-white/8 rounded-2xl p-5">
        <label className="block">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-2">
            Your Weight (kg)
          </span>
          <input
            type="number" min="1" step="0.1"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder="e.g. 58"
            className="w-full sm:w-40 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-600 text-base focus:outline-none focus:border-rose-500/50 transition-all min-h-[48px]"
          />
          {user && (
            <p className="text-xs text-gray-600 mt-1.5">Profile: {user.weight} kg</p>
          )}
        </label>
      </div>

      {/* Metric bars */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {metrics.map((m) => (
          <div key={m.label} className={`rounded-2xl border p-4 ${m.bg} ${m.border}`}>
            <div className="flex items-center justify-between mb-2">
              <span className={`text-sm font-semibold ${m.text}`}>{m.label}</span>
              <span className="text-xs text-gray-500">{m.fill}%</span>
            </div>
            <p className="text-2xl font-bold text-white mb-0.5">
              {m.total} <span className="text-sm font-normal text-gray-500">{m.unit}</span>
            </p>
            <p className="text-xs text-gray-500 mb-3">Target {m.target} {m.unit}</p>
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className={`h-full rounded-full ${m.bar} transition-all duration-700`}
                style={{ width: `${m.fill}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="bg-white/5 backdrop-blur-sm border border-white/8 rounded-2xl p-5">
        <h2 className="text-sm font-semibold text-white mb-2">Daily Summary</h2>
        <p className="text-gray-400 text-sm">{summaryText()}</p>
        {consumed.length > 0 && (
          <ul className="mt-3 space-y-1">
            {consumed.map((f) => (
              <li key={f.key} className="text-xs text-gray-600 flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-gray-600 shrink-0" />
                {f.name} — {servings[f.key]} serving{Number(servings[f.key]) !== 1 ? "s" : ""}
              </li>
            ))}
          </ul>
        )}
        <p className="text-xs text-gray-700 mt-3">Simple estimate. Not a clinical reading.</p>
      </div>

      {/* Food grid */}
      <div className="bg-white/5 backdrop-blur-sm border border-white/8 rounded-2xl p-5">
        <h2 className="text-sm font-semibold text-white mb-4">What did you eat today?</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {FOODS.map((f) => (
            <label key={f.key} className="block bg-white/5 border border-white/8 rounded-xl p-4 hover:border-white/15 transition-colors cursor-pointer">
              <div className="flex items-center justify-between mb-0.5">
                <strong className="text-sm font-semibold text-gray-200">{f.name}</strong>
                <span className="text-xs text-gray-600">{f.portion}</span>
              </div>
              <p className="text-xs text-gray-600 mb-3">
                {f.protein}g · {f.calcium}mg Ca · {f.iron}mg Fe
              </p>
              <input
                type="number" min="0" step="0.5"
                value={servings[f.key]}
                onChange={(e) => setServings((prev) => ({ ...prev, [f.key]: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-rose-500/50 transition-all min-h-[44px]"
                placeholder="0"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
