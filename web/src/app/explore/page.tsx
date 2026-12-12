"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, MapPin, QrCode, Search, X } from "lucide-react";
import { UI_TEXT } from "@/i18n/messages";
import { PlaceItem, STATIC_PLACES, fetchPlaces } from "@/lib/api";
import { getFavorites, toggleFavorite } from "@/lib/offline";
import { useApp } from "@/components/AppProvider";
import SectionTemplate from "@/components/templates/SectionTemplate";
import AudioPlayer from "@/components/AudioPlayer";
import InteractiveMap from "@/components/InteractiveMap";

export default function ExplorePage() {
  const { lang } = useApp();
  const t = UI_TEXT[lang];

  const [places, setPlaces] = useState<PlaceItem[]>(STATIC_PLACES);
  const [searchQuery, setSearchQuery] = useState("");
  const [clusterFilter, setClusterFilter] = useState<string>("all");
  const [kindFilter, setKindFilter] = useState<string>("all");
  const [selectedSlug, setSelectedSlug] = useState<string>(STATIC_PLACES[0].slug);
  const [geofenceAlert, setGeofenceAlert] = useState<PlaceItem | null>(null);
  const [autoPlayTrigger, setAutoPlayTrigger] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    setFavorites(getFavorites());
    fetchPlaces().then(setPlaces);
  }, []);

  const filteredPlaces = places.filter((p) => {
    if (clusterFilter !== "all" && p.cluster_slug !== clusterFilter) return false;
    if (kindFilter !== "all" && p.kind !== kindFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = `${p.titles[lang]} ${p.region_name[lang]} ${p.slug}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const selectedPlace =
    filteredPlaces.find((p) => p.slug === selectedSlug) || filteredPlaces[0] || places[0];

  return (
    <SectionTemplate
      title={t.navExplore}
      topBanner={
        geofenceAlert && (
          <div className="border-b border-[#F16A28]/30 bg-[#FFF2EA] px-4 py-3">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-xs sm:px-6">
              <span className="inline-flex items-center gap-2 font-medium text-[#102320]">
                <MapPin className="h-4 w-4 text-[#F16A28]" />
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
                  className="rounded-full bg-[#F16A28] px-4 py-1.5 font-bold text-white cursor-pointer"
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
        )
      }
      actions={
        <>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Nom yoki hudud bo‘yicha"
              className="w-52 rounded-full border border-[#EAE4DA] bg-white py-2 pr-4 pl-9 text-xs text-zinc-800 placeholder-zinc-400 focus:border-[#102320] focus:outline-none"
            />
          </div>

          <select
            value={clusterFilter}
            onChange={(e) => setClusterFilter(e.target.value)}
            className="rounded-full border border-[#EAE4DA] bg-white px-4 py-2 text-xs font-semibold text-zinc-800"
          >
            <option value="all">{t.allClusters}</option>
            <option value="nukus">Nukus & Mizdakhan</option>
            <option value="aral">Moynaq & Aral Sea</option>
            <option value="khorezm-fortresses">Ancient Khorezm</option>
            <option value="uzbekistan-silk-road">Samarkand</option>
          </select>

          <select
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value)}
            className="rounded-full border border-[#EAE4DA] bg-white px-4 py-2 text-xs font-semibold text-zinc-800"
          >
            <option value="all">{t.allKinds}</option>
            <option value="museum">{t.kindMuseum}</option>
            <option value="fortress">{t.kindFortress}</option>
            <option value="monument">{t.kindMonument}</option>
            <option value="city">{t.kindCity}</option>
          </select>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Left: Map + Compact Editorial List */}
        <div className="space-y-4 lg:col-span-5">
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

          <div className="space-y-2.5">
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
                  className={`flex cursor-pointer items-center gap-3.5 rounded-2xl border p-3 transition ${
                    isSel
                      ? "border-[#F16A28] bg-[#FFF2EA]/75 shadow-xs"
                      : "border-[#EAE4DA] bg-white hover:border-zinc-300"
                  }`}
                >
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-zinc-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.image_url}
                      alt={p.titles[lang]}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-semibold text-[#F16A28]">
                      {idx + 1} · {p.region_name[lang]}
                    </div>
                    <h3 className="truncate text-sm font-bold text-[#102320]">{p.titles[lang]}</h3>
                  </div>

                  <div className="flex items-center gap-1.5 pr-1">
                    <Link
                      href={`/q/${p.qr_hash}?lang=${lang}`}
                      onClick={(e) => e.stopPropagation()}
                      className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-white hover:text-[#102320]"
                      title="QR Audio"
                    >
                      <QrCode className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFavorites(toggleFavorite(p.slug));
                      }}
                      className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-white hover:text-rose-600 cursor-pointer"
                      aria-label="Favorite"
                    >
                      <Heart className={`h-4 w-4 ${isFav ? "fill-rose-500 text-rose-500" : ""}`} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Sticky Dark-Bar Audio Player */}
        <div className="lg:col-span-7">
          <div className="lg:sticky lg:top-24">
            <AudioPlayer place={selectedPlace} lang={lang} autoStart={autoPlayTrigger} />
          </div>
        </div>
      </div>
    </SectionTemplate>
  );
}
