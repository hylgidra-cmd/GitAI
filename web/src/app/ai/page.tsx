"use client";

import React, { useRef, useState } from "react";
import {
  ArrowUpRight,
  Camera,
  Flag,
  Mic,
  Send,
  Sparkles,
  Square,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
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
import SectionTemplate from "@/components/templates/SectionTemplate";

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

  const quickPrompts = [
    "Savitskiy muzeyi qachon ochilgan?",
    "Orol dengizi nega qurigan?",
    "Ayoz-qal’a qayerda?",
  ];

  return (
    <SectionTemplate title={t.navAI} centered>
      <div className="mx-auto max-w-2xl py-6">
        {/* Centered Emblem + Heading (04-AI-Gid.png) */}
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#102320] text-[#F16A28] shadow-md ring-8 ring-[#FFF2EA]">
            <Sparkles className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#102320] sm:text-4xl">
            {t.navAI}
          </h1>
          <p className="mt-2 text-sm text-zinc-500">{t.aiSub}</p>
        </div>

        {!isOnline && (
          <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-center text-xs text-amber-900">
            {t.aiOfflineNotice}
          </div>
        )}

        {!aiEnabled && (
          <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-center text-xs text-rose-800">
            AI Kill Switch active (AD-04). Audio Guide & Guides remain online.
          </div>
        )}

        {/* White Elevated Composer Card */}
        <div className="mt-7 rounded-3xl border border-[#EAE4DA] bg-white p-5 shadow-md">
          <textarea
            rows={3}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={t.aiPlaceholder}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void handleAskAI("text");
              }
            }}
            className="w-full resize-none bg-transparent text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none"
          />

          <div className="mt-3 flex items-center justify-between pt-2">
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-zinc-700">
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
                className="inline-flex items-center gap-1.5 transition hover:text-[#F16A28] disabled:opacity-40 cursor-pointer"
              >
                <Camera className="h-4 w-4" />
                <span>{t.aiPhotoBtn}</span>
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
                className={`inline-flex items-center gap-1.5 transition disabled:opacity-40 cursor-pointer ${
                  isRecording ? "text-rose-600 animate-pulse" : "hover:text-[#F16A28]"
                }`}
              >
                {isRecording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                <span>{isRecording ? "Stop" : t.aiVoiceBtn}</span>
              </button>
            </div>

            <button
              type="button"
              disabled={aiLoading || !aiEnabled || !question.trim()}
              onClick={() => void handleAskAI("text")}
              aria-label={t.aiAsk}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F16A28] text-white shadow-sm transition hover:bg-[#D9591C] disabled:bg-[#F16A28]/45 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Clean Suggestion Pills */}
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => void handleAskAI("text", prompt)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE4DA] bg-white px-4 py-2 text-xs font-medium text-zinc-700 shadow-2xs transition hover:border-[#F16A28] hover:text-[#F16A28] cursor-pointer"
            >
              <span>{prompt}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" />
            </button>
          ))}
        </div>

        {/* Grounded AI Response Stream */}
        {aiHistory.length > 0 && (
          <div className="mt-8 space-y-4">
            {aiHistory.map((item, idx) => (
              <div
                key={idx}
                className="space-y-3 rounded-3xl border border-[#EAE4DA] bg-white p-6 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#102320]">{item.q}</span>
                  <span className="rounded-full bg-[#FFF2EA] px-2.5 py-0.5 text-[11px] font-semibold text-[#F16A28]">
                    {t.aiBadge}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-zinc-700">{item.res.answer}</p>

                {item.res.exif_stripped && (
                  <div className="rounded-xl bg-[#FFF2EA] px-3 py-2 text-[11px] text-[#102320]">
                    Privacy (NF-09): EXIF & GPS stripped · Auto-deletes in 24h
                  </div>
                )}

                {item.res.citations.length > 0 ? (
                  <div className="rounded-2xl bg-[#F9F7F3] p-3.5 text-xs">
                    <div className="font-bold text-[#102320]">
                      Verified Museum Citation (Groundedness ≥ 95%)
                    </div>
                    {item.res.citations.map((c, i) => (
                      <div key={i} className="mt-1 text-zinc-600">
                        • {c.source_title} (score: {c.score})
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs font-medium text-amber-900">
                    AI-06 Safe Refusal: No verified fragment found in knowledge base.
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-[#F0ECE4] pt-3 text-xs">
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
                          : "border-[#EAE4DA] text-zinc-600"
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
                          : "border-[#EAE4DA] text-zinc-600"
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
                      className="inline-flex items-center gap-1 rounded-full border border-[#EAE4DA] px-3 py-1 text-zinc-500 cursor-pointer"
                    >
                      <Flag className="h-3 w-3" />
                      {t.aiReportError}
                    </button>
                  </div>
                  <span className="text-zinc-400">Left today: {item.res.remaining_today}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </SectionTemplate>
  );
}
