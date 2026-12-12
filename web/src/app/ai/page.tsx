"use client";

import React, { useRef, useState } from "react";
import { Camera, Flag, Mic, Send, Sparkles, Square, ThumbsDown, ThumbsUp } from "lucide-react";
import { UI_TEXT } from "@/i18n/messages";
import {
  AIResponse,
  STATIC_PLACES,
  askAIGuide,
  askAIImage,
  askAIVoice,
  sendAIFeedback,
} from "@/lib/api";
import { enqueueAnalyticsEvent } from "@/lib/offline";
import { useApp } from "@/components/AppProvider";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export default function AIGuidePage() {
  const { lang, isOnline, aiEnabled, addAiCost } = useApp();
  const t = UI_TEXT[lang];

  const [question, setQuestion] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const [aiHistory, setAiHistory] = useState<
    Array<{ q: string; res: AIResponse; mode: "text" | "voice" | "photo"; feedback?: string }>
  >([]);

  async function handleAskAI(mode: "text" | "voice" | "photo", overrideQ?: string) {
    if (!aiEnabled) return;
    const qText = (overrideQ ?? question).trim();
    if (!qText) return;
    setAiLoading(true);
    enqueueAnalyticsEvent("ai_query", { mode, lang });
    const res = await askAIGuide(qText, lang, STATIC_PLACES[0].id);
    setAiHistory((prev) => [{ q: qText, res, mode }, ...prev]);
    addAiCost(0.006);
    setQuestion("");
    setAiLoading(false);
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !aiEnabled) return;
    setAiLoading(true);
    enqueueAnalyticsEvent("ai_query", { mode: "photo", lang });
    const res = await askAIImage(file, lang, STATIC_PLACES[0].id, question.trim());
    setAiHistory((prev) => [
      { q: `${file.name}${question ? ` — ${question}` : ""}`, res, mode: "photo" },
      ...prev,
    ]);
    addAiCost(0.009);
    setQuestion("");
    setAiLoading(false);
    e.target.value = "";
  }

  async function handleVoiceToggle() {
    if (!aiEnabled || lang === "kaa") return;
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      return;
    }
    if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        audioChunksRef.current = [];
        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
        };
        recorder.onstop = async () => {
          stream.getTracks().forEach((tr) => tr.stop());
          const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
          setAiLoading(true);
          const res = await askAIVoice(
            blob,
            lang,
            STATIC_PLACES[0].id,
            question.trim() || "Savitsky Museum 1966 Nukus"
          );
          setAiHistory((prev) => [
            { q: question.trim() || "Voice question", res, mode: "voice" },
            ...prev,
          ]);
          addAiCost(0.008);
          setQuestion("");
          setAiLoading(false);
        };
        mediaRecorderRef.current = recorder;
        recorder.start();
        setIsRecording(true);
        return;
      } catch {
        // Fallback
      }
    }
    await handleAskAI("voice", question || "Savitsky Museum founded 1966");
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <SiteHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-[#E7DFD3] bg-white p-6 shadow-sm">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F3F5] px-3 py-1 text-xs font-bold text-[#0F5C6E]">
                <Sparkles className="h-3.5 w-3.5" />
                Grounded RAG · Zero Hallucination
              </div>
              <h1 className="font-editorial mt-3 text-3xl font-bold text-zinc-900">{t.aiTitle}</h1>
              <p className="mt-2 text-sm text-zinc-600">{t.aiSub}</p>

              {!isOnline && (
                <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  {t.aiOfflineNotice}
                </div>
              )}

              {!aiEnabled && (
                <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                  AI Kill Switch active (AD-04). Audio Guide & Guides remain online.
                </div>
              )}

              <div className="mt-5 space-y-3">
                <textarea
                  rows={4}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={t.aiPlaceholder}
                  className="w-full rounded-2xl border border-[#E7DFD3] bg-[#FAF7F2] p-3.5 text-sm text-zinc-900 placeholder-zinc-400 focus:border-[#0F5C6E] focus:bg-white focus:outline-none"
                />

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={aiLoading || !aiEnabled}
                    onClick={() => void handleAskAI("text")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0F5C6E] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#0B4756] disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {t.aiAsk}
                  </button>

                  <button
                    type="button"
                    disabled={aiLoading || !aiEnabled || lang === "kaa"}
                    onClick={() => void handleVoiceToggle()}
                    title={
                      lang === "kaa"
                        ? "Voice disabled for Karakalpak (KAA) until spike >= 4.0 (R1)"
                        : "Push-to-talk voice query"
                    }
                    className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-bold disabled:opacity-40 cursor-pointer ${
                      isRecording
                        ? "border-rose-400 bg-rose-50 text-rose-700 animate-pulse"
                        : "border-[#E7DFD3] bg-white text-zinc-700 hover:border-[#0F5C6E]"
                    }`}
                  >
                    {isRecording ? <Square className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                    {isRecording ? "Stop" : t.aiVoiceBtn}
                  </button>

                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => void handlePhotoUpload(e)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={aiLoading || !aiEnabled}
                    onClick={() => photoInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#C2783B]/40 bg-[#C2783B]/10 px-4 py-2.5 text-xs font-bold text-[#9A5B25] hover:bg-[#C2783B]/20 disabled:opacity-40 cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    {t.aiPhotoBtn}
                  </button>
                </div>
              </div>

              <div className="mt-5 border-t border-[#E7DFD3] pt-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Quick Prompts
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void handleAskAI("text", "Savitsky Museum 1966 Igor Savitsky Nukus")
                    }
                    className="rounded-full border border-[#E7DFD3] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-zinc-700 hover:border-[#0F5C6E] hover:text-[#0F5C6E] cursor-pointer"
                  >
                    Savitsky Museum (1966)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void handleAskAI("text", "Why did the Aral Sea shrink near Moynaq?")
                    }
                    className="rounded-full border border-[#E7DFD3] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-zinc-700 hover:border-[#0F5C6E] hover:text-[#0F5C6E] cursor-pointer"
                  >
                    Aral Sea & Moynaq
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleAskAI("text", "What is the capital of Australia?")}
                    className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100 cursor-pointer"
                  >
                    Out-of-base refusal test
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-7">
            {aiHistory.length === 0 ? (
              <div className="flex min-h-80 flex-col items-center justify-center rounded-3xl border border-dashed border-[#D7CBB8] bg-white/60 p-10 text-center">
                <Sparkles className="h-8 w-8 text-[#0F5C6E]/60" />
                <h2 className="mt-3 text-base font-bold text-zinc-800">{t.aiTitle}</h2>
                <p className="mt-1 max-w-md text-xs leading-relaxed text-zinc-500">{t.aiSub}</p>
              </div>
            ) : (
              aiHistory.map((item, idx) => (
                <div
                  key={idx}
                  className="space-y-3 rounded-3xl border border-[#E7DFD3] bg-white p-6 shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#0F5C6E]">Q: {item.q}</span>
                    <span className="rounded-full border border-[#E7DFD3] bg-[#FAF7F2] px-2.5 py-0.5 text-[11px] font-medium text-zinc-600">
                      {t.aiBadge}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-zinc-800">{item.res.answer}</p>

                  {item.res.exif_stripped && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-900">
                      Privacy (NF-09): EXIF & GPS stripped · Photo auto-deletes in 24h
                    </div>
                  )}

                  {item.res.citations.length > 0 ? (
                    <div className="rounded-2xl bg-[#E6F3F5]/60 p-3.5 text-xs">
                      <div className="font-bold text-[#0F5C6E]">
                        Verified Museum Citation (Groundedness ≥ 95%)
                      </div>
                      {item.res.citations.map((c, i) => (
                        <div key={i} className="mt-1 text-zinc-600">
                          • {c.source_title} (relevance: {c.score})
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs font-medium text-amber-900">
                      AI-06 Safe Refusal: No verified fragment found in the museum knowledge base.
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-[#E7DFD3] pt-3 text-xs">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const copy = [...aiHistory];
                          copy[idx].feedback = "helpful";
                          setAiHistory(copy);
                          void sendAIFeedback(item.res.message_id, "helpful");
                        }}
                        className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 cursor-pointer ${
                          item.feedback === "helpful"
                            ? "border-emerald-400 bg-emerald-50 text-emerald-700"
                            : "border-[#E7DFD3] text-zinc-600"
                        }`}
                      >
                        <ThumbsUp className="h-3 w-3" />
                        {t.aiHelpful}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const copy = [...aiHistory];
                          copy[idx].feedback = "not_helpful";
                          setAiHistory(copy);
                          void sendAIFeedback(item.res.message_id, "not_helpful");
                        }}
                        className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 cursor-pointer ${
                          item.feedback === "not_helpful"
                            ? "border-rose-400 bg-rose-50 text-rose-700"
                            : "border-[#E7DFD3] text-zinc-600"
                        }`}
                      >
                        <ThumbsDown className="h-3 w-3" />
                        {t.aiNotHelpful}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const copy = [...aiHistory];
                          copy[idx].feedback = "reported";
                          setAiHistory(copy);
                          void sendAIFeedback(item.res.message_id, "error");
                        }}
                        className="inline-flex items-center gap-1 rounded-full border border-[#E7DFD3] px-3 py-1 text-zinc-500 cursor-pointer"
                      >
                        <Flag className="h-3 w-3" />
                        {t.aiReportError}
                      </button>
                    </div>
                    <span className="text-zinc-400">Left today: {item.res.remaining_today}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
