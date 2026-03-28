"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LanguageProvider } from "@/hooks/useLanguage";
import { ConvexProvider } from "@/components/ConvexProvider";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import Navbar from "@/components/Navbar";

const PUBLIC_ROUTES = ["/"];

function AppShell({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    const isPublic = PUBLIC_ROUTES.includes(pathname);
    if (!user && !isPublic) {
      router.replace("/");
    } else if (user && isPublic) {
      router.replace("/dashboard");
    }
  }, [user, isLoading, pathname, router]);

  if (isLoading) return null;
  if (!user && !PUBLIC_ROUTES.includes(pathname)) return null;
  if (user && pathname === "/") return null;

  const showNavbar = !!user;

  return (
    <>
      {showNavbar && <Navbar />}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6">{children}</main>
    </>
  );
}

export function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <LanguageProvider>
        <ConvexProvider>
          <AppShell>{children}</AppShell>
        </ConvexProvider>
      </LanguageProvider>
    </AuthProvider>
  );
}
