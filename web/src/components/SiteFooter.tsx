"use client";

import React from "react";
import Link from "next/link";
import { Headphones } from "lucide-react";
import { UI_TEXT } from "@/i18n/messages";
import { useApp } from "./AppProvider";

export default function SiteFooter() {
  const { lang } = useApp();
  const t = UI_TEXT[lang];

  return (
    <footer className="mt-auto border-t border-[#E7DFD3] bg-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F5C6E] text-white">
              <Headphones className="h-4 w-4" />
            </div>
            <span className="font-editorial text-lg font-bold text-zinc-900">{t.brand}</span>
          </div>
          <p className="mt-3 max-w-md text-xs leading-relaxed text-zinc-500">{t.footerDesc}</p>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900">
            {t.footerRegions}
          </h4>
          <ul className="mt-3 space-y-2 text-xs text-zinc-500">
            <li>Karakalpakstan (Nukus · Moynaq · Khorezm)</li>
            <li>Samarkand · Bukhara · Khiva</li>
            <li>Silk Road International Expansion</li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900">
            {t.footerProduct}
          </h4>
          <ul className="mt-3 space-y-2 text-xs text-zinc-500">
            <li>
              <Link href="/explore" className="hover:text-[#0F5C6E]">
                {t.navExplore}
              </Link>
            </li>
            <li>
              <Link href="/routes" className="hover:text-[#0F5C6E]">
                {t.navRoutes}
              </Link>
            </li>
            <li>
              <Link href="/ai" className="hover:text-[#0F5C6E]">
                {t.navAI}
              </Link>
            </li>
            <li>
              <Link href="/guides" className="hover:text-[#0F5C6E]">
                {t.navGuides}
              </Link>
            </li>
            <li>
              <Link href="/cms" className="hover:text-[#0F5C6E]">
                {t.cmsTitle}
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
