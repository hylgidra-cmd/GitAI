"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Clock, Download, Route } from "lucide-react";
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
import SectionTemplate from "@/components/templates/SectionTemplate";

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
    <SectionTemplate title={t.navRoutes} subtitle={t.bundleSizeLimit}>
      <div className="space-y-6">
        {routes.map((r, routeIdx) => {
          const key = `${r.slug}:${lang}`;
          const saved = savedBundles[key];
          const isDownloading = downloadingRoute === r.slug;
          return (
            <div
              key={r.slug}
              className="grid grid-cols-1 overflow-hidden rounded-3xl border border-[#EAE4DA] bg-white shadow-sm lg:grid-cols-12"
            >
              {/* Left Full-Bleed Image with Frosted Number Badge */}
              <div className="relative min-h-60 bg-[#102320] lg:col-span-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={r.image_url}
                  alt={r.names[lang]}
                  className="h-full w-full object-cover"
                />
                <span className="absolute top-4 left-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/35 font-mono text-sm font-bold text-white backdrop-blur-md">
                  0{routeIdx + 1}
                </span>
              </div>

              {/* Right Content Panel */}
              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-zinc-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Route className="h-3.5 w-3.5 text-[#F16A28]" />
                      {r.length_km} km
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#F16A28]" />
                      {r.duration_min} min
                    </span>
                    <span className="text-zinc-400">· {r.bundle_mb} MB</span>
                  </div>

                  <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#102320]">
                    {r.names[lang]}
                  </h2>
                  <p className="mt-1.5 text-sm text-zinc-500">{r.descriptions[lang]}</p>

                  {/* Numbered Stops List */}
                  <div className="mt-5 divide-y divide-[#F0ECE4] border-t border-[#F0ECE4]">
                    {r.place_slugs.map((slug, idx) => {
                      const pl = places.find((p) => p.slug === slug);
                      return (
                        <Link
                          key={slug}
                          href={pl ? `/q/${pl.qr_hash}?lang=${lang}` : "/explore"}
                          className="group flex items-center justify-between py-3 text-xs font-semibold text-[#102320] transition hover:text-[#F16A28]"
                        >
                          <div className="flex items-center gap-3">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FFF2EA] text-[11px] font-bold text-[#F16A28]">
                              {idx + 1}
                            </span>
                            <span>{pl ? pl.titles[lang] : slug}</span>
                          </div>
                          <ArrowUpRight className="h-4 w-4 text-[#F16A28] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6">
                  {saved ? (
                    <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-xs font-bold text-emerald-800">
                      <CheckCircle2 className="h-4 w-4" />
                      {t.bundleDownloaded} ({r.bundle_mb} MB)
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={isDownloading}
                      onClick={() => handleDownloadBundle(r.slug, r.bundle_mb)}
                      className="inline-flex items-center gap-2 rounded-full bg-[#102320] px-6 py-3 text-xs font-bold text-white transition hover:bg-[#F16A28] disabled:opacity-50 cursor-pointer"
                    >
                      <Download className="h-4 w-4" />
                      {isDownloading ? "Downloading..." : t.downloadBundle}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </SectionTemplate>
  );
}
