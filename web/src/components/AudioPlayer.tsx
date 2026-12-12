"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  ChevronRight,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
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
  const [showSources, setShowSources] = useState(false);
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
        artist: "GIT AI",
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
    return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-[#EAE4DA] bg-white shadow-sm">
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

      {/* Editorial Cover Photo */}
      <div className="relative h-56 w-full bg-[#102320] sm:h-64">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={place.image_url}
          alt={place.titles[lang]}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#102320] via-[#102320]/40 to-transparent" />
        <div className="absolute bottom-5 left-6 right-6 text-white">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-white/85">
            <MapPin className="h-3.5 w-3.5 text-[#F16A28]" />
            <span>{place.region_name[lang]}</span>
          </div>
          <h2 className="mt-1.5 text-2xl font-bold leading-snug tracking-tight sm:text-3xl">
            {place.titles[lang]}
          </h2>
        </div>
      </div>

      {/* Signature Dark Pine Audio Control Bar */}
      <div className="bg-[#102320] px-6 pb-5 pt-4 text-white">
        <div className="relative flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => seekBy(-15)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-white/75 transition hover:text-white cursor-pointer"
            aria-label="Rewind 15 seconds"
          >
            <RotateCcw className="h-4 w-4" />
            <span>15</span>
          </button>

          <button
            type="button"
            onClick={() => (playing ? pausePlayback() : startPlayback())}
            className="flex h-13 w-13 items-center justify-center rounded-full bg-[#F16A28] text-white shadow-lg transition hover:bg-[#D9591C] active:scale-95 cursor-pointer"
            aria-label={playing ? t.pause : t.listenNow}
          >
            {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
          </button>

          <button
            type="button"
            onClick={() => seekBy(15)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-white/75 transition hover:text-white cursor-pointer"
            aria-label="Forward 15 seconds"
          >
            <span>15</span>
            <RotateCw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={cycleSpeed}
            className="absolute right-0 flex h-8 w-8 items-center justify-center rounded-full border border-white/25 text-[11px] font-bold text-white/90 transition hover:border-white hover:text-white cursor-pointer"
          >
            {speed}×
          </button>
        </div>

        {/* Scrubber */}
        <div className="mt-4 flex items-center gap-3 text-[11px] font-mono text-white/70">
          <span>{fmt(currentTime)}</span>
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
            className="h-1 flex-1 cursor-pointer rounded-lg bg-white/20"
            aria-label="Audio progress"
          />
          <span>{fmt(duration)}</span>
        </div>
      </div>

      {/* Synchronized Transcript Panel */}
      <div className="p-6">
        <div className="mb-4 flex items-center gap-2 text-xs font-bold text-zinc-900">
          <BookOpen className="h-4 w-4 text-zinc-700" />
          <span>{t.transcript}</span>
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
                className={`cursor-pointer rounded-2xl px-4 py-3.5 text-sm leading-relaxed transition ${
                  isActive
                    ? "bg-[#FFF2EA] text-zinc-900 font-medium"
                    : "text-zinc-600 hover:bg-[#F9F7F3] hover:text-zinc-900"
                }`}
              >
                {p}
              </p>
            );
          })}
        </div>

        {/* Collapsible Source & License Footer */}
        <div className="mt-5 border-t border-[#EAE4DA] pt-3">
          <button
            type="button"
            onClick={() => setShowSources((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-900 cursor-pointer"
          >
            <ChevronRight
              className={`h-3.5 w-3.5 transition ${showSources ? "rotate-90" : ""}`}
            />
            <span>{t.sourcesAndLicense}</span>
          </button>
          {showSources && (
            <div className="mt-2 space-y-1 pl-4 text-xs text-zinc-500">
              {place.source_refs.map((s, i) => (
                <div key={i}>
                  • {s.title} ({s.license})
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
