"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, MapPin, QrCode, X } from "lucide-react";
import { UI_TEXT } from "@/i18n/messages";
import { PlaceItem, STATIC_PLACES, fetchPlaces } from "@/lib/api";
import { getFavorites, getHistory, toggleFavorite } from "@/lib/offline";
import { useApp } from "@/components/AppProvider";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import AudioPlayer from "@/components/AudioPlayer";
import InteractiveMap from "@/components/InteractiveMap";

export default function ExplorePage() {
  const { lang } = useApp();
  const t = UI_TEXT[lang];

  const [places, setPlaces] = useState<PlaceItem[]>(STATIC_PLACES);
  const [clusterFilter, setClusterFilter] = useState<string>("all");
  const [kindFilter, setKindFilter] = useState<string>("all");
  const [selectedSlug, setSelectedSlug] = useState<string>(STATIC_PLACES[0].slug);
  const [geofenceAlert, setGeofenceAlert] = useState<PlaceItem | null>(null);
  const [autoPlayTrigger, setAutoPlayTrigger] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [history, setHistory] = useState<string[]>([]);

  useEffect(() => {
    setFavorites(getFavorites());
    setHistory(getHistory());
    fetchPlaces().then(setPlaces);
  }, []);

  const filteredPlaces = places.filter((p) => {
    if (clusterFilter !== "all" && p.cluster_slug !== clusterFilter) return false;
    if (kindFilter !== "all" && p.kind !== kindFilter) return false;
    return true;
  });

  const selectedPlace =
    places.find((p) => p.slug === selectedSlug) || filteredPlaces[0] || places[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <SiteHeader />

      {geofenceAlert && (
        <div className="border-b border-[#C2783B]/30 bg-[#FFF7ED] px-4 py-3">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-xs sm:px-6">
            <span className="inline-flex items-center gap-2 font-medium text-[#9A5B25]">
              <MapPin className="h-4 w-4 shrink-0" />
              <strong>{geofenceAlert.titles[lang]}</strong> — {t.geofenceHint}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedSlug(geofenceAlert.slug);
                  setAutoPlayTrigger(true);
                  setGeofenceAlert(null);
                }}
                className="rounded-full bg-[#0F5C6E] px-3.5 py-1.5 font-semibold text-white cursor-pointer"
              >
                {t.geofenceAction}
              </button>
              <button
                type="button"
                onClick={() => setGeofenceAlert(null)}
                className="rounded-full p-1 text-zinc-500 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#C2783B]">
              {t.navExplore}
            </span>
            <h1 className="font-editorial mt-1 text-3xl font-bold text-zinc-900 sm:text-4xl">
              {t.exploreTitle}
            </h1>
            <p className="mt-2 text-sm text-zinc-600">{t.exploreSubtitle}</p>
          </div>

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

            <div className="space-y-3">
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
                          className="inline-flex items-center gap-1 rounded-full border border-[#E7DFD3] px-2 py-0.5 text-[11px] text-zinc-600 cursor-pointer"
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
      </main>

      <SiteFooter />
    </div>
  );
}
