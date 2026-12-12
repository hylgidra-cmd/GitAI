"use client";

import React from "react";
import Link from "next/link";
import { UI_TEXT } from "@/i18n/messages";
import { useApp } from "./AppProvider";
import BrandLogo from "./BrandLogo";

export default function SiteFooter() {
  const { lang } = useApp();
  const t = UI_TEXT[lang];

  return (
    <footer className="mt-auto bg-[#102320] text-white">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-9 sm:flex-row sm:items-center sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
          <BrandLogo />
          <p className="max-w-sm text-xs leading-relaxed text-white/60">{t.footerDesc}</p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-white/70">
          <Link href="/explore" className="transition hover:text-white">
            {t.navExplore}
          </Link>
          <Link href="/routes" className="transition hover:text-white">
            {t.navRoutes}
          </Link>
          <Link href="/guides" className="transition hover:text-white">
            {t.navGuides}
          </Link>
          <Link href="/cms" className="transition hover:text-white">
            {t.sourcesAndLicense}
          </Link>
        </div>
      </div>
    </footer>
  );
}
