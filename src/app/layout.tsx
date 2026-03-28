import type { Metadata } from "next";
import "./globals.css";
import { ClientLayout } from "@/components/ClientLayout";

export const metadata: Metadata = {
  title: "SakhiGuard — Private Fitness & Self-Defense",
  description:
    "Privacy-first AI fitness and self-defense platform. Camera never leaves your device.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[var(--background)]">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
