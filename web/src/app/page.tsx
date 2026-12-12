"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Compass,
  Download,
  Flag,
  Globe,
  Headphones,
  Heart,
  Lock,
  MapPin,
  Mic,
  QrCode,
  Route,
  Send,
  Settings2,
  ShieldCheck,
  Sparkles,
  Square,
  Star,
  ThumbsDown,
  ThumbsUp,
  Truck,
  UserCheck,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import { LANG_LABELS, Lang, UI_TEXT } from "@/i18n/messages";
import {
  AIResponse,
  GuideItem,
  PlaceItem,
  RouteItem,
  STATIC_GUIDES,
  STATIC_PLACES,
  STATIC_ROUTES,
  askAIGuide,
  askAIImage,
  askAIVoice,
  fetchGuides,
  fetchPlaces,
  fetchRoutes,
  requestOtp,
  sendAIFeedback,
  sendGuideRequest,
  verifyOtp,
} from "@/lib/api";
import {
  SavedBundle,
  enqueueAnalyticsEvent,
  flushAnalyticsQueue,
  getFavorites,
  getHistory,
  getSavedBundles,
  saveBundleOffline,
  toggleFavorite,
} from "@/lib/offline";
import AudioPlayer from "@/components/AudioPlayer";
import InteractiveMap from "@/components/InteractiveMap";

export default function HomePage() {
  const [lang, setLang] = useState<Lang>("uz");
  const [isOnline, setIsOnline] = useState(true);

  // Live full-stack state hydrated from /api/v1
  const [places, setPlaces] = useState<PlaceItem[]>(STATIC_PLACES);
  const [routes, setRoutes] = useState<RouteItem[]>(STATIC_ROUTES);
  const [guides, setGuides] = useState<GuideItem[]>(STATIC_GUIDES);

  // Explore state
  const [clusterFilter, setClusterFilter] = useState<string>("all");
  const [kindFilter, setKindFilter] = useState<string>("all");
  const [selectedSlug, setSelectedSlug] = useState<string>(STATIC_PLACES[0].slug);
  const [geofenceAlert, setGeofenceAlert] = useState<PlaceItem | null>(null);
  const [autoPlayTrigger, setAutoPlayTrigger] = useState(false);

  // Favorites, history, offline bundles
  const [favorites, setFavorites] = useState<string[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [savedBundles, setSavedBundles] = useState<Record<string, SavedBundle>>({});
  const [downloadingRoute, setDownloadingRoute] = useState<string | null>(null);

  // AI Guide state
  const [question, setQuestion] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const [aiHistory, setAiHistory] = useState<
    Array<{ q: string; res: AIResponse; mode: "text" | "voice" | "photo"; feedback?: string }>
  >([]);
  const [aiEnabled, setAiEnabled] = useState(true);
  const [aiCostToday, setAiCostToday] = useState(0.18);

  // Guides booking state
  const [guideLangFilter, setGuideLangFilter] = useState<string>("all");
  const [only4x4, setOnly4x4] = useState(false);
  const [bookingGuide, setBookingGuide] = useState<GuideItem | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);
  const [bookingDates, setBookingDates] = useState({
    from: "2026-12-20",
    to: "2026-12-22",
    group: 3,
    notes: "Moynaq & Ancient Khorezm fortresses tour",
  });

  // Auth OTP & CMS modal state
  const [authUser, setAuthUser] = useState<{ email: string; role?: string } | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [otpEmail, setOtpEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpStep, setOtpStep] = useState<"email" | "code">("email");
  const [otpStatus, setOtpStatus] = useState<string | null>(null);

  const [cmsOpen, setCmsOpen] = useState(false);
  const [cmsRole, setCmsRole] = useState<"content_manager" | "editor" | "admin">("editor");
  const [cmsMessage, setCmsMessage] = useState<string | null>(null);

  const t = UI_TEXT[lang];

  useEffect(() => {
    setFavorites(getFavorites());
    setHistory(getHistory());
    setSavedBundles(getSavedBundles());
    setIsOnline(typeof navigator !== "undefined" ? navigator.onLine : true);

    // Load live full-stack data from /api/v1
    fetchPlaces().then(setPlaces);
    fetchRoutes().then(setRoutes);
    fetchGuides().then(setGuides);

    const onOnline = () => {
      setIsOnline(true);
      void flushAnalyticsQueue();
    };
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  const filteredPlaces = places.filter((p) => {
    if (clusterFilter !== "all" && p.cluster_slug !== clusterFilter) return false;
    if (kindFilter !== "all" && p.kind !== kindFilter) return false;
    return true;
  });

  const selectedPlace =
    places.find((p) => p.slug === selectedSlug) || filteredPlaces[0] || places[0];

  async function handleAskAI(mode: "text" | "voice" | "photo", overrideQ?: string) {
    if (!aiEnabled) return;
    const qText = (overrideQ ?? question).trim();
    if (!qText) return;
    setAiLoading(true);
    enqueueAnalyticsEvent("ai_query", { mode, lang, place_id: selectedPlace.id });
    const res = await askAIGuide(qText, lang, selectedPlace.id);
    setAiHistory((prev) => [{ q: qText, res, mode }, ...prev]);
    setAiCostToday((c) => Number((c + 0.006).toFixed(3)));
    setQuestion("");
    setAiLoading(false);
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !aiEnabled) return;
    setAiLoading(true);
    enqueueAnalyticsEvent("ai_query", { mode: "photo", lang, place_id: selectedPlace.id });
    const res = await askAIImage(file, lang, selectedPlace.id, question.trim());
    setAiHistory((prev) => [
      { q: `${file.name}${question ? ` — ${question}` : ""}`, res, mode: "photo" },
      ...prev,
    ]);
    setAiCostToday((c) => Number((c + 0.009).toFixed(3)));
    setQuestion("");
    setAiLoading(false);
    e.target.value = "";
  }

  async function handleVoiceToggle() {
    if (!aiEnabled || lang === "kaa") return;
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      return;
    }
    if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        audioChunksRef.current = [];
        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
        };
        recorder.onstop = async () => {
          stream.getTracks().forEach((tr) => tr.stop());
          const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
          setAiLoading(true);
          enqueueAnalyticsEvent("ai_query", { mode: "voice", lang, place_id: selectedPlace.id });
          const res = await askAIVoice(
            blob,
            lang,
            selectedPlace.id,
            question.trim() || "Savitsky Museum 1966 Nukus"
          );
          setAiHistory((prev) => [
            { q: question.trim() || "Voice question", res, mode: "voice" },
            ...prev,
          ]);
          setAiCostToday((c) => Number((c + 0.008).toFixed(3)));
          setQuestion("");
          setAiLoading(false);
        };
        mediaRecorderRef.current = recorder;
        recorder.start();
        setIsRecording(true);
        return;
      } catch {
        // Fallback when mic permission denied
      }
    }
    await handleAskAI("voice", question || "Savitsky Museum founded 1966");
  }

  function handleDownloadBundle(routeSlug: string, mb: number) {
    setDownloadingRoute(routeSlug);
    enqueueAnalyticsEvent("offline_download_start", { route: routeSlug, lang });
    setTimeout(() => {
      const updated = saveBundleOffline({
        routeSlug,
        lang,
        version: "v2-" + lang,
        totalBytes: Math.round(mb * 1024 * 1024),
        downloadedAt: new Date().toISOString(),
      });
      setSavedBundles({ ...updated });
      setDownloadingRoute(null);
      enqueueAnalyticsEvent("offline_download_finish", { route: routeSlug, lang });
    }, 650);
  }

  function handleTransitionContent(
    placeSlug: string,
    nextStatus: "draft" | "in_review" | "published"
  ) {
    if (nextStatus === "published" && cmsRole === "content_manager") {
      setCmsMessage(
        "CM-04: Content Manager cannot publish directly. Native Speaker Editor or Admin required."
      );
      return;
    }
    setPlaces((prev) =>
      prev.map((p) =>
        p.slug === placeSlug ? { ...p, status: nextStatus, version: p.version + 1 } : p
      )
    );
    setCmsMessage(`${placeSlug} transitioned to ${nextStatus.toUpperCase()} (${cmsRole})`);
  }

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#FAF7F2] text-zinc-900">
      {/* Sticky Editorial Glassmorphic Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#E7DFD3] bg-[#FAF7F2]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <a href="#top" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0F5C6E] text-white shadow-sm">
              <Headphones className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-editorial text-lg font-bold tracking-tight text-zinc-900">
                  {t.brand}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    isOnline
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-amber-50 text-amber-800 border border-amber-200"
                  }`}
                >
                  {isOnline ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                  {isOnline ? t.online : t.offlineMode}
                </span>
              </div>
              <p className="hidden text-[11px] text-zinc-500 md:block">{t.brandTagline}</p>
            </div>
          </a>

          {/* Main Section Nav */}
          <nav className="hidden items-center gap-6 text-sm font-medium text-zinc-600 lg:flex">
            <a href="#about" className="transition hover:text-[#0F5C6E]">
              {t.navHome}
            </a>
            <a href="#explore" className="transition hover:text-[#0F5C6E]">
              {t.navExplore}
            </a>
            <a href="#routes" className="transition hover:text-[#0F5C6E]">
              {t.navRoutes}
            </a>
            <a href="#ai-guide" className="transition hover:text-[#0F5C6E]">
              {t.navAI}
            </a>
            <a href="#guides" className="transition hover:text-[#0F5C6E]">
              {t.navGuides}
            </a>
          </nav>

          {/* Language Switcher + OTP Login + CMS */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-full border border-[#E7DFD3] bg-white p-1 shadow-2xs">
              {(["kaa", "uz", "ru", "en"] as Lang[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`rounded-full px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                    lang === code
                      ? "bg-[#0F5C6E] text-white shadow-xs"
                      : "text-zinc-600 hover:text-zinc-900"
                  }`}
                >
                  {LANG_LABELS[code].short}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E7DFD3] bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition hover:border-[#0F5C6E] hover:text-[#0F5C6E] cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5 text-[#0F5C6E]" />
              {authUser ? authUser.email.split("@")[0] : "OTP"}
            </button>

            <button
              type="button"
              onClick={() => setCmsOpen(true)}
              title={t.cmsTitle}
              className="inline-flex items-center justify-center rounded-full border border-[#E7DFD3] bg-white p-2 text-zinc-600 transition hover:border-[#0F5C6E] hover:text-[#0F5C6E] cursor-pointer"
            >
              <Settings2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* GPS Geofence Non-Intrusive Prompt (AG-05) */}
      {geofenceAlert && (
        <div className="border-b border-[#C2783B]/30 bg-[#FFF7ED] px-4 py-3">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-xs sm:px-6">
            <span className="inline-flex items-center gap-2 font-medium text-[#9A5B25]">
              <MapPin className="h-4 w-4 shrink-0" />
              <strong>{geofenceAlert.titles[lang]}</strong> — {t.geofenceHint}
            </span>
            <div className="flex items-center gap-2">
              <a
                href="#explore"
                onClick={() => {
                  setSelectedSlug(geofenceAlert.slug);
                  setAutoPlayTrigger(true);
                  setGeofenceAlert(null);
                }}
                className="rounded-full bg-[#0F5C6E] px-3.5 py-1.5 font-semibold text-white hover:bg-[#0B4756]"
              >
                {t.geofenceAction}
              </a>
              <button
                type="button"
                onClick={() => setGeofenceAlert(null)}
                className="rounded-full p-1 text-zinc-500 hover:text-zinc-900 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== SECTION 1: EDITORIAL HERO (BOSH BET) ==================== */}
      <section className="relative overflow-hidden border-b border-[#E7DFD3] bg-gradient-to-b from-[#F5EFE6] to-[#FAF7F2]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#0F5C6E]/20 bg-white/80 px-4 py-1.5 text-xs font-semibold text-[#0F5C6E] shadow-2xs">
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
              <a
                href="#explore"
                className="inline-flex items-center gap-2 rounded-full bg-[#0F5C6E] px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#0B4756]"
              >
                <Headphones className="h-4 w-4" />
                {t.heroCtaPrimary}
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                href={`/q/savitsky01?lang=${lang}`}
                className="inline-flex items-center gap-2 rounded-full border border-[#E7DFD3] bg-white px-6 py-3.5 text-sm font-bold text-zinc-800 shadow-2xs transition hover:border-[#0F5C6E] hover:text-[#0F5C6E]"
              >
                <QrCode className="h-4 w-4 text-[#C2783B]" />
                {t.heroCtaSecondary}
              </Link>
            </div>

            {/* Key Product Metrics */}
            <div className="grid grid-cols-2 gap-3 pt-4 sm:grid-cols-4">
              {[
                { val: `${places.length}+`, label: t.statPlaces },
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

          {/* Right Editorial Showcase Card */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-[2rem] border border-[#E7DFD3] bg-white p-3 shadow-xl">
              <div className="relative h-80 overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-teal-900 to-amber-800 sm:h-96">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={STATIC_PLACES[0].image_url}
                  alt={STATIC_PLACES[0].titles[lang]}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-[#0F5C6E] shadow">
                  <QrCode className="h-3.5 w-3.5" />
                  /q/savitsky01
                </div>
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                    {STATIC_PLACES[0].region_name[lang]}
                  </span>
                  <h2 className="font-editorial mt-1 text-2xl font-bold leading-snug">
                    {STATIC_PLACES[0].titles[lang]}
                  </h2>
                  <p className="mt-1.5 text-xs text-white/80 line-clamp-2">
                    {STATIC_PLACES[0].summaries[lang]}
                  </p>
                  <a
                    href="#explore"
                    onClick={() => {
                      setSelectedSlug(STATIC_PLACES[0].slug);
                      setAutoPlayTrigger(true);
                    }}
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-zinc-900 transition hover:bg-[#E6F3F5]"
                  >
                    <Headphones className="h-3.5 w-3.5 text-[#0F5C6E]" />
                    {t.listenNow} · 2:45
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 2: ABOUT & HOW IT WORKS ==================== */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-[#C2783B]">
            {t.aboutBadge}
          </span>
          <h2 className="font-editorial mt-2 text-3xl font-bold text-zinc-900 sm:text-4xl">
            {t.aboutTitle}
          </h2>
          <p className="mt-3 text-base text-zinc-600">{t.aboutSubtitle}</p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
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
              className="rounded-3xl border border-[#E7DFD3] bg-white p-7 shadow-2xs transition hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E6F3F5]">
                  {step.icon}
                </div>
                <span className="font-editorial text-2xl font-bold text-[#E7DFD3]">{step.num}</span>
              </div>
              <h3 className="mt-5 text-lg font-bold text-zinc-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">{step.desc}</p>
            </div>
          ))}
        </div>

        {/* Mission / Startup Vision Banner */}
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
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-300 mt-0.5" />
                  <span>{pt}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 3: EXPLORE, MAP & STUDIO AUDIO PLAYER ==================== */}
      <section id="explore" className="border-t border-[#E7DFD3] bg-[#F5EFE6]/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-editorial text-3xl font-bold text-zinc-900 sm:text-4xl">
                {t.exploreTitle}
              </h2>
              <p className="mt-2 text-sm text-zinc-600">{t.exploreSubtitle}</p>
            </div>

            {/* Clean Filters */}
            <div className="flex flex-wrap gap-2">
              <select
                value={clusterFilter}
                onChange={(e) => setClusterFilter(e.target.value)}
                className="rounded-full border border-[#E7DFD3] bg-white px-4 py-2 text-xs font-semibold text-zinc-800 shadow-2xs"
              >
                <option value="all">{t.allClusters}</option>
                <option value="nukus">Nukus & Mizdakhan</option>
                <option value="aral">Moynaq & Aral Sea</option>
                <option value="khorezm-fortresses">Ancient Khorezm Fortresses</option>
                <option value="uzbekistan-silk-road">Uzbekistan Silk Road</option>
              </select>

              <select
                value={kindFilter}
                onChange={(e) => setKindFilter(e.target.value)}
                className="rounded-full border border-[#E7DFD3] bg-white px-4 py-2 text-xs font-semibold text-zinc-800 shadow-2xs"
              >
                <option value="all">{t.allKinds}</option>
                <option value="museum">{t.kindMuseum}</option>
                <option value="fortress">{t.kindFortress}</option>
                <option value="monument">{t.kindMonument}</option>
                <option value="city">{t.kindCity}</option>
              </select>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left: Clean Map + Editorial Place Cards */}
            <div className="space-y-5 lg:col-span-5">
              <InteractiveMap
                places={filteredPlaces}
                selectedSlug={selectedPlace.slug}
                lang={lang}
                onSelect={(slug) => {
                  setSelectedSlug(slug);
                  setAutoPlayTrigger(false);
                }}
                onSimulateGeofence={(place) => setGeofenceAlert(place)}
              />

              <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
                {filteredPlaces.map((p, idx) => {
                  const isSel = p.slug === selectedPlace.slug;
                  const isFav = favorites.includes(p.slug);
                  return (
                    <div
                      key={p.slug}
                      onClick={() => {
                        setSelectedSlug(p.slug);
                        setAutoPlayTrigger(false);
                      }}
                      className={`group flex cursor-pointer items-center gap-4 rounded-2xl border p-3 transition ${
                        isSel
                          ? "border-[#0F5C6E] bg-white shadow-md ring-1 ring-[#0F5C6E]/20"
                          : "border-[#E7DFD3] bg-white/85 hover:border-[#0F5C6E]/40 hover:bg-white"
                      }`}
                    >
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-zinc-200">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.image_url}
                          alt={p.titles[lang]}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                        <span className="absolute top-1.5 left-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#0F5C6E] text-[10px] font-bold text-white shadow">
                          {idx + 1}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-semibold text-[#C2783B]">
                          {p.region_name[lang]}
                        </div>
                        <h3 className="truncate text-sm font-bold text-zinc-900">
                          {p.titles[lang]}
                        </h3>
                        <p className="mt-0.5 line-clamp-1 text-xs text-zinc-500">
                          {p.summaries[lang]}
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <Link
                            href={`/q/${p.qr_hash}?lang=${lang}`}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 rounded-full bg-[#E6F3F5] px-2.5 py-0.5 text-[11px] font-bold text-[#0F5C6E] hover:bg-[#0F5C6E] hover:text-white"
                          >
                            <QrCode className="h-3 w-3" />
                            QR
                          </Link>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setFavorites(toggleFavorite(p.slug));
                            }}
                            className="inline-flex items-center gap-1 rounded-full border border-[#E7DFD3] px-2 py-0.5 text-[11px] text-zinc-600 hover:border-rose-300 hover:text-rose-600 cursor-pointer"
                          >
                            <Heart
                              className={`h-3 w-3 ${isFav ? "fill-rose-500 text-rose-500" : ""}`}
                            />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Studio Audio Player */}
            <div className="lg:col-span-7">
              <div className="lg:sticky lg:top-24 space-y-3">
                <AudioPlayer place={selectedPlace} lang={lang} autoStart={autoPlayTrigger} />
                <div className="flex flex-wrap items-center justify-between gap-2 px-2 text-xs text-zinc-500">
                  <span>
                    {t.favorite}: {favorites.length ? favorites.join(", ") : "—"}
                  </span>
                  <span>
                    {t.history}: {history.length ? history.slice(0, 3).join(", ") : "—"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 4: ROUTES & OFFLINE BUNDLES ==================== */}
      <section id="routes" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-editorial text-3xl font-bold text-zinc-900 sm:text-4xl">
              {t.routesTitle}
            </h2>
            <p className="mt-2 text-sm text-zinc-600">{t.routesSubtitle}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E7DFD3] bg-white px-4 py-2 text-xs font-medium text-zinc-600">
            <Route className="h-4 w-4 text-[#0F5C6E]" />
            {t.bundleSizeLimit}
          </span>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {routes.map((r) => {
            const key = `${r.slug}:${lang}`;
            const saved = savedBundles[key];
            const isDownloading = downloadingRoute === r.slug;
            return (
              <div
                key={r.slug}
                className="flex flex-col overflow-hidden rounded-3xl border border-[#E7DFD3] bg-white shadow-2xs transition hover:shadow-md"
              >
                <div className="relative h-44 w-full bg-zinc-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={r.image_url}
                    alt={r.names[lang]}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs font-semibold text-white">
                    <span>{r.length_km} km</span>
                    <span>{Math.round(r.duration_min / 60)} h</span>
                    <span className="rounded-full bg-white/20 px-2.5 py-0.5 backdrop-blur">
                      {r.bundle_mb} MB
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="font-editorial text-xl font-bold text-zinc-900">
                      {r.names[lang]}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-600">
                      {r.descriptions[lang]}
                    </p>
                    <div className="mt-4 space-y-1.5">
                      {r.place_slugs.map((slug, idx) => {
                        const pl = places.find((p) => p.slug === slug);
                        return (
                          <a
                            key={slug}
                            href="#explore"
                            onClick={() => setSelectedSlug(slug)}
                            className="flex items-center gap-2 rounded-xl bg-[#FAF7F2] px-3 py-2 text-xs font-medium text-zinc-800 transition hover:bg-[#E6F3F5] hover:text-[#0F5C6E]"
                          >
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0F5C6E]/10 text-[10px] font-bold text-[#0F5C6E]">
                              {idx + 1}
                            </span>
                            <span className="truncate">{pl ? pl.titles[lang] : slug}</span>
                          </a>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E7DFD3]">
                    {saved ? (
                      <div className="flex items-center justify-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 py-2.5 text-xs font-bold text-emerald-800">
                        <CheckCircle2 className="h-4 w-4" />
                        {t.bundleDownloaded} ({r.bundle_mb} MB)
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isDownloading}
                        onClick={() => handleDownloadBundle(r.slug, r.bundle_mb)}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F5C6E] py-2.5 text-xs font-bold text-white transition hover:bg-[#0B4756] disabled:opacity-50 cursor-pointer"
                      >
                        <Download className="h-4 w-4" />
                        {isDownloading ? "Downloading..." : `${t.downloadBundle} (${r.bundle_mb} MB)`}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ==================== SECTION 5: GROUNDED AI GUIDE ==================== */}
      <section id="ai-guide" className="border-t border-[#E7DFD3] bg-[#F5EFE6]/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-[#E7DFD3] bg-white p-6 shadow-sm">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F3F5] px-3 py-1 text-xs font-bold text-[#0F5C6E]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Grounded RAG · Zero Hallucination
                </div>
                <h2 className="font-editorial mt-3 text-3xl font-bold text-zinc-900">
                  {t.aiTitle}
                </h2>
                <p className="mt-2 text-sm text-zinc-600">{t.aiSub}</p>

                {!isOnline && (
                  <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                    {t.aiOfflineNotice}
                  </div>
                )}

                {!aiEnabled && (
                  <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                    AI Kill Switch active (AD-04). Audio Guide & Guides remain online.
                  </div>
                )}

                <div className="mt-5 space-y-3">
                  <textarea
                    rows={3}
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder={t.aiPlaceholder}
                    className="w-full rounded-2xl border border-[#E7DFD3] bg-[#FAF7F2] p-3.5 text-sm text-zinc-900 placeholder-zinc-400 focus:border-[#0F5C6E] focus:bg-white focus:outline-none"
                  />

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={aiLoading || !aiEnabled}
                      onClick={() => void handleAskAI("text")}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#0F5C6E] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#0B4756] disabled:opacity-50 cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {t.aiAsk}
                    </button>

                    <button
                      type="button"
                      disabled={aiLoading || !aiEnabled || lang === "kaa"}
                      onClick={() => void handleVoiceToggle()}
                      title={
                        lang === "kaa"
                          ? "Voice disabled for Karakalpak (kaa) until spike >= 4.0 (R1)"
                          : "Push-to-talk voice query"
                      }
                      className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-bold disabled:opacity-40 cursor-pointer ${
                        isRecording
                          ? "border-rose-400 bg-rose-50 text-rose-700 animate-pulse"
                          : "border-[#E7DFD3] bg-white text-zinc-700 hover:border-[#0F5C6E]"
                      }`}
                    >
                      {isRecording ? <Square className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                      {isRecording ? "Stop" : t.aiVoiceBtn}
                    </button>

                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={(e) => void handlePhotoUpload(e)}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={aiLoading || !aiEnabled}
                      onClick={() => photoInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#C2783B]/40 bg-[#C2783B]/10 px-4 py-2.5 text-xs font-bold text-[#9A5B25] hover:bg-[#C2783B]/20 disabled:opacity-40 cursor-pointer"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      {t.aiPhotoBtn}
                    </button>
                  </div>
                </div>

                {/* Quick Example Chips */}
                <div className="mt-5 border-t border-[#E7DFD3] pt-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    Try Verified vs Out-of-Base Queries
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void handleAskAI("text", "Savitsky Museum 1966 Igor Savitsky Nukus")
                      }
                      className="rounded-full bg-[#FAF7F2] border border-[#E7DFD3] px-3 py-1.5 text-xs font-medium text-zinc-700 hover:border-[#0F5C6E] hover:text-[#0F5C6E] cursor-pointer"
                    >
                      Savitsky Museum (1966)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void handleAskAI("text", "Why did the Aral Sea shrink near Moynaq?")
                      }
                      className="rounded-full bg-[#FAF7F2] border border-[#E7DFD3] px-3 py-1.5 text-xs font-medium text-zinc-700 hover:border-[#0F5C6E] hover:text-[#0F5C6E] cursor-pointer"
                    >
                      Aral Sea & Moynaq
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void handleAskAI("text", "What is the capital of Australia?")
                      }
                      className="rounded-full bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100 cursor-pointer"
                    >
                      Out-of-base refusal test
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: AI Response Stream */}
            <div className="space-y-4 lg:col-span-7">
              {aiHistory.length === 0 ? (
                <div className="flex h-full min-h-64 flex-col items-center justify-center rounded-3xl border border-dashed border-[#D7CBB8] bg-white/60 p-10 text-center">
                  <Sparkles className="h-8 w-8 text-[#0F5C6E]/60" />
                  <h3 className="mt-3 text-base font-bold text-zinc-800">{t.aiTitle}</h3>
                  <p className="mt-1 max-w-md text-xs leading-relaxed text-zinc-500">{t.aiSub}</p>
                </div>
              ) : (
                aiHistory.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-3xl border border-[#E7DFD3] bg-white p-6 shadow-2xs space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#0F5C6E]">Q: {item.q}</span>
                      <span className="rounded-full bg-[#FAF7F2] border border-[#E7DFD3] px-2.5 py-0.5 text-[11px] font-medium text-zinc-600">
                        {t.aiBadge}
                      </span>
                    </div>

                    <p className="text-sm leading-relaxed text-zinc-800">{item.res.answer}</p>

                    {item.res.exif_stripped && (
                      <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-900">
                        Privacy (NF-09): EXIF & GPS stripped · Photo auto-deletes in 24h
                      </div>
                    )}

                    {item.res.citations.length > 0 ? (
                      <div className="rounded-2xl bg-[#E6F3F5]/60 p-3.5 text-xs">
                        <div className="font-bold text-[#0F5C6E]">
                          Verified Museum Citation (Groundedness ≥ 95%)
                        </div>
                        {item.res.citations.map((c, i) => (
                          <div key={i} className="mt-1 text-zinc-600">
                            • {c.source_title} (relevance: {c.score})
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-xs font-medium text-amber-900">
                        AI-06 Safe Refusal: No verified fragment found in the museum knowledge base.
                      </div>
                    )}

                    <div className="flex items-center justify-between border-t border-[#E7DFD3] pt-3 text-xs">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const copy = [...aiHistory];
                            copy[idx].feedback = "helpful";
                            setAiHistory(copy);
                            void sendAIFeedback(item.res.message_id, "helpful");
                          }}
                          className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 cursor-pointer ${
                            item.feedback === "helpful"
                              ? "border-emerald-400 bg-emerald-50 text-emerald-700"
                              : "border-[#E7DFD3] text-zinc-600"
                          }`}
                        >
                          <ThumbsUp className="h-3 w-3" />
                          {t.aiHelpful}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const copy = [...aiHistory];
                            copy[idx].feedback = "not_helpful";
                            setAiHistory(copy);
                            void sendAIFeedback(item.res.message_id, "not_helpful");
                          }}
                          className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 cursor-pointer ${
                            item.feedback === "not_helpful"
                              ? "border-rose-400 bg-rose-50 text-rose-700"
                              : "border-[#E7DFD3] text-zinc-600"
                          }`}
                        >
                          <ThumbsDown className="h-3 w-3" />
                          {t.aiNotHelpful}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const copy = [...aiHistory];
                            copy[idx].feedback = "reported";
                            setAiHistory(copy);
                            void sendAIFeedback(item.res.message_id, "error");
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-[#E7DFD3] px-3 py-1 text-zinc-500 hover:text-amber-700 cursor-pointer"
                        >
                          <Flag className="h-3 w-3" />
                          {t.aiReportError}
                        </button>
                      </div>
                      <span className="text-zinc-400">Left today: {item.res.remaining_today}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 6: VERIFIED LOCAL GUIDES ==================== */}
      <section id="guides" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-editorial text-3xl font-bold text-zinc-900 sm:text-4xl">
              {t.guidesTitle}
            </h2>
            <p className="mt-2 text-sm text-zinc-600">{t.guidesSub}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={guideLangFilter}
              onChange={(e) => setGuideLangFilter(e.target.value)}
              className="rounded-full border border-[#E7DFD3] bg-white px-4 py-2 text-xs font-semibold text-zinc-800"
            >
              <option value="all">All Languages (KAA / UZ / RU / EN)</option>
              <option value="kaa">Qaraqalpaqsha (KAA)</option>
              <option value="uz">O‘zbekcha (UZ)</option>
              <option value="ru">Русский (RU)</option>
              <option value="en">English (EN)</option>
            </select>
            <label className="inline-flex items-center gap-2 rounded-full border border-[#E7DFD3] bg-white px-4 py-2 text-xs font-semibold text-zinc-800 cursor-pointer">
              <input
                type="checkbox"
                checked={only4x4}
                onChange={(e) => setOnly4x4(e.target.checked)}
                className="accent-[#0F5C6E]"
              />
              <Truck className="h-3.5 w-3.5 text-[#C2783B]" />
              {t.filter4x4}
            </label>
          </div>
        </div>

        {bookingSuccess && (
          <div className="mt-6 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            {bookingSuccess} · {t.timer24h}
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {guides
            .filter((g) => g.status === "approved")
            .filter((g) =>
              guideLangFilter === "all" ? true : g.languages.includes(guideLangFilter as Lang)
            )
            .filter((g) => (only4x4 ? g.has_4x4 : true))
            .map((g) => (
              <div
                key={g.id}
                className="flex flex-col justify-between rounded-3xl border border-[#E7DFD3] bg-white p-6 shadow-2xs transition hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-bold text-white ${g.avatar_color}`}
                      >
                        {g.avatar_initials}
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-zinc-900">{g.display_name}</h3>
                        <p className="text-xs text-zinc-500">{g.city}</p>
                      </div>
                    </div>
                    <div className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">
                      <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                      {g.rating} ({g.reviews_count})
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-zinc-600">{g.bio[lang]}</p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                      <UserCheck className="h-3 w-3" />
                      Verified
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF7F2] border border-[#E7DFD3] px-2.5 py-1 text-[11px] font-medium text-zinc-700">
                      <Truck className="h-3 w-3 text-[#C2783B]" />
                      {g.vehicle}
                    </span>
                    {g.languages.map((l) => (
                      <span
                        key={l}
                        className="rounded-full bg-[#E6F3F5] px-2.5 py-1 text-[11px] font-bold uppercase text-[#0F5C6E]"
                      >
                        {l}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#E7DFD3] pt-4">
                  <div>
                    <span className="text-lg font-extrabold text-zinc-900">${g.price_from_usd}</span>
                    <span className="text-xs text-zinc-500"> / day</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBookingGuide(g)}
                    className="rounded-full bg-[#0F5C6E] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#0B4756] cursor-pointer"
                  >
                    {t.bookGuide}
                  </button>
                </div>
              </div>
            ))}
        </div>
      </section>

      {/* ==================== EDITORIAL FOOTER ==================== */}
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
                <Link href={`/q/savitsky01?lang=${lang}`} className="hover:text-[#0F5C6E]">
                  1-Tap QR Audio Demo
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCmsOpen(true)}
                  className="hover:text-[#0F5C6E] cursor-pointer"
                >
                  {t.cmsTitle}
                </button>
              </li>
              <li>Full-Stack API: /api/v1/places · /ai/chat</li>
            </ul>
          </div>
        </div>
      </footer>

      {/* ==================== GUIDE BOOKING MODAL ==================== */}
      {bookingGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-[#E7DFD3] bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-xl font-bold text-zinc-900">
                {bookingGuide.display_name}
              </h3>
              <button
                type="button"
                onClick={() => setBookingGuide(null)}
                className="rounded-full p-1 text-zinc-400 hover:text-zinc-900 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold text-zinc-600">Date from</label>
                <input
                  type="date"
                  value={bookingDates.from}
                  onChange={(e) => setBookingDates({ ...bookingDates, from: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] p-2.5 text-zinc-900"
                />
              </div>
              <div>
                <label className="font-semibold text-zinc-600">Date to</label>
                <input
                  type="date"
                  value={bookingDates.to}
                  onChange={(e) => setBookingDates({ ...bookingDates, to: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] p-2.5 text-zinc-900"
                />
              </div>
            </div>
            <div className="text-xs">
              <label className="font-semibold text-zinc-600">Group size</label>
              <input
                type="number"
                min={1}
                max={40}
                value={bookingDates.group}
                onChange={(e) =>
                  setBookingDates({ ...bookingDates, group: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] p-2.5 text-zinc-900"
              />
            </div>
            <div className="text-xs">
              <label className="font-semibold text-zinc-600">Route & Notes</label>
              <textarea
                rows={2}
                value={bookingDates.notes}
                onChange={(e) => setBookingDates({ ...bookingDates, notes: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] p-2.5 text-zinc-900"
              />
            </div>
            <p className="text-xs text-[#9A5B25]">{t.timer24h}</p>
            <button
              type="button"
              onClick={async () => {
                enqueueAnalyticsEvent("request_sent", { guide_id: bookingGuide.id });
                await sendGuideRequest(bookingGuide.id, {
                  date_from: bookingDates.from,
                  date_to: bookingDates.to,
                  group_size: bookingDates.group,
                  notes: bookingDates.notes,
                });
                setBookingSuccess(
                  `${t.requestSent} (${bookingGuide.display_name}, ${bookingDates.from} → ${bookingDates.to})`
                );
                setBookingGuide(null);
              }}
              className="w-full rounded-full bg-[#0F5C6E] py-3 text-xs font-bold text-white hover:bg-[#0B4756] cursor-pointer"
            >
              Confirm & Notify Guide (Telegram + Email)
            </button>
          </div>
        </div>
      )}

      {/* ==================== OTP AUTH MODAL ==================== */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-3xl border border-[#E7DFD3] bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-xl font-bold text-zinc-900">Passwordless OTP</h3>
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                className="rounded-full p-1 text-zinc-400 hover:text-zinc-900 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-zinc-500">
              Sign in with email code to unlock 30 AI requests/day and saved trip preferences.
            </p>
            {otpStatus && (
              <div className="rounded-xl bg-[#E6F3F5] p-3 text-xs font-medium text-[#0F5C6E]">
                {otpStatus}
              </div>
            )}
            {otpStep === "email" ? (
              <div className="space-y-3">
                <input
                  type="email"
                  value={otpEmail}
                  onChange={(e) => setOtpEmail(e.target.value)}
                  placeholder="traveler@example.com"
                  className="w-full rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] p-3 text-sm text-zinc-900"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!otpEmail.includes("@")) return;
                    const res = await requestOtp(otpEmail.trim());
                    if (res.ok) {
                      setOtpStep("code");
                      setOtpStatus(
                        res.demo_hint
                          ? `Code sent! Demo code: ${res.demo_hint}`
                          : "OTP code sent to your email."
                      );
                    } else {
                      setOtpStatus(res.detail || "Failed");
                    }
                  }}
                  className="w-full rounded-full bg-[#0F5C6E] py-3 text-xs font-bold text-white hover:bg-[#0B4756] cursor-pointer"
                >
                  Send 6-Digit Code
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <input
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="123456"
                  className="w-full rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] p-3 text-center font-mono text-lg tracking-widest text-zinc-900"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const res = await verifyOtp(otpEmail.trim(), otpCode.trim());
                    if (res.ok && res.email) {
                      setAuthUser({ email: res.email, role: res.role });
                      setAuthModalOpen(false);
                      setOtpStatus(null);
                      setOtpStep("email");
                      setOtpCode("");
                    } else {
                      setOtpStatus(res.detail || "Invalid code");
                    }
                  }}
                  className="w-full rounded-full bg-[#0F5C6E] py-3 text-xs font-bold text-white hover:bg-[#0B4756] cursor-pointer"
                >
                  Verify & Sign In
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== EDITORIAL CMS & ADMIN MODAL ==================== */}
      {cmsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="max-h-[85vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#E7DFD3] bg-white p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-[#E7DFD3] pb-4">
              <div>
                <h3 className="font-editorial text-2xl font-bold text-zinc-900">{t.cmsTitle}</h3>
                <p className="text-xs text-zinc-500">
                  Two-step editorial workflow (CM-04), AI budget monitor (AD-03), Kill Switch (AD-04)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCmsOpen(false)}
                className="rounded-full p-2 text-zinc-500 hover:bg-zinc-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#E7DFD3] bg-[#FAF7F2] p-4">
                <div className="text-xs text-zinc-500">Published Tracks (4 Langs)</div>
                <div className="mt-1 text-2xl font-bold text-[#0F5C6E]">
                  {places.length * 4} / {places.length * 4}
                </div>
              </div>
              <div className="rounded-2xl border border-[#E7DFD3] bg-[#FAF7F2] p-4">
                <div className="text-xs text-zinc-500">AI Spend Today (Cap $10)</div>
                <div className="mt-1 text-2xl font-bold text-[#C2783B]">${aiCostToday}</div>
              </div>
              <div className="flex flex-col justify-between rounded-2xl border border-[#E7DFD3] bg-[#FAF7F2] p-4">
                <div className="text-xs text-zinc-500">Emergency AI Kill Switch</div>
                <button
                  type="button"
                  onClick={() => setAiEnabled((v) => !v)}
                  className={`mt-2 rounded-full px-3 py-1.5 text-xs font-bold cursor-pointer ${
                    aiEnabled
                      ? "bg-rose-100 text-rose-800 border border-rose-200"
                      : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                  }`}
                >
                  {aiEnabled ? "Disable AI" : "Re-enable AI"}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-zinc-600">RBAC Role:</span>
              {(["content_manager", "editor", "admin"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setCmsRole(r)}
                  className={`rounded-full px-3 py-1 font-bold cursor-pointer ${
                    cmsRole === r ? "bg-[#0F5C6E] text-white" : "bg-[#FAF7F2] text-zinc-600"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            {cmsMessage && (
              <div className="rounded-xl bg-[#E6F3F5] p-3 text-xs font-semibold text-[#0F5C6E]">
                {cmsMessage}
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E7DFD3] text-zinc-500">
                  <tr>
                    <th className="py-2 pr-3">Site</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7DFD3]">
                  {places.map((p) => (
                    <tr key={p.slug}>
                      <td className="py-3 pr-3 font-semibold text-zinc-900">{p.titles[lang]}</td>
                      <td className="py-3 pr-3">
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold uppercase text-emerald-700">
                          {p.status} v{p.version}
                        </span>
                      </td>
                      <td className="py-3 space-x-2">
                        <button
                          type="button"
                          onClick={() => handleTransitionContent(p.slug, "in_review")}
                          className="rounded-full bg-amber-50 px-2.5 py-1 font-semibold text-amber-800 cursor-pointer"
                        >
                          In Review
                        </button>
                        <button
                          type="button"
                          onClick={() => handleTransitionContent(p.slug, "published")}
                          className="rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-800 cursor-pointer"
                        >
                          Publish
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
