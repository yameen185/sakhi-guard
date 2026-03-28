"use client";

import { ShieldCheck } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";

export default function PrivacyBanner() {
  const { t } = useLanguage();
  return (
    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm">
      <ShieldCheck className="w-4 h-4 flex-shrink-0" />
      <span>{t.common.privacy_banner}</span>
    </div>
  );
}
