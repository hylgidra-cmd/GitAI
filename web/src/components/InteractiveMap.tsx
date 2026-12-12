"use client";

import React, { useEffect, useState } from "react";
import { Minus, Navigation, Plus } from "lucide-react";
import { Lang } from "@/i18n/messages";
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
  const [gpsActive, setGpsActive] = useState(false);
  const [zoom, setZoom] = useState(1);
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

  const toXY = (lat: number, lng: number) => {
    const x = ((lng - 58.6) / 9.2) * 500 + 50;
    const y = ((44.2 - lat) / 5.0) * 230 + 35;
    return { x: Math.max(45, Math.min(555, x)), y: Math.max(35, Math.min(265, y)) };
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#EAE4DA] bg-[#ECECE2] shadow-sm">
      {/* Top-Left Zoom Controls */}
      <div className="absolute top-3 left-3 z-10 flex flex-col overflow-hidden rounded-xl border border-[#EAE4DA] bg-white shadow-xs">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.15).toFixed(2))))}
          className="p-2 text-zinc-700 hover:bg-[#F9F7F3] cursor-pointer"
          aria-label="Zoom in"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
          className="border-t border-[#EAE4DA] p-2 text-zinc-700 hover:bg-[#F9F7F3] cursor-pointer"
          aria-label="Zoom out"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Top-Right Live GPS Pill */}
      <button
        type="button"
        onClick={() => {
          setGpsActive((v) => !v);
          const cur = places.find((p) => p.slug === selectedSlug) || places[0];
          if (!gpsActive && cur) onSimulateGeofence(cur);
        }}
        className={`absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold shadow-xs transition cursor-pointer ${
          gpsActive
            ? "border-[#F16A28] bg-[#FFF2EA] text-[#F16A28]"
            : "border-[#EAE4DA] bg-white text-zinc-800 hover:border-[#102320]"
        }`}
      >
        <Navigation className="h-3.5 w-3.5" />
        <span>Live GPS</span>
      </button>

      {/* Natural Earth Style Topographic Vector Map */}
      <div className="h-64 w-full overflow-hidden">
        <svg
          viewBox="0 0 600 300"
          className="h-full w-full transition-transform duration-300"
          style={{ transform: `scale(${zoom})` }}
        >
          <rect width="600" height="300" fill="#ECEBE2" />
          {/* Soft Desert Plateau & Delta Shapes */}
          <path d="M 0 180 Q 150 150 320 210 T 600 190 L 600 300 L 0 300 Z" fill="#E3E6D8" />
          {/* Aral Sea Water Contour */}
          <ellipse cx="95" cy="50" rx="58" ry="25" fill="#BBD8E6" />
          {/* Amu Darya River */}
          <path
            d="M 105 74 Q 175 135 235 172 T 505 250"
            fill="none"
            stroke="#8CBCD3"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Subtle Regional Borders */}
          <path
            d="M 180 0 L 210 120 L 340 165 L 440 280"
            fill="none"
            stroke="#C8C4B4"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />

          {/* Numbered Pins: #F16A28 for active, #102320 for inactive */}
          {places.map((p, idx) => {
            const { x, y } = toXY(p.lat, p.lng);
            const active = p.slug === selectedSlug;
            return (
              <g key={p.slug} onClick={() => onSelect(p.slug)} className="cursor-pointer">
                <circle
                  cx={x}
                  cy={y}
                  r={active ? 13 : 10}
                  fill={active ? "#F16A28" : "#102320"}
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
                <text
                  x={x}
                  y={y + 3.5}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="10"
                  fontWeight="700"
                >
                  {idx + 1}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom Attribution / GPS Status */}
      <div className="flex items-center justify-between bg-white/85 px-4 py-1.5 text-[10px] text-zinc-500 backdrop-blur">
        <span>{nearestInfo || "Offline Vector Map · Karakalpakstan & Uzbekistan"}</span>
        <span>PMTiles · Natural Earth</span>
      </div>
    </div>
  );
}
