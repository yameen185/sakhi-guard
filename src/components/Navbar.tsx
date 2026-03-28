"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLanguage } from "@/hooks/useLanguage";
import { useAuth } from "@/hooks/useAuth";
import { Menu, X, Shield, LogOut } from "lucide-react";
import { useState } from "react";
import clsx from "clsx";

export default function Navbar() {
  const { t, toggleLanguage } = useLanguage();
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { href: "/dashboard",     label: t.nav.dashboard },
    { href: "/pose-training", label: t.nav.training },
    { href: "/assistant",     label: t.nav.assistant },
    { href: "/macro",         label: "Macro" },
  ];

  function handleLogout() {
    logout();
    router.replace("/");
  }

  return (
    <nav className="sticky top-0 z-50 bg-black/60 backdrop-blur-md border-b border-white/10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">

          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-2 text-rose-400 font-bold text-lg">
            <Shield className="w-6 h-6" />
            <span className="hidden sm:inline tracking-tight">SakhiGuard</span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={clsx(
                  "px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150",
                  pathname === link.href
                    ? "bg-white/10 text-white"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right cluster */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleLanguage}
              className="px-3 py-1.5 text-xs font-semibold rounded-full border border-white/15 text-gray-300 hover:text-white hover:border-white/30 transition-all"
              aria-label="Toggle language"
            >
              {t.nav.language}
            </button>

            {user && (
              <span className="hidden md:inline text-sm text-gray-500 px-1">
                {user.name}
              </span>
            )}

            {user && (
              <button
                onClick={handleLogout}
                className="hidden md:flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-full text-gray-400 hover:text-red-400 hover:bg-red-500/10 border border-white/10 hover:border-red-500/30 transition-all"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            )}

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 text-gray-400 hover:text-white transition-colors"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-black/80 backdrop-blur-md px-4 pb-4">
          {user && (
            <p className="px-3 pt-3 pb-1 text-xs font-semibold text-rose-400 uppercase tracking-wide">
              {user.name}
            </p>
          )}
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={clsx(
                "block px-3 py-3 rounded-lg text-base font-medium my-0.5 transition-colors",
                pathname === link.href
                  ? "bg-white/10 text-white"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              )}
            >
              {link.label}
            </Link>
          ))}
          {user && (
            <button
              onClick={() => { setMobileOpen(false); handleLogout(); }}
              className="flex items-center gap-2 w-full px-3 py-3 rounded-lg text-base font-medium text-red-400 hover:bg-red-500/10 transition-colors mt-1"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          )}
        </div>
      )}
    </nav>
  );
}
