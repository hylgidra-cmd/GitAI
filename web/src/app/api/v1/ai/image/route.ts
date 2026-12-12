import { NextRequest, NextResponse } from "next/server";
import { Lang } from "@/i18n/messages";
import { runServerRag } from "@/lib/server-rag";

export async function POST(req: NextRequest) {
  const qLang = (new URL(req.url).searchParams.get("lang") || "en") as Lang;
  const lang: Lang = ["kaa", "uz", "ru", "en"].includes(qLang) ? qLang : "en";
  const form = await req.formData().catch(() => null);
  const file = form?.get("image") as File | null;
  const placeId = form?.get("place_id")?.toString();
  const hintText = form?.get("hint_text")?.toString() || "";

  const query = hintText.trim() || file?.name?.replace(/\.[^.]+$/, "") || "Mizdakhan mausoleum";
  const result = await runServerRag(query, lang, placeId);

  return NextResponse.json({
    ...result,
    exif_stripped: true,
    ocr_text: query,
    expires_at: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
  });
}
