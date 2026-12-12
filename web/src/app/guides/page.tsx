"use client";

import React, { useEffect, useState } from "react";
import { BadgeCheck, CheckCircle2, MapPin, Star, Truck, X } from "lucide-react";
import { LANG_LABELS, Lang, UI_TEXT } from "@/i18n/messages";
import { GuideItem, STATIC_GUIDES, fetchGuides, sendGuideRequest } from "@/lib/api";
import { enqueueAnalyticsEvent } from "@/lib/offline";
import { useApp } from "@/components/AppProvider";
import SectionTemplate from "@/components/templates/SectionTemplate";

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
    <SectionTemplate
      title={t.navGuides}
      subtitle={t.guidesTitle}
      actions={
        <>
          <select
            value={guideLangFilter}
            onChange={(e) => setGuideLangFilter(e.target.value)}
            className="rounded-full border border-[#EAE4DA] bg-white px-4 py-2 text-xs font-semibold text-zinc-800"
          >
            <option value="all">Barcha tillar</option>
            <option value="uz">UZB · O‘zbekcha</option>
            <option value="kaa">KAA · Qaraqalpaqsha</option>
            <option value="ru">RUS · Русский</option>
            <option value="en">ENG · English</option>
          </select>
          <label className="inline-flex items-center gap-2 rounded-full border border-[#EAE4DA] bg-white px-4 py-2 text-xs font-semibold text-zinc-800 cursor-pointer">
            <input
              type="checkbox"
              checked={only4x4}
              onChange={(e) => setOnly4x4(e.target.checked)}
              className="accent-[#F16A28]"
            />
            <Truck className="h-3.5 w-3.5 text-zinc-600" />
            <span>{t.filter4x4}</span>
          </label>
        </>
      }
    >
      {bookingSuccess && (
        <div className="mb-6 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          {bookingSuccess} · {t.timer24h}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {guides
          .filter((g) => g.status === "approved")
          .filter((g) =>
            guideLangFilter === "all" ? true : g.languages.includes(guideLangFilter as Lang)
          )
          .filter((g) => (only4x4 ? g.has_4x4 : true))
          .map((g) => (
            <div
              key={g.id}
              className="flex flex-col justify-between rounded-3xl border border-[#EAE4DA] bg-white p-6 shadow-xs transition hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-full text-sm font-bold text-white ${g.avatar_color}`}
                  >
                    {g.avatar_initials}
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs font-bold text-zinc-800">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span>{g.rating}</span>
                    <span className="font-normal text-zinc-400">({g.reviews_count})</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-1.5">
                  <h2 className="text-lg font-extrabold text-[#102320]">{g.display_name}</h2>
                  <BadgeCheck className="h-4 w-4 text-emerald-600" />
                </div>

                <div className="mt-1 inline-flex items-center gap-1 text-xs text-zinc-500">
                  <MapPin className="h-3.5 w-3.5 text-zinc-400" />
                  <span>{g.city}</span>
                </div>

                <p className="mt-3.5 text-xs leading-relaxed text-zinc-600">{g.bio[lang]}</p>

                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#102320]">
                  <Truck className="h-3.5 w-3.5 text-zinc-500" />
                  <span>{g.vehicle}</span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {g.languages.map((l) => (
                    <span
                      key={l}
                      className="rounded-full bg-[#F3EFE8] px-2.5 py-0.5 text-[10px] font-bold uppercase text-zinc-700"
                    >
                      {LANG_LABELS[l].short}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#F0ECE4] pt-4">
                <div>
                  <span className="text-lg font-extrabold text-[#102320]">
                    ${g.price_from_usd}
                  </span>
                  <span className="text-xs text-zinc-500"> / kun</span>
                </div>
                <button
                  type="button"
                  onClick={() => setBookingGuide(g)}
                  className="rounded-full bg-[#102320] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#F16A28] cursor-pointer"
                >
                  {t.bookGuide}
                </button>
              </div>
            </div>
          ))}
      </div>

      {bookingGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md space-y-4 rounded-3xl border border-[#EAE4DA] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#102320]">{bookingGuide.display_name}</h3>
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
                  className="mt-1 w-full rounded-xl border border-[#EAE4DA] bg-[#F9F7F3] p-2.5 text-zinc-900"
                />
              </div>
              <div>
                <label className="font-semibold text-zinc-600">Date to</label>
                <input
                  type="date"
                  value={bookingDates.to}
                  onChange={(e) => setBookingDates({ ...bookingDates, to: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#EAE4DA] bg-[#F9F7F3] p-2.5 text-zinc-900"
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
                className="mt-1 w-full rounded-xl border border-[#EAE4DA] bg-[#F9F7F3] p-2.5 text-zinc-900"
              />
            </div>
            <div className="text-xs">
              <label className="font-semibold text-zinc-600">Route & Notes</label>
              <textarea
                rows={2}
                value={bookingDates.notes}
                onChange={(e) => setBookingDates({ ...bookingDates, notes: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#EAE4DA] bg-[#F9F7F3] p-2.5 text-zinc-900"
              />
            </div>
            <p className="text-xs text-[#F16A28]">{t.timer24h}</p>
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
              className="w-full rounded-full bg-[#102320] py-3 text-xs font-bold text-white hover:bg-[#F16A28] cursor-pointer"
            >
              Confirm & Notify Guide (Telegram + Email)
            </button>
          </div>
        </div>
      )}
    </SectionTemplate>
  );
}
