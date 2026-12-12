import { NextRequest, NextResponse } from "next/server";
import { Lang } from "@/i18n/messages";
import { runServerRag } from "@/lib/server-rag";

export async function POST(req: NextRequest) {
  const qLang = (new URL(req.url).searchParams.get("lang") || "en") as Lang;
  const lang: Lang = ["kaa", "uz", "ru", "en"].includes(qLang) ? qLang : "en";

  if (lang === "kaa") {
    return NextResponse.json(
      { detail: "Voice STT/TTS is disabled for Karakalpak (kaa) per R1 policy." },
      { status: 400 }
    );
  }

  const form = await req.formData().catch(() => null);
  const placeId = form?.get("place_id")?.toString();
  const hintText = form?.get("hint_text")?.toString() || "Savitsky Museum 1966 Nukus";
  const result = await runServerRag(hintText, lang, placeId);

  return NextResponse.json({
    ...result,
    audio_url: `https://cdn.audioguide.uz/tts/${lang}/answer.opus`,
  });
}
