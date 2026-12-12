"use client";

import React, { useEffect, useState } from "react";
import { UI_TEXT } from "@/i18n/messages";
import { PlaceItem, STATIC_PLACES, fetchPlaces } from "@/lib/api";
import { useApp } from "@/components/AppProvider";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export default function CmsPage() {
  const { lang, aiEnabled, setAiEnabled, aiCostToday } = useApp();
  const t = UI_TEXT[lang];

  const [places, setPlaces] = useState<PlaceItem[]>(STATIC_PLACES);
  const [cmsRole, setCmsRole] = useState<"content_manager" | "editor" | "admin">("editor");
  const [cmsMessage, setCmsMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchPlaces().then(setPlaces);
  }, []);

  function handleTransitionContent(
    placeSlug: string,
    nextStatus: "draft" | "in_review" | "published"
  ) {
    if (nextStatus === "published" && cmsRole === "content_manager") {
      setCmsMessage(
        "CM-04: Content Manager cannot publish directly. Native Speaker Editor or Admin required."
      );
      return;
    }
    setPlaces((prev) =>
      prev.map((p) =>
        p.slug === placeSlug ? { ...p, status: nextStatus, version: p.version + 1 } : p
      )
    );
    setCmsMessage(`${placeSlug} transitioned to ${nextStatus.toUpperCase()} (${cmsRole})`);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <SiteHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-10 sm:px-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#C2783B]">
            {t.navAdmin}
          </span>
          <h1 className="font-editorial mt-1 text-3xl font-bold text-zinc-900 sm:text-4xl">
            {t.cmsTitle}
          </h1>
          <p className="mt-2 text-sm text-zinc-600">
            Two-step editorial publication workflow (CM-04), AI spend monitor (AD-03), and Emergency
            Kill Switch (AD-04).
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-3xl border border-[#E7DFD3] bg-white p-5 shadow-2xs">
            <div className="text-xs text-zinc-500">Published Tracks (UZB · KAA · RUS · ENG)</div>
            <div className="mt-1 text-3xl font-bold text-[#0F5C6E]">
              {places.length * 4} / {places.length * 4}
            </div>
          </div>
          <div className="rounded-3xl border border-[#E7DFD3] bg-white p-5 shadow-2xs">
            <div className="text-xs text-zinc-500">AI Spend Today (Daily Cap $10.00)</div>
            <div className="mt-1 text-3xl font-bold text-[#C2783B]">${aiCostToday}</div>
          </div>
          <div className="flex flex-col justify-between rounded-3xl border border-[#E7DFD3] bg-white p-5 shadow-2xs">
            <div className="text-xs text-zinc-500">Emergency AI Kill Switch (AD-04)</div>
            <button
              type="button"
              onClick={() => setAiEnabled(!aiEnabled)}
              className={`mt-3 rounded-full px-4 py-2 text-xs font-bold cursor-pointer ${
                aiEnabled
                  ? "border border-rose-200 bg-rose-50 text-rose-800"
                  : "border border-emerald-200 bg-emerald-50 text-emerald-800"
              }`}
            >
              {aiEnabled ? "Disable AI Subsystem" : "Re-enable AI Subsystem"}
            </button>
          </div>
        </div>

        <div className="space-y-4 rounded-3xl border border-[#E7DFD3] bg-white p-6 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-zinc-900">Editorial Publication Queue</h2>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-zinc-500">RBAC Role:</span>
              {(["content_manager", "editor", "admin"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setCmsRole(r)}
                  className={`rounded-full px-3 py-1 font-bold cursor-pointer ${
                    cmsRole === r ? "bg-[#0F5C6E] text-white" : "bg-[#FAF7F2] text-zinc-600"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {cmsMessage && (
            <div className="rounded-xl bg-[#E6F3F5] p-3 text-xs font-semibold text-[#0F5C6E]">
              {cmsMessage}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E7DFD3] text-zinc-500">
                <tr>
                  <th className="py-2 pr-3">Site</th>
                  <th className="py-2 pr-3">Region</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7DFD3]">
                {places.map((p) => (
                  <tr key={p.slug}>
                    <td className="py-3 pr-3 font-semibold text-zinc-900">{p.titles[lang]}</td>
                    <td className="py-3 pr-3 text-zinc-500">{p.region_name[lang]}</td>
                    <td className="py-3 pr-3">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold uppercase text-emerald-700">
                        {p.status} v{p.version}
                      </span>
                    </td>
                    <td className="py-3 space-x-2">
                      <button
                        type="button"
                        onClick={() => handleTransitionContent(p.slug, "in_review")}
                        className="rounded-full bg-amber-50 px-3 py-1 font-semibold text-amber-800 cursor-pointer"
                      >
                        In Review
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTransitionContent(p.slug, "published")}
                        className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-800 cursor-pointer"
                      >
                        Publish
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
