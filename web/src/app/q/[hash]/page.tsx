"use client";

import React, { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, QrCode } from "lucide-react";
import { LANG_LABELS, LANG_ORDER, Lang } from "@/i18n/messages";
import { PlaceItem, STATIC_PLACES, fetchPlaceByQR } from "@/lib/api";
import { enqueueAnalyticsEvent } from "@/lib/offline";
import AudioPlayer from "@/components/AudioPlayer";

/**
 * 07-QR-Audio.png: Ultra-clean standalone 1-tap QR Audio page (/q/{hash})
 */
export default function QRPlacePage() {
  const params = useParams<{ hash: string }>();
  const searchParams = useSearchParams();
  const [lang, setLang] = useState<Lang>("uz");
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

  return (
    <div className="min-h-screen bg-[#F9F7F3] px-4 py-8 text-[#102320]">
      <div className="mx-auto max-w-2xl space-y-5">
        {/* Top Row: ← GIT AI  |  UZB KAA RUS ENG */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-extrabold tracking-tight text-[#102320] transition hover:text-[#F16A28]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>GIT AI</span>
          </Link>

          <div className="flex items-center gap-1.5">
            {LANG_ORDER.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold transition cursor-pointer ${
                  lang === code
                    ? "bg-[#102320] text-white"
                    : "text-zinc-500 hover:bg-white hover:text-[#102320]"
                }`}
              >
                {LANG_LABELS[code].short}
              </button>
            ))}
          </div>
        </div>

        {/* 1-TAP QR AUDIO label */}
        <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-600">
          <QrCode className="h-4 w-4 text-[#102320]" />
          <span>1-TAP QR AUDIO</span>
        </div>

        {/* Signature Dark-Bar Audio Player */}
        <AudioPlayer place={place} lang={lang} />
      </div>
    </div>
  );
}
