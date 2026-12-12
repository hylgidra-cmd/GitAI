"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Download,
  Globe,
  Headphones,
  QrCode,
  Route,
  Sparkles,
  Users,
} from "lucide-react";
import { UI_TEXT } from "@/i18n/messages";
import { STATIC_PLACES } from "@/lib/api";
import { useApp } from "@/components/AppProvider";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export default function HomePage() {
  const { lang } = useApp();
  const t = UI_TEXT[lang];
  const featured = STATIC_PLACES[0];

  const sectionCards = [
    {
      href: "/explore",
      icon: Compass,
      badge: `${STATIC_PLACES.length}+ sites`,
      title: t.exploreTitle,
      desc: t.exploreSubtitle,
    },
    {
      href: "/routes",
      icon: Route,
      badge: "≤ 150 MB Offline",
      title: t.routesTitle,
      desc: t.routesSubtitle,
    },
    {
      href: "/ai",
      icon: Sparkles,
      badge: "95%+ Grounded",
      title: t.aiTitle,
      desc: t.aiSub,
    },
    {
      href: "/guides",
      icon: Users,
      badge: "4×4 Verified",
      title: t.guidesTitle,
      desc: t.guidesSub,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-zinc-900">
      <SiteHeader />

      {/* ==================== HERO SECTION ==================== */}
      <section className="relative overflow-hidden border-b border-[#E7DFD3] bg-gradient-to-b from-[#F5EFE6] to-[#FAF7F2]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#0F5C6E]/20 bg-white/85 px-4 py-1.5 text-xs font-semibold text-[#0F5C6E] shadow-2xs">
              <Globe className="h-3.5 w-3.5" />
              {t.heroBadge}
            </div>

            <h1 className="font-editorial text-4xl font-bold leading-[1.12] tracking-tight text-zinc-900 sm:text-5xl lg:text-6xl">
              {t.heroTitle}
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg">
              {t.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 rounded-full bg-[#0F5C6E] px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#0B4756]"
              >
                <Headphones className="h-4 w-4" />
                {t.heroCtaPrimary}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={`/q/savitsky01?lang=${lang}`}
                className="inline-flex items-center gap-2 rounded-full border border-[#E7DFD3] bg-white px-6 py-3.5 text-sm font-bold text-zinc-800 shadow-2xs transition hover:border-[#0F5C6E] hover:text-[#0F5C6E]"
              >
                <QrCode className="h-4 w-4 text-[#C2783B]" />
                {t.heroCtaSecondary}
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-4 sm:grid-cols-4">
              {[
                { val: `${STATIC_PLACES.length}+`, label: t.statPlaces },
                { val: "4", label: t.statLangs },
                { val: "≤150 MB", label: t.statOffline },
                { val: "≥95%", label: t.statAI },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-[#E7DFD3] bg-white/85 px-4 py-3 shadow-2xs"
                >
                  <div className="font-editorial text-xl font-bold text-[#0F5C6E]">{stat.val}</div>
                  <div className="mt-0.5 text-[11px] font-medium text-zinc-500">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-[2rem] border border-[#E7DFD3] bg-white p-3 shadow-xl">
              <div className="relative h-80 overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-teal-900 to-amber-800 sm:h-96">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={featured.image_url}
                  alt={featured.titles[lang]}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-[#0F5C6E] shadow">
                  <QrCode className="h-3.5 w-3.5" />
                  /q/savitsky01
                </div>
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                    {featured.region_name[lang]}
                  </span>
                  <h2 className="font-editorial mt-1 text-2xl font-bold leading-snug">
                    {featured.titles[lang]}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-xs text-white/80">
                    {featured.summaries[lang]}
                  </p>
                  <Link
                    href={`/q/${featured.qr_hash}?lang=${lang}`}
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-zinc-900 transition hover:bg-[#E6F3F5]"
                  >
                    <Headphones className="h-3.5 w-3.5 text-[#0F5C6E]" />
                    {t.listenNow} · 2:45
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== PLATFORM SECTIONS DIRECTORY ==================== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-[#C2783B]">
            {t.aboutBadge}
          </span>
          <h2 className="font-editorial mt-2 text-3xl font-bold text-zinc-900 sm:text-4xl">
            {t.aboutTitle}
          </h2>
          <p className="mt-3 text-base text-zinc-600">{t.aboutSubtitle}</p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {sectionCards.map(({ href, icon: Icon, badge, title, desc }) => (
            <Link
              key={href}
              href={href}
              className="group flex flex-col justify-between rounded-3xl border border-[#E7DFD3] bg-white p-7 shadow-2xs transition hover:border-[#0F5C6E]/40 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6F3F5] text-[#0F5C6E] transition group-hover:bg-[#0F5C6E] group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-[#FAF7F2] border border-[#E7DFD3] px-3 py-1 text-xs font-bold text-[#9A5B25]">
                    {badge}
                  </span>
                </div>
                <h3 className="font-editorial mt-5 text-2xl font-bold text-zinc-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">{desc}</p>
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-[#0F5C6E]">
                <span>{t.heroCtaPrimary}</span>
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ==================== 3 STEPS + STARTUP MISSION ==================== */}
      <section className="border-t border-[#E7DFD3] bg-[#F5EFE6]/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                num: "01",
                icon: <QrCode className="h-5 w-5 text-[#0F5C6E]" />,
                title: t.step1Title,
                desc: t.step1Desc,
              },
              {
                num: "02",
                icon: <Download className="h-5 w-5 text-[#0F5C6E]" />,
                title: t.step2Title,
                desc: t.step2Desc,
              },
              {
                num: "03",
                icon: <Sparkles className="h-5 w-5 text-[#0F5C6E]" />,
                title: t.step3Title,
                desc: t.step3Desc,
              },
            ].map((step) => (
              <div
                key={step.num}
                className="rounded-3xl border border-[#E7DFD3] bg-white p-7 shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E6F3F5]">
                    {step.icon}
                  </div>
                  <span className="font-editorial text-2xl font-bold text-[#E7DFD3]">
                    {step.num}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-zinc-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-3xl border border-[#E7DFD3] bg-[#0F5C6E] p-8 text-white shadow-lg sm:p-10">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <h3 className="font-editorial text-2xl font-bold sm:text-3xl">{t.missionTitle}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/85 sm:text-base">
                  {t.missionDesc}
                </p>
              </div>
              <div className="space-y-3 lg:col-span-5">
                {[t.missionPoint1, t.missionPoint2, t.missionPoint3].map((pt, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 rounded-2xl bg-white/10 p-3.5 text-xs font-medium text-white backdrop-blur"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <span>{pt}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
