"use client";

import React from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

interface HomeTemplateProps {
  children: React.ReactNode;
}

/**
 * Dedicated Landing Page Template (Bosh bet shabloni) for GIT AI.
 * Provides full-bleed editorial canvas, sticky glassmorphic navbar, and brand footer.
 */
export default function HomeTemplate({ children }: HomeTemplateProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-zinc-900">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
