"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { UI_TEXT } from "@/i18n/messages";
import { useApp } from "@/components/AppProvider";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

interface SectionTemplateProps {
  badge: string;
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
  topBanner?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Dedicated Section Page Template (Bo'limlar shabloni) for GIT AI.
 * Used across /explore, /routes, /ai, /guides, and /cms with a consistent
 * editorial header banner, breadcrumb, action slot, and content container.
 */
export default function SectionTemplate({
  badge,
  title,
  subtitle,
  actions,
  topBanner,
  children,
}: SectionTemplateProps) {
  const { lang } = useApp();
  const t = UI_TEXT[lang];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-zinc-900">
      <SiteHeader />
      {topBanner}

      {/* Editorial Section Header Banner */}
      <section className="border-b border-[#E7DFD3] bg-gradient-to-b from-[#F5EFE6] to-[#FAF7F2]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-500">
            <Link href="/" className="hover:text-[#0F5C6E]">
              {t.brand}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-bold text-[#0F5C6E]">{badge}</span>
          </div>

          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h1 className="font-editorial text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
                {title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600 sm:text-base">{subtitle}</p>
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
          </div>
        </div>
      </section>

      {/* Main Section Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {children}
      </main>

      <SiteFooter />
    </div>
  );
}
