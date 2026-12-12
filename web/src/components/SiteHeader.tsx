"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Menu, QrCode, X } from "lucide-react";
import { LANG_LABELS, LANG_ORDER, UI_TEXT } from "@/i18n/messages";
import { useApp } from "./AppProvider";
import BrandLogo from "./BrandLogo";

export default function SiteHeader({ transparent = false }: { transparent?: boolean }) {
  const pathname = usePathname();
  const { lang, setLang } = useApp();
  const t = UI_TEXT[lang];

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const navItems = [
    { href: "/", label: t.navHome },
    { href: "/explore", label: t.navExplore },
    { href: "/routes", label: t.navRoutes },
    { href: "/ai", label: t.navAI },
    { href: "/guides", label: t.navGuides },
    { href: "/cms", label: t.navAdmin },
  ];

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors ${
        transparent
          ? "bg-[#102320]/85 backdrop-blur-md border-b border-white/10"
          : "bg-[#102320] border-b border-white/10"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        {/* Left: GIT AI Soundwave Logo */}
        <Link href="/" className="shrink-0">
          <BrandLogo />
        </Link>

        {/* Center: Clean Text Navigation with Orange Underline Active Indicator */}
        <nav className="hidden items-center gap-6 lg:flex">
          {navItems.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`relative py-1 text-xs font-medium tracking-wide transition ${
                  active ? "text-white font-semibold" : "text-white/70 hover:text-white"
                }`}
              >
                {label}
                {active && (
                  <span className="absolute right-0 -bottom-1 left-0 h-[2px] rounded-full bg-[#F16A28]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: 3-Letter Language Selector (UZB/KAA/RUS/ENG) + White QR Skaner Pill */}
        <div className="flex items-center gap-3">
          {/* Desktop 3-letter switcher dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setLangMenuOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-bold text-white/85 transition hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5 text-white/70" />
              <span>{LANG_LABELS[lang].short}</span>
            </button>
            {langMenuOpen && (
              <div className="absolute right-0 mt-2 w-40 overflow-hidden rounded-2xl border border-[#EAE4DA] bg-white p-1.5 shadow-xl">
                {LANG_ORDER.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setLang(code);
                      setLangMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                      lang === code
                        ? "bg-[#FFF2EA] text-[#F16A28]"
                        : "text-zinc-700 hover:bg-[#F9F7F3]"
                    }`}
                  >
                    <span>{LANG_LABELS[code].short}</span>
                    <span className="text-[11px] font-normal text-zinc-500">
                      {LANG_LABELS[code].native}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <Link
            href={`/q/savitsky01?lang=${lang}`}
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#102320] shadow-xs transition hover:bg-[#FFF2EA] hover:text-[#F16A28]"
          >
            <QrCode className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">QR skaner</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="inline-flex items-center justify-center rounded-full bg-white/10 p-2 text-white lg:hidden cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-white/10 bg-[#102320] px-4 py-4 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {navItems.map(({ href, label }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
                    active ? "bg-[#F16A28] text-white" : "bg-white/5 text-white/80"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </div>
          <div className="mt-3 flex items-center gap-1.5">
            {LANG_ORDER.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => {
                  setLang(code);
                  setMobileMenuOpen(false);
                }}
                className={`flex-1 rounded-full py-1.5 text-[11px] font-bold cursor-pointer ${
                  lang === code ? "bg-white text-[#102320]" : "bg-white/10 text-white/75"
                }`}
              >
                {LANG_LABELS[code].short}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
