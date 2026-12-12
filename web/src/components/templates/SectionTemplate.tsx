"use client";

import React from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

interface SectionTemplateProps {
  badge?: string;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  topBanner?: React.ReactNode;
  centered?: boolean;
  children: React.ReactNode;
}

/**
 * Dedicated Section Template (Bo'limlar shabloni) for GIT AI.
 * Matches the clean alabaster #F9F7F3 editorial mockups across /explore, /routes, /ai, /guides, /cms.
 */
export default function SectionTemplate({
  title,
  subtitle,
  actions,
  topBanner,
  centered = false,
  children,
}: SectionTemplateProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F9F7F3] text-[#141918]">
      <SiteHeader />
      {topBanner}

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">
        {!centered && (
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-[#102320] sm:text-4xl">
                {title}
              </h1>
              {subtitle && <p className="mt-1.5 text-sm text-zinc-500">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
          </div>
        )}
        {children}
      </main>

      <SiteFooter />
    </div>
  );
}
