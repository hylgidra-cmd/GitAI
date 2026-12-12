"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Download, Route } from "lucide-react";
import { UI_TEXT } from "@/i18n/messages";
import {
  PlaceItem,
  RouteItem,
  STATIC_PLACES,
  STATIC_ROUTES,
  fetchPlaces,
  fetchRoutes,
} from "@/lib/api";
import {
  SavedBundle,
  enqueueAnalyticsEvent,
  getSavedBundles,
  saveBundleOffline,
} from "@/lib/offline";
import { useApp } from "@/components/AppProvider";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export default function RoutesPage() {
  const { lang } = useApp();
  const t = UI_TEXT[lang];

  const [routes, setRoutes] = useState<RouteItem[]>(STATIC_ROUTES);
  const [places, setPlaces] = useState<PlaceItem[]>(STATIC_PLACES);
  const [savedBundles, setSavedBundles] = useState<Record<string, SavedBundle>>({});
  const [downloadingRoute, setDownloadingRoute] = useState<string | null>(null);

  useEffect(() => {
    setSavedBundles(getSavedBundles());
    fetchRoutes().then(setRoutes);
    fetchPlaces().then(setPlaces);
  }, []);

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

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <SiteHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#C2783B]">
              {t.navRoutes}
            </span>
            <h1 className="font-editorial mt-1 text-3xl font-bold text-zinc-900 sm:text-4xl">
              {t.routesTitle}
            </h1>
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
                <div className="relative h-48 w-full bg-zinc-200">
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
                    <h2 className="font-editorial text-xl font-bold text-zinc-900">
                      {r.names[lang]}
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-600">
                      {r.descriptions[lang]}
                    </p>
                    <div className="mt-4 space-y-1.5">
                      {r.place_slugs.map((slug, idx) => {
                        const pl = places.find((p) => p.slug === slug);
                        return (
                          <Link
                            key={slug}
                            href={pl ? `/q/${pl.qr_hash}?lang=${lang}` : "/explore"}
                            className="flex items-center gap-2 rounded-xl bg-[#FAF7F2] px-3 py-2 text-xs font-medium text-zinc-800 transition hover:bg-[#E6F3F5] hover:text-[#0F5C6E]"
                          >
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0F5C6E]/10 text-[10px] font-bold text-[#0F5C6E]">
                              {idx + 1}
                            </span>
                            <span className="truncate">{pl ? pl.titles[lang] : slug}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-5 border-t border-[#E7DFD3] pt-4">
                    {saved ? (
                      <div className="flex items-center justify-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 py-2.5 text-xs font-bold text-emerald-800">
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
                        {isDownloading
                          ? "Downloading..."
                          : `${t.downloadBundle} (${r.bundle_mb} MB)`}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
