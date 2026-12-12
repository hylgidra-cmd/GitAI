"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Star, Truck, UserCheck, X } from "lucide-react";
import { LANG_LABELS, Lang, UI_TEXT } from "@/i18n/messages";
import { GuideItem, STATIC_GUIDES, fetchGuides, sendGuideRequest } from "@/lib/api";
import { enqueueAnalyticsEvent } from "@/lib/offline";
import { useApp } from "@/components/AppProvider";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export default function GuidesPage() {
  const { lang } = useApp();
  const t = UI_TEXT[lang];

  const [guides, setGuides] = useState<GuideItem[]>(STATIC_GUIDES);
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

  useEffect(() => {
    fetchGuides().then(setGuides);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <SiteHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#C2783B]">
              {t.navGuides}
            </span>
            <h1 className="font-editorial mt-1 text-3xl font-bold text-zinc-900 sm:text-4xl">
              {t.guidesTitle}
            </h1>
            <p className="mt-2 text-sm text-zinc-600">{t.guidesSub}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={guideLangFilter}
              onChange={(e) => setGuideLangFilter(e.target.value)}
              className="rounded-full border border-[#E7DFD3] bg-white px-4 py-2 text-xs font-semibold text-zinc-800"
            >
              <option value="all">All Languages (UZB / KAA / RUS / ENG)</option>
              <option value="uz">UZB · O‘zbekcha</option>
              <option value="kaa">KAA · Qaraqalpaqsha</option>
              <option value="ru">RUS · Русский</option>
              <option value="en">ENG · English</option>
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
                        <h2 className="text-base font-bold text-zinc-900">{g.display_name}</h2>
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
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#E7DFD3] bg-[#FAF7F2] px-2.5 py-1 text-[11px] font-medium text-zinc-700">
                      <Truck className="h-3 w-3 text-[#C2783B]" />
                      {g.vehicle}
                    </span>
                    {g.languages.map((l) => (
                      <span
                        key={l}
                        className="rounded-full bg-[#E6F3F5] px-2.5 py-1 text-[11px] font-bold uppercase text-[#0F5C6E]"
                      >
                        {LANG_LABELS[l].short}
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
      </main>

      {bookingGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md space-y-4 rounded-3xl border border-[#E7DFD3] bg-white p-6 shadow-2xl">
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

      <SiteFooter />
    </div>
  );
}
