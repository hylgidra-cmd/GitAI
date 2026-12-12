"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Clock,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  ShieldCheck,
  Volume2,
} from "lucide-react";
import { Lang, UI_TEXT } from "@/i18n/messages";
import { PlaceItem } from "@/lib/api";
import { enqueueAnalyticsEvent, recordHistory } from "@/lib/offline";

const SPEEDS = [0.8, 1.0, 1.25, 1.5, 2.0];

interface Props {
  place: PlaceItem;
  lang: Lang;
  autoStart?: boolean;
}

export default function AudioPlayer({ place, lang, autoStart = false }: Props) {
  const t = UI_TEXT[lang];
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [speed, setSpeed] = useState(1.0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const milestonesRef = useRef<Set<number>>(new Set());

  const duration = place.audio_duration_s || 120;
  const paragraphs = place.bodies[lang]
    .split("\n\n")
    .map((p) => p.trim())
    .filter(Boolean);

  const activeParagraphIdx = (() => {
    const share = duration / Math.max(1, paragraphs.length);
    return Math.min(paragraphs.length - 1, Math.floor(currentTime / share));
  })();

  function trackMilestones(sec: number) {
    const pct = (sec / Math.max(1, duration)) * 100;
    for (const m of [25, 50, 80, 100]) {
      if (pct >= m && !milestonesRef.current.has(m)) {
        milestonesRef.current.add(m);
        enqueueAnalyticsEvent("audio_progress", { place_id: place.id, lang, milestone: m });
      }
    }
  }

  useEffect(() => {
    setPlaying(false);
    setCurrentTime(0);
    milestonesRef.current = new Set();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (autoStart) {
      startPlayback(0);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place.slug, lang]);

  function setupMediaSession() {
    if (typeof navigator !== "undefined" && "mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: place.titles[lang],
        artist: t.brand,
        album: place.region_name[lang],
      });
      navigator.mediaSession.setActionHandler("play", () => startPlayback(currentTime));
      navigator.mediaSession.setActionHandler("pause", () => pausePlayback());
      navigator.mediaSession.setActionHandler("seekbackward", () => seekBy(-15));
      navigator.mediaSession.setActionHandler("seekforward", () => seekBy(15));
    }
  }

  function speakText(fromSec: number, rate: number) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const share = duration / Math.max(1, paragraphs.length);
    const startIdx = Math.min(paragraphs.length - 1, Math.floor(fromSec / share));
    const textToSpeak = paragraphs.slice(startIdx).join(". ");
    const utter = new SpeechSynthesisUtterance(textToSpeak);
    utter.rate = rate;
    utter.lang =
      lang === "ru" ? "ru-RU" : lang === "en" ? "en-US" : lang === "uz" ? "uz-UZ" : "uz-UZ";
    window.speechSynthesis.speak(utter);
  }

  function startPlayback(fromSec = currentTime) {
    setPlaying(true);
    setupMediaSession();
    recordHistory(place.slug);
    enqueueAnalyticsEvent("audio_play", { place_id: place.id, lang });

    if (place.audio_url && audioRef.current) {
      audioRef.current.currentTime = fromSec;
      audioRef.current.playbackRate = speed;
      audioRef.current.play().catch(() => speakText(fromSec, speed));
      return;
    }

    speakText(fromSec, speed);

    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + 0.5 * speed;
        trackMilestones(next);
        if (next >= duration) {
          if (timerRef.current) clearInterval(timerRef.current);
          setPlaying(false);
          enqueueAnalyticsEvent("audio_complete", { place_id: place.id, lang });
          return duration;
        }
        return next;
      });
    }, 500);
  }

  function pausePlayback() {
    setPlaying(false);
    if (audioRef.current) audioRef.current.pause();
    if (timerRef.current) clearInterval(timerRef.current);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  function seekBy(deltaSec: number) {
    setCurrentTime((prev) => {
      const next = Math.max(0, Math.min(duration, prev + deltaSec));
      if (place.audio_url && audioRef.current) {
        audioRef.current.currentTime = next;
      } else if (playing) {
        speakText(next, speed);
      }
      return next;
    });
  }

  function cycleSpeed() {
    const idx = SPEEDS.indexOf(speed);
    const nextSpeed = SPEEDS[(idx + 1) % SPEEDS.length];
    setSpeed(nextSpeed);
    if (place.audio_url && audioRef.current) {
      audioRef.current.playbackRate = nextSpeed;
    } else if (playing) {
      speakText(currentTime, nextSpeed);
    }
  }

  const fmt = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-[#E7DFD3] bg-white shadow-sm">
      {place.audio_url && (
        <audio
          ref={audioRef}
          src={place.audio_url}
          preload="metadata"
          onTimeUpdate={(e) => {
            const sec = e.currentTarget.currentTime;
            setCurrentTime(sec);
            trackMilestones(sec);
          }}
          onEnded={() => {
            setPlaying(false);
            enqueueAnalyticsEvent("audio_complete", { place_id: place.id, lang });
          }}
        />
      )}

      {/* Editorial Cover Banner */}
      <div className={`relative h-56 w-full bg-gradient-to-br ${place.accent_gradient}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={place.image_url}
          alt={place.titles[lang]}
          className="h-full w-full object-cover mix-blend-overlay opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <div className="absolute bottom-5 left-6 right-6 text-white">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-white/85">
            <span className="rounded-full bg-white/15 px-3 py-1 backdrop-blur-md">
              {place.region_name[lang]}
            </span>
            <span className="rounded-full bg-[#C2783B]/80 px-3 py-1 backdrop-blur-md">
              {place.era}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-black/35 px-3 py-1 backdrop-blur-md">
              <Clock className="h-3.5 w-3.5" />
              {place.hours}
            </span>
          </div>
          <h3 className="font-editorial mt-2.5 text-2xl font-bold leading-tight sm:text-3xl">
            {place.titles[lang]}
          </h3>
        </div>
      </div>

      {/* Studio Audio Controls */}
      <div className="border-b border-[#E7DFD3] bg-[#FAF7F2]/80 px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => (playing ? pausePlayback() : startPlayback())}
              className="flex h-13 w-13 items-center justify-center rounded-full bg-[#0F5C6E] text-white shadow-md transition hover:bg-[#0B4756] active:scale-95 cursor-pointer"
              aria-label={playing ? t.pause : t.listenNow}
            >
              {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
            </button>

            <button
              type="button"
              onClick={() => seekBy(-15)}
              className="inline-flex items-center gap-1 rounded-full border border-[#E7DFD3] bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 transition hover:border-[#0F5C6E] hover:text-[#0F5C6E] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              15s
            </button>

            <button
              type="button"
              onClick={() => seekBy(15)}
              className="inline-flex items-center gap-1 rounded-full border border-[#E7DFD3] bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 transition hover:border-[#0F5C6E] hover:text-[#0F5C6E] cursor-pointer"
            >
              15s
              <RotateCw className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={cycleSpeed}
              className="rounded-full border border-[#0F5C6E]/25 bg-[#E6F3F5] px-3.5 py-2 text-xs font-bold text-[#0F5C6E] transition hover:bg-[#0F5C6E] hover:text-white cursor-pointer"
            >
              {speed}×
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs text-zinc-600">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 font-medium border border-[#E7DFD3]">
              {playing ? (
                <Volume2 className="h-3.5 w-3.5 text-[#0F5C6E] animate-pulse" />
              ) : (
                <Headphones className="h-3.5 w-3.5 text-[#0F5C6E]" />
              )}
              {lang === "kaa" ? "Native Narrator · −16 LUFS" : "Studio Opus · −16 LUFS"}
            </span>
            <span className="font-mono font-semibold text-zinc-800">
              {fmt(currentTime)} / {fmt(duration)}
            </span>
          </div>
        </div>

        <div className="mt-4">
          <input
            type="range"
            min={0}
            max={duration}
            step={1}
            value={Math.floor(currentTime)}
            onChange={(e) => {
              const val = Number(e.target.value);
              setCurrentTime(val);
              if (place.audio_url && audioRef.current) {
                audioRef.current.currentTime = val;
              } else if (playing) {
                speakText(val, speed);
              }
            }}
            className="h-1.5 w-full cursor-pointer rounded-lg"
            aria-label="Audio progress"
          />
        </div>
      </div>

      {/* Synchronized Transcript Reader */}
      <div className="p-6">
        <div className="mb-4 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-zinc-500">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-[#0F5C6E]" />
            {t.transcript}
          </span>
          <span>Media Session · WCAG AA</span>
        </div>

        <div className="space-y-3">
          {paragraphs.map((p, idx) => {
            const isActive = idx === activeParagraphIdx;
            return (
              <p
                key={idx}
                onClick={() => {
                  const targetSec = (idx / paragraphs.length) * duration;
                  setCurrentTime(targetSec);
                  if (place.audio_url && audioRef.current) {
                    audioRef.current.currentTime = targetSec;
                  } else if (playing) {
                    speakText(targetSec, speed);
                  }
                }}
                className={`cursor-pointer rounded-2xl px-4 py-3.5 text-[15px] leading-relaxed transition ${
                  isActive
                    ? "border-l-4 border-[#0F5C6E] bg-[#E6F3F5]/65 text-zinc-900 font-medium"
                    : "bg-[#FAF7F2]/60 text-zinc-600 hover:bg-[#FAF7F2] hover:text-zinc-900"
                }`}
              >
                {p}
              </p>
            );
          })}
        </div>

        {/* Verified Source & License Footer */}
        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-[#E7DFD3] pt-4 text-xs text-zinc-500">
          <ShieldCheck className="h-4 w-4 text-[#0F5C6E] shrink-0" />
          <span className="font-semibold text-zinc-700">{t.sourcesAndLicense}:</span>
          {place.source_refs.map((s, i) => (
            <span key={i}>
              {s.title} ({s.license})
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
