"use client";

import React from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

interface HomeTemplateProps {
  children: React.ReactNode;
}

/**
 * Dedicated Homepage Template (Bosh bet shabloni) for GIT AI.
 */
export default function HomeTemplate({ children }: HomeTemplateProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F9F7F3] text-[#141918]">
      <SiteHeader transparent />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
