"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shield } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import type { UserProfile } from "@/lib/auth";

type Tab = "signin" | "signup";

export default function AuthPage() {
  const { login, signup } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("signin");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [siUsername, setSiUsername] = useState("");
  const [siPassword, setSiPassword] = useState("");
  const [suName, setSuName] = useState("");
  const [suUsername, setSuUsername] = useState("");
  const [suPassword, setSuPassword] = useState("");
  const [suAge, setSuAge] = useState("");
  const [suWeight, setSuWeight] = useState("");
  const [suHeight, setSuHeight] = useState("");

  function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const err = login(siUsername, siPassword);
    setLoading(false);
    if (err) { setError(err); return; }
    router.replace("/dashboard");
  }

  function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const data: UserProfile = {
      name: suName, username: suUsername, password: suPassword,
      age: Number(suAge), weight: Number(suWeight), height: Number(suHeight),
    };
    const err = signup(data);
    setLoading(false);
    if (err) { setError(err); return; }
    router.replace("/dashboard");
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-rose-500/20 border border-rose-500/30 mb-4">
            <Shield className="w-7 h-7 text-rose-400" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-1">
            Women Safety &amp; Wellbeing
          </p>
          <h1 className="text-3xl font-bold text-white tracking-tight">SakhiGuard</h1>
          <p className="text-gray-400 mt-2 text-base">Private AI Fitness Coach</p>
        </div>

        {/* Card */}
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl shadow-2xl overflow-hidden">

          {/* Tabs */}
          <div className="flex border-b border-white/10">
            {(["signin", "signup"] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => { setTab(t); setError(null); }}
                className={`flex-1 py-3.5 text-sm font-semibold transition-all ${
                  tab === t
                    ? "text-white border-b-2 border-rose-500 bg-white/5"
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                {t === "signin" ? "Sign In" : "Sign Up"}
              </button>
            ))}
          </div>

          <div className="p-6 sm:p-8">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm"
              >
                {error}
              </motion.div>
            )}

            {/* Sign In */}
            {tab === "signin" && (
              <form onSubmit={handleSignIn} className="space-y-4">
                <h2 className="text-lg font-bold text-white mb-5">Welcome back</h2>
                <Field label="Username">
                  <input type="text" value={siUsername} onChange={(e) => setSiUsername(e.target.value)}
                    placeholder="Enter your username" required className={inputCls} />
                </Field>
                <Field label="Password">
                  <input type="password" value={siPassword} onChange={(e) => setSiPassword(e.target.value)}
                    placeholder="Enter your password" required className={inputCls} />
                </Field>
                <button type="submit" disabled={loading} className={btnCls}>
                  {loading ? "Signing in…" : "Sign In"}
                </button>
              </form>
            )}

            {/* Sign Up */}
            {tab === "signup" && (
              <form onSubmit={handleSignUp} className="space-y-4">
                <h2 className="text-lg font-bold text-white mb-5">Create your space</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Full Name">
                    <input type="text" value={suName} onChange={(e) => setSuName(e.target.value)}
                      placeholder="Your full name" required className={inputCls} />
                  </Field>
                  <Field label="Username">
                    <input type="text" value={suUsername} onChange={(e) => setSuUsername(e.target.value)}
                      placeholder="Choose a username" required className={inputCls} />
                  </Field>
                  <Field label="Password" className="sm:col-span-2">
                    <input type="password" value={suPassword} onChange={(e) => setSuPassword(e.target.value)}
                      placeholder="Create a password" required className={inputCls} />
                  </Field>
                  <Field label="Age">
                    <input type="number" value={suAge} onChange={(e) => setSuAge(e.target.value)}
                      placeholder="Age" min="1" required className={inputCls} />
                  </Field>
                  <Field label="Weight (kg)">
                    <input type="number" value={suWeight} onChange={(e) => setSuWeight(e.target.value)}
                      placeholder="e.g. 58" min="1" step="0.1" required className={inputCls} />
                  </Field>
                  <Field label="Height (cm)" className="sm:col-span-2">
                    <input type="number" value={suHeight} onChange={(e) => setSuHeight(e.target.value)}
                      placeholder="e.g. 162" min="1" step="0.1" required className={inputCls} />
                  </Field>
                </div>
                <button type="submit" disabled={loading} className={btnCls}>
                  {loading ? "Creating account…" : "Create Account"}
                </button>
              </form>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-gray-600 mt-6">
          🔒 All data stays on your device. Nothing is uploaded.
        </p>
      </motion.div>
    </div>
  );
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className ?? ""}`}>
      <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide block mb-1.5">{label}</span>
      {children}
    </label>
  );
}

const inputCls =
  "w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-600 text-base focus:outline-none focus:border-rose-500/60 focus:bg-white/8 transition-all min-h-[48px]";

const btnCls =
  "w-full py-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 active:scale-[0.98] text-white text-base font-semibold transition-all shadow-lg shadow-rose-900/40 disabled:opacity-50 mt-2 min-h-[48px]";
