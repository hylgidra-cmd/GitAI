"use client";

import React, { useEffect, useState } from "react";
import { Compass, MapPin, Navigation } from "lucide-react";
import { Lang, UI_TEXT } from "@/i18n/messages";
import { PlaceItem } from "@/lib/api";

interface Props {
  places: PlaceItem[];
  selectedSlug: string;
  lang: Lang;
  onSelect: (slug: string) => void;
  onSimulateGeofence: (place: PlaceItem) => void;
}

function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export default function InteractiveMap({
  places,
  selectedSlug,
  lang,
  onSelect,
  onSimulateGeofence,
}: Props) {
  const t = UI_TEXT[lang];
  const [gpsActive, setGpsActive] = useState(false);
  const [nearestInfo, setNearestInfo] = useState<string | null>(null);

  useEffect(() => {
    if (!gpsActive || typeof navigator === "undefined" || !("geolocation" in navigator)) return;
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        let closest: PlaceItem | null = null;
        let minDist = Infinity;
        for (const p of places) {
          const d = haversineMeters(latitude, longitude, p.lat, p.lng);
          if (d < minDist) {
            minDist = d;
            closest = p;
          }
        }
        if (closest) {
          setNearestInfo(`${closest.titles[lang]} (${Math.round(minDist)} m)`);
          if (minDist <= closest.geofence_radius_m) {
            onSimulateGeofence(closest);
          }
        }
      },
      () => setNearestInfo("GPS permission unavailable"),
      { enableHighAccuracy: true, maximumAge: 5000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [gpsActive, places, lang, onSimulateGeofence]);

  // Cleanly project Uzbekistan & Karakalpakstan coordinates without crowding
  const toXY = (lat: number, lng: number) => {
    const x = ((lng - 58.6) / 9.2) * 500 + 50;
    const y = ((44.2 - lat) / 5.0) * 230 + 35;
    return { x: Math.max(45, Math.min(555, x)), y: Math.max(35, Math.min(265, y)) };
  };

  const selectedPlace = places.find((p) => p.slug === selectedSlug) || places[0];

  return (
    <div className="rounded-3xl border border-[#E7DFD3] bg-white p-5 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-zinc-800">
          <Compass className="h-4 w-4 text-[#0F5C6E]" />
          <span>Offline Vector Map · Karakalpakstan & Silk Road</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setGpsActive((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
              gpsActive
                ? "border-emerald-600/30 bg-emerald-50 text-emerald-800"
                : "border-[#E7DFD3] bg-[#FAF7F2] text-zinc-700 hover:border-[#0F5C6E]"
            }`}
          >
            <Navigation className="h-3.5 w-3.5" />
            {gpsActive ? "Live GPS: ON" : "Live GPS"}
          </button>
          <button
            type="button"
            onClick={() => {
              if (selectedPlace) onSimulateGeofence(selectedPlace);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#C2783B]/35 bg-[#C2783B]/10 px-3 py-1 text-xs font-semibold text-[#9A5B25] transition hover:bg-[#C2783B]/20 cursor-pointer"
          >
            <MapPin className="h-3.5 w-3.5" />
            Geofence Test
          </button>
        </div>
      </div>

      {nearestInfo && (
        <div className="mb-2 rounded-xl bg-[#E6F3F5] px-3 py-1.5 text-xs font-medium text-[#0F5C6E]">
          {nearestInfo}
        </div>
      )}

      {/* Clean Parchment Cartographic SVG (zero overlapping text labels) */}
      <div className="relative overflow-hidden rounded-2xl border border-[#E7DFD3] bg-[#F5EFE6]">
        <svg viewBox="0 0 600 300" className="h-60 w-full">
          <defs>
            <pattern id="silkGrid" width="36" height="36" patternUnits="userSpaceOnUse">
              <path
                d="M 36 0 L 0 0 0 36"
                fill="none"
                stroke="rgba(15, 92, 110, 0.07)"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="600" height="300" fill="url(#silkGrid)" />

          {/* Aral Sea contour */}
          <ellipse
            cx="95"
            cy="55"
            rx="56"
            ry="24"
            fill="rgba(15, 92, 110, 0.14)"
            stroke="rgba(15, 92, 110, 0.35)"
            strokeDasharray="4 4"
          />
          <text
            x="95"
            y="59"
            textAnchor="middle"
            fill="#0F5C6E"
            fontSize="9"
            fontWeight="700"
            letterSpacing="1"
          >
            ARAL SEA
          </text>

          {/* Amu Darya & Silk Road Trade Line */}
          <path
            d="M 95 82 Q 160 140 230 170 T 505 245"
            fill="none"
            stroke="rgba(15, 92, 110, 0.28)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M 95 82 Q 160 140 230 170 T 505 245"
            fill="none"
            stroke="rgba(194, 120, 59, 0.45)"
            strokeWidth="1.5"
            strokeDasharray="5 5"
          />

          {/* Clean Numbered Pins */}
          {places.map((p, idx) => {
            const { x, y } = toXY(p.lat, p.lng);
            const active = p.slug === selectedSlug;
            return (
              <g key={p.slug} onClick={() => onSelect(p.slug)} className="cursor-pointer">
                {active && (
                  <circle
                    cx={x}
                    cy={y}
                    r={22}
                    fill="rgba(15, 92, 110, 0.14)"
                    stroke="#0F5C6E"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                )}
                <circle
                  cx={x}
                  cy={y}
                  r={active ? 12 : 9}
                  fill={active ? "#0F5C6E" : "#C2783B"}
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
                <text
                  x={x}
                  y={y + 3.5}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize={active ? "10" : "9"}
                  fontWeight="700"
                >
                  {idx + 1}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Floating Clean Active Pin Info Bar */}
        {selectedPlace && (
          <div className="flex items-center justify-between border-t border-[#E7DFD3] bg-white/90 px-4 py-2.5 text-xs backdrop-blur">
            <div className="truncate font-semibold text-zinc-900">
              <span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#0F5C6E]" />
              {selectedPlace.titles[lang]}
            </div>
            <span className="shrink-0 font-mono text-[11px] text-zinc-500">
              {selectedPlace.lat.toFixed(2)}°N, {selectedPlace.lng.toFixed(2)}°E ·{" "}
              {selectedPlace.geofence_radius_m}m
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
