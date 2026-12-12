"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  Headphones,
  Heart,
  MapPin,
  Play,
  QrCode,
  Sparkles,
} from "lucide-react";
import { Lang, UI_TEXT } from "@/i18n/messages";
import { STATIC_PLACES } from "@/lib/api";
import { getFavorites, toggleFavorite } from "@/lib/offline";
import { useApp } from "@/components/AppProvider";
import HomeTemplate from "@/components/templates/HomeTemplate";

const HERO_COPY: Record<Lang, { eyebrow: string; line1: string; line2: string; cta1: string; cta2: string; popular: string; viewAll: string; stepsEyebrow: string }> = {
  uz: {
    eyebrow: "O‘ZBEKISTON BO‘YLAB AUDIO-GID",
    line1: "Tarixni",
    line2: "tinglang.",
    cta1: "Kashf etish",
    cta2: "AI-Giddan so‘rash",
    popular: "Mashhur obyektlar",
    viewAll: "Barchasini ko‘rish",
    stepsEyebrow: "SAYOHATGA 3 QADAM",
  },
  kaa: {
    eyebrow: "ÓZBEKSTAN HÁM QARAQALPAQSTAN AUDIO-GIDI",
    line1: "Tariyxtı",
    line2: "tıńlań.",
    cta1: "Kashf etiw",
    cta2: "AI-Gidten soraw",
    popular: "Belgili obyektler",
    viewAll: "Barlıǵın kóriw",
    stepsEyebrow: "SAYAXATQA 3 QÁDEM",
  },
  ru: {
    eyebrow: "АУДИОГИД ПО УЗБЕКИСТАНУ И КАРАКАЛПАКСТАНУ",
    line1: "Слушайте",
    line2: "историю.",
    cta1: "Открыть",
    cta2: "Спросить AI-Гида",
    popular: "Популярные объекты",
    viewAll: "Смотреть все",
    stepsEyebrow: "3 ШАГА К ПУТЕШЕСТВИЮ",
  },
  en: {
    eyebrow: "AUDIO GUIDE ACROSS UZBEKISTAN",
    line1: "Listen to",
    line2: "history.",
    cta1: "Explore",
    cta2: "Ask AI Guide",
    popular: "Popular Places",
    viewAll: "View all",
    stepsEyebrow: "3 STEPS TO EXPLORE",
  },
};

export default function HomePage() {
  const { lang } = useApp();
  const t = UI_TEXT[lang];
  const h = HERO_COPY[lang];

  const heroSlides = [
    STATIC_PLACES[4], // Ayaz-Kala
    STATIC_PLACES[0], // Savitsky Museum
    STATIC_PLACES[2], // Moynaq Ship Graveyard
    STATIC_PLACES[7], // Registan Samarkand
  ];
  const [slideIdx, setSlideIdx] = useState(0);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    setFavorites(getFavorites());
  }, []);

  const currentHero = heroSlides[slideIdx];
  const featuredCards = [
    STATIC_PLACES[2], // Moynaq Ship Graveyard
    STATIC_PLACES[7], // Registan Samarkand
    STATIC_PLACES[0], // Savitsky Museum
    STATIC_PLACES[1], // Mizdakhan
  ];

  const fmtMin = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
  };

  return (
    <HomeTemplate>
      {/* ==================== CINEMATIC FULL-BLEED HERO ==================== */}
      <section className="relative min-h-[540px] w-full overflow-hidden bg-[#102320] sm:min-h-[600px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={currentHero.image_url}
          alt={currentHero.titles[lang]}
          className="absolute inset-0 h-full w-full object-cover transition-all duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#102320]/90 via-[#102320]/55 to-[#102320]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#102320]/85 via-transparent to-[#102320]/40" />

        <div className="relative mx-auto flex min-h-[540px] max-w-7xl flex-col justify-between px-4 py-12 sm:min-h-[600px] sm:px-6 lg:py-16">
          <div className="max-w-xl space-y-5 pt-4">
            <div className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white/80">
              <span className="h-[2px] w-6 bg-[#F16A28]" />
              <span>{h.eyebrow}</span>
            </div>

            <h1 className="text-5xl font-extrabold leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-7xl">
              {h.line1}
              <br />
              <span className="font-editorial italic font-semibold text-[#F16A28]">{h.line2}</span>
            </h1>

            <p className="max-w-md text-sm leading-relaxed text-white/80 sm:text-base">
              {t.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 rounded-full bg-[#F16A28] px-6 py-3 text-xs font-bold text-white shadow-lg transition hover:bg-[#D9591C]"
              >
                <Compass className="h-4 w-4" />
                {h.cta1}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/ai"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#102320]/55 px-6 py-3 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/15"
              >
                <Sparkles className="h-4 w-4 text-[#F16A28]" />
                {h.cta2}
              </Link>
            </div>
          </div>

          {/* Bottom Bar: Slide Controls (left) + Floating Audio Preview Pill (right) */}
          <div className="mt-10 flex flex-wrap items-end justify-between gap-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  setSlideIdx((i) => (i - 1 + heroSlides.length) % heroSlides.length)
                }
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white backdrop-blur transition hover:bg-white/20 cursor-pointer"
                aria-label="Previous slide"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setSlideIdx((i) => (i + 1) % heroSlides.length)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white backdrop-blur transition hover:bg-white/20 cursor-pointer"
                aria-label="Next slide"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <div className="ml-2 flex items-center gap-2 text-xs font-mono text-white/80">
                <span>0{slideIdx + 1}</span>
                <span className="relative h-[2px] w-16 overflow-hidden rounded-full bg-white/25">
                  <span
                    className="absolute inset-y-0 left-0 bg-[#F16A28] transition-all duration-300"
                    style={{ width: `${((slideIdx + 1) / heroSlides.length) * 100}%` }}
                  />
                </span>
                <span className="text-white/50">0{heroSlides.length}</span>
              </div>
            </div>

            {/* Floating Audio Preview Card */}
            <Link
              href={`/q/${currentHero.qr_hash}?lang=${lang}`}
              className="group flex items-center gap-4 rounded-2xl border border-white/15 bg-[#102320]/75 px-4 py-3 text-white shadow-2xl backdrop-blur-md transition hover:border-[#F16A28]/60"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#102320] transition group-hover:bg-[#F16A28] group-hover:text-white">
                <Play className="h-4 w-4 ml-0.5 fill-current" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-1 truncate text-xs font-semibold text-white">
                    <MapPin className="h-3 w-3 text-[#F16A28]" />
                    {currentHero.titles[lang]}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-white/60" />
                </div>
                <div className="mt-1.5 flex items-center gap-3">
                  {/* Stylized audio waveform bars */}
                  <div className="flex items-center gap-[2px]" aria-hidden="true">
                    {[6, 12, 8, 16, 10, 14, 7, 15, 11, 18, 9, 13, 7, 11, 15, 8, 12, 6].map(
                      (bar, idx) => (
                        <span
                          key={idx}
                          className="w-[2px] rounded-full bg-white/75"
                          style={{ height: `${bar}px` }}
                        />
                      )
                    )}
                  </div>
                  <span className="font-mono text-[11px] text-white/75">
                    {fmtMin(currentHero.audio_duration_s)}
                  </span>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ==================== POPULAR PLACES (4 PORTRAIT CARDS) ==================== */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-extrabold tracking-tight text-[#102320] sm:text-3xl">
            {h.popular}
          </h2>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#102320] transition hover:text-[#F16A28]"
          >
            <span>{h.viewAll}</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#F16A28]" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredCards.map((place) => {
            const isFav = favorites.includes(place.slug);
            return (
              <div
                key={place.slug}
                className="group relative aspect-[3/4] overflow-hidden rounded-3xl bg-[#102320] shadow-sm transition hover:shadow-xl"
              >
                <Link href={`/q/${place.qr_hash}?lang=${lang}`} className="block h-full w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={place.image_url}
                    alt={place.titles[lang]}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                  {/* Top-Left Duration Badge */}
                  <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                    <Headphones className="h-3 w-3" />
                    <span>{fmtMin(place.audio_duration_s)}</span>
                  </div>

                  {/* Bottom Location & Title */}
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <div className="inline-flex items-center gap-1 text-[11px] font-medium text-white/80">
                      <MapPin className="h-3 w-3 text-[#F16A28]" />
                      <span>{place.region_name[lang].split("·")[0].trim()}</span>
                    </div>
                    <h3 className="mt-1 text-base font-bold leading-snug">{place.titles[lang]}</h3>
                  </div>
                </Link>

                {/* Top-Right Favorite Heart */}
                <button
                  type="button"
                  onClick={() => setFavorites(toggleFavorite(place.slug))}
                  aria-label="Favorite"
                  className="absolute top-3.5 right-3.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-md transition hover:bg-white hover:text-rose-600 cursor-pointer"
                >
                  <Heart className={`h-3.5 w-3.5 ${isFav ? "fill-rose-500 text-rose-500" : ""}`} />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* ==================== ABOUT & 3 STEPS BAND ==================== */}
      <section className="border-t border-[#EAE4DA] bg-[#F3EFE8] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#F16A28]">
                <span className="h-[2px] w-5 bg-[#F16A28]" />
                <span>{t.aboutBadge}</span>
              </div>
              <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[#102320] sm:text-4xl">
                {t.aboutTitle}
              </h2>
            </div>
            <div className="lg:col-span-6">
              <p className="text-sm leading-relaxed text-zinc-600 sm:text-base">{t.missionDesc}</p>
            </div>
          </div>

          <div className="mt-12">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#102320]/70">
              <span className="h-[2px] w-5 bg-[#F16A28]" />
              <span>{h.stepsEyebrow}</span>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-3">
              {[
                {
                  num: "01",
                  icon: QrCode,
                  title: t.step1Title,
                  desc: t.step1Desc,
                  linkHref: "/explore",
                  linkLabel: t.navExplore,
                },
                {
                  num: "02",
                  icon: Download,
                  title: t.step2Title,
                  desc: t.step2Desc,
                  linkHref: "/guides",
                  linkLabel: t.guidesTitle,
                },
                {
                  num: "03",
                  icon: Sparkles,
                  title: t.step3Title,
                  desc: t.step3Desc,
                  linkHref: "/cms",
                  linkLabel: t.navAdmin,
                },
              ].map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.num}
                    className="flex flex-col justify-between border-t border-[#DED7CB] pt-5"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <Icon className="h-4 w-4 text-[#F16A28]" />
                        <span className="font-mono text-xs font-bold text-[#F16A28]">
                          {step.num}
                        </span>
                      </div>
                      <h3 className="mt-3 text-base font-bold text-[#102320]">{step.title}</h3>
                      <p className="mt-2 text-xs leading-relaxed text-zinc-600">{step.desc}</p>
                    </div>

                    <Link
                      href={step.linkHref}
                      className="mt-6 flex items-center justify-between rounded-2xl border border-[#EAE4DA] bg-white px-4 py-3 text-xs font-bold text-[#102320] shadow-2xs transition hover:border-[#F16A28]"
                    >
                      <span>{step.linkLabel}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500" />
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </HomeTemplate>
  );
}
