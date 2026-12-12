"use client";

import React, { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, QrCode } from "lucide-react";
import { LANG_LABELS, Lang, UI_TEXT } from "@/i18n/messages";
import { PlaceItem, STATIC_PLACES, fetchPlaceByQR } from "@/lib/api";
import { enqueueAnalyticsEvent } from "@/lib/offline";
import AudioPlayer from "@/components/AudioPlayer";

/**
 * AG-03 & US-01: Instant QR code page (/q/{hash})
 * Opens in 1 tap without app install or registration, auto-detects browser language,
 * allows 1-tap language switching (kaa, uz, ru, en), and immediately loads audio.
 */
export default function QRPlacePage() {
  const params = useParams<{ hash: string }>();
  const searchParams = useSearchParams();
  const [lang, setLang] = useState<Lang>("en");
  const initialPlace =
    STATIC_PLACES.find((p) => p.qr_hash === params.hash || p.slug === params.hash) ||
    STATIC_PLACES[0];
  const [place, setPlace] = useState<PlaceItem>(initialPlace);

  useEffect(() => {
    const qLang = searchParams.get("lang") as Lang | null;
    if (qLang && ["kaa", "uz", "ru", "en"].includes(qLang)) {
      setLang(qLang);
      return;
    }
    if (typeof navigator !== "undefined") {
      const nav = navigator.language.toLowerCase();
      if (nav.startsWith("uz")) setLang("uz");
      else if (nav.startsWith("ru")) setLang("ru");
      else if (nav.startsWith("kaa") || nav.startsWith("qq")) setLang("kaa");
      else setLang("en");
    }
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    fetchPlaceByQR(params.hash, lang).then((resolved) => {
      if (active) setPlace(resolved);
    });
    return () => {
      active = false;
    };
  }, [params.hash, lang]);

  useEffect(() => {
    enqueueAnalyticsEvent("qr_scan", { place_id: place.id, qr_hash: params.hash });
  }, [place.id, params.hash]);

  const t = UI_TEXT[lang];

  return (
    <div className="min-h-screen bg-[#FAF7F2] px-4 py-6 text-zinc-900">
      <div className="mx-auto max-w-3xl space-y-5">
        {/* Top bar: Back to catalog + 1-tap language switch */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#E7DFD3] bg-white px-4 py-2 text-xs font-bold text-zinc-800 shadow-2xs transition hover:border-[#0F5C6E] hover:text-[#0F5C6E]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.brand}
          </Link>

          <div className="flex items-center gap-1 rounded-full border border-[#E7DFD3] bg-white p-1 shadow-2xs">
            {(["kaa", "uz", "ru", "en"] as Lang[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition cursor-pointer ${
                  lang === code
                    ? "bg-[#0F5C6E] text-white"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                {LANG_LABELS[code].short}
              </button>
            ))}
          </div>
        </div>

        {/* Instant QR Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-[#0F5C6E]/20 bg-[#E6F3F5] px-4 py-1.5 text-xs font-bold text-[#0F5C6E]">
          <QrCode className="h-3.5 w-3.5" />
          {t.qrInstantBadge} · /q/{place.qr_hash}
        </div>

        {/* Studio Audio Player with Editorial Cover & Synchronized Transcript */}
        <AudioPlayer place={place} lang={lang} />
      </div>
    </div>
  );
}
