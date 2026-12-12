import { Lang } from "@/i18n/messages";
import {
  GUIDES_DATASET,
  GuideItem,
  PLACES_DATASET,
  PlaceItem,
  ROUTES_DATASET,
  RouteItem,
} from "@/lib/dataset";
import { getDeviceId } from "./offline";

export type { GuideItem, PlaceItem, RouteItem };
export { GUIDES_DATASET as STATIC_GUIDES, PLACES_DATASET as STATIC_PLACES, ROUTES_DATASET as STATIC_ROUTES };

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "/api/v1";

export interface CitationItem {
  chunk_id: string;
  source_id: string;
  source_title: string;
  score: number;
}

export interface AIResponse {
  message_id: string;
  answer: string;
  grounded: boolean;
  citations: CitationItem[];
  lang: Lang;
  remaining_today: number;
  audio_url?: string | null;
  ocr_text?: string;
  exif_stripped?: boolean;
  expires_at?: string;
}

export async function fetchPlaces(cluster = "all", kind = "all"): Promise<PlaceItem[]> {
  try {
    const qs = new URLSearchParams();
    if (cluster !== "all") qs.set("cluster", cluster);
    if (kind !== "all") qs.set("kind", kind);
    const res = await fetch(`${API_BASE}/places?${qs.toString()}`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.items) && data.items.length > 0) return data.items as PlaceItem[];
    }
  } catch {
    // Offline fallback
  }
  return PLACES_DATASET;
}

export async function fetchRoutes(): Promise<RouteItem[]> {
  try {
    const res = await fetch(`${API_BASE}/routes`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.items)) return data.items as RouteItem[];
    }
  } catch {
    // Offline fallback
  }
  return ROUTES_DATASET;
}

export async function fetchGuides(): Promise<GuideItem[]> {
  try {
    const res = await fetch(`${API_BASE}/guides`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.items)) return data.items as GuideItem[];
    }
  } catch {
    // Offline fallback
  }
  return GUIDES_DATASET;
}

export async function fetchPlaceByQR(hash: string, lang: Lang): Promise<PlaceItem> {
  const staticMatch =
    PLACES_DATASET.find((p) => p.qr_hash === hash || p.slug === hash) || PLACES_DATASET[0];
  try {
    const res = await fetch(`${API_BASE}/q/${encodeURIComponent(hash)}?lang=${lang}`, {
      headers: { "X-Device-Id": getDeviceId() },
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.slug && data.titles) return data as PlaceItem;
    }
  } catch {
    // Offline fallback
  }
  return staticMatch;
}

export async function askAIGuide(
  question: string,
  lang: Lang,
  placeId?: string
): Promise<AIResponse> {
  const res = await fetch(`${API_BASE}/ai/chat?lang=${lang}`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-Device-Id": getDeviceId(),
    },
    body: JSON.stringify({ question, place_id: placeId, lang }),
  });
  if (res.ok) return (await res.json()) as AIResponse;
  return {
    message_id: "offline-" + Date.now(),
    answer: "Offline mode: AI requires internet connection.",
    grounded: false,
    citations: [],
    lang,
    remaining_today: 9,
  };
}

export async function askAIVoice(
  audioBlob: Blob,
  lang: Lang,
  placeId?: string,
  hintText = ""
): Promise<AIResponse> {
  const form = new FormData();
  form.append("audio", audioBlob, "voice.webm");
  if (placeId) form.append("place_id", placeId);
  if (hintText) form.append("hint_text", hintText);
  const res = await fetch(`${API_BASE}/ai/voice?lang=${lang}`, {
    method: "POST",
    credentials: "include",
    headers: { "X-Device-Id": getDeviceId() },
    body: form,
  });
  if (res.ok) return (await res.json()) as AIResponse;
  return askAIGuide(hintText || "Savitsky Museum 1966 Nukus", lang, placeId);
}

export async function askAIImage(
  file: File,
  lang: Lang,
  placeId?: string,
  hintText = ""
): Promise<AIResponse> {
  const form = new FormData();
  form.append("image", file, file.name || "photo.jpg");
  if (placeId) form.append("place_id", placeId);
  if (hintText) form.append("hint_text", hintText);
  const res = await fetch(`${API_BASE}/ai/image?lang=${lang}`, {
    method: "POST",
    credentials: "include",
    headers: { "X-Device-Id": getDeviceId() },
    body: form,
  });
  if (res.ok) return (await res.json()) as AIResponse;
  return askAIGuide(hintText || file.name, lang, placeId);
}

export async function sendAIFeedback(
  messageId: string,
  rating: "helpful" | "not_helpful" | "error"
): Promise<void> {
  try {
    await fetch(`${API_BASE}/ai/messages/${messageId}/feedback`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        "X-Device-Id": getDeviceId(),
      },
      body: JSON.stringify({ rating }),
    });
  } catch {
    // Non-blocking
  }
}

export async function requestOtp(
  email: string
): Promise<{ ok: boolean; detail?: string; demo_hint?: string }> {
  try {
    const res = await fetch(`${API_BASE}/auth/otp/request`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) return { ok: true, demo_hint: data.demo_hint };
    return { ok: false, detail: data.detail || "OTP request failed" };
  } catch {
    return { ok: false, detail: "Network error" };
  }
}

export async function verifyOtp(
  email: string,
  code: string
): Promise<{ ok: boolean; email?: string; role?: string; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE}/auth/otp/verify`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) return { ok: true, email: data.user?.email || email, role: data.user?.role };
    return { ok: false, detail: data.detail || "Invalid code" };
  } catch {
    return { ok: false, detail: "Network error" };
  }
}

export async function sendGuideRequest(
  guideId: string,
  payload: {
    date_from: string;
    date_to: string;
    group_size: number;
    notes: string;
  }
): Promise<{ ok: boolean; id?: string }> {
  try {
    const res = await fetch(`${API_BASE}/guides/${guideId}/requests`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      return { ok: true, id: data.id };
    }
  } catch {
    // Offline fallback
  }
  return { ok: false };
}
