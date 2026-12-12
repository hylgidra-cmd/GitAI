"use client";

import React, { useEffect, useState } from "react";
import { Activity, Library, Lock, Power, Unlock } from "lucide-react";
import { LANG_LABELS, UI_TEXT } from "@/i18n/messages";
import { PlaceItem, STATIC_PLACES, fetchPlaces } from "@/lib/api";
import { useApp } from "@/components/AppProvider";
import SectionTemplate from "@/components/templates/SectionTemplate";

export default function CmsPage() {
  const { lang, aiEnabled, setAiEnabled, aiCostToday } = useApp();
  const t = UI_TEXT[lang];

  const [places, setPlaces] = useState<PlaceItem[]>(STATIC_PLACES);
  const [accessKey, setAccessKey] = useState("");
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    fetchPlaces().then(setPlaces);
  }, []);

  function toggleStatus(slug: string) {
    if (!unlocked) return;
    setPlaces((prev) =>
      prev.map((p) =>
        p.slug === slug
          ? {
              ...p,
              status: p.status === "published" ? "in_review" : "published",
              version: p.version + 1,
            }
          : p
      )
    );
  }

  return (
    <SectionTemplate
      title={t.cmsTitle}
      actions={
        <div className="flex items-center gap-2">
          <input
            type="password"
            value={accessKey}
            onChange={(e) => setAccessKey(e.target.value)}
            placeholder="Kirish kaliti"
            className="w-40 rounded-full border border-[#EAE4DA] bg-white px-4 py-2 text-xs text-zinc-800 placeholder-zinc-400 focus:border-[#102320] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setUnlocked((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#102320] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#F16A28] cursor-pointer"
          >
            {unlocked ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
            <span>{unlocked ? "Ochiq" : "Kirish"}</span>
          </button>
        </div>
      }
    >
      {/* 3 Clean Metric Cards (06-CMS.png: Card 1 Dark Pine, Cards 2 & 3 White) */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="rounded-3xl bg-[#102320] p-6 text-white shadow-sm">
          <Library className="h-4 w-4 text-[#F16A28]" />
          <div className="mt-4 text-xs text-white/65">Nashr etilgan</div>
          <div className="mt-1 text-3xl font-extrabold">
            {places.filter((p) => p.status === "published").length} / {places.length}
          </div>
        </div>

        <div className="rounded-3xl border border-[#EAE4DA] bg-white p-6 shadow-xs">
          <Activity className="h-4 w-4 text-[#F16A28]" />
          <div className="mt-4 text-xs text-zinc-500">Kunlik xarajat taxmini · UTC</div>
          <div className="mt-1 text-3xl font-extrabold text-[#102320]">
            {unlocked ? `$${aiCostToday}` : "—"}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-3xl border border-[#EAE4DA] bg-white p-6 shadow-xs">
          <div>
            <Power className="h-4 w-4 text-[#F16A28]" />
            <div className="mt-4 text-xs text-zinc-500">AI-Gid</div>
          </div>
          <div className="mt-2">
            {unlocked ? (
              <button
                type="button"
                onClick={() => setAiEnabled(!aiEnabled)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold cursor-pointer ${
                  aiEnabled
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-rose-50 text-rose-700 border border-rose-200"
                }`}
              >
                {aiEnabled ? "Faol (O‘chirish)" : "O‘chirilgan (Yoqish)"}
              </button>
            ) : (
              <Lock className="h-4 w-4 text-zinc-700" />
            )}
          </div>
        </div>
      </div>

      {/* Editorial Places List Card */}
      <div className="mt-6 rounded-3xl border border-[#EAE4DA] bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between pb-4">
          <h2 className="text-base font-extrabold text-[#102320]">
            {t.navExplore} · {LANG_LABELS[lang].short}
          </h2>
          <span className="text-xs text-zinc-400">{unlocked ? "Tahrirlash faol" : "Namuna"}</span>
        </div>

        <div className="divide-y divide-[#F0ECE4] border-t border-[#F0ECE4]">
          {places.map((p) => (
            <div key={p.slug} className="flex items-center justify-between gap-4 py-3.5 text-xs">
              <span className="font-semibold text-[#102320]">{p.titles[lang]}</span>
              <div className="flex items-center gap-3 shrink-0">
                <span className="font-mono text-zinc-400">v{p.version}</span>
                <button
                  type="button"
                  onClick={() => toggleStatus(p.slug)}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                    p.status === "published"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-800"
                  } ${unlocked ? "cursor-pointer hover:opacity-80" : "cursor-default"}`}
                >
                  {p.status === "published" ? "Nashr etilgan" : "Tekshiruvda"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </SectionTemplate>
  );
}
