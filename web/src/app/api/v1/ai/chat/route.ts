import { NextRequest, NextResponse } from "next/server";
import { Lang } from "@/i18n/messages";
import { runServerRag } from "@/lib/server-rag";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const qLang = (new URL(req.url).searchParams.get("lang") || body.lang || "en") as Lang;
  const lang: Lang = ["kaa", "uz", "ru", "en"].includes(qLang) ? qLang : "en";
  const question = String(body.question || "").trim();

  if (!question) {
    return NextResponse.json({ detail: "Question is required" }, { status: 400 });
  }

  const result = await runServerRag(question, lang, body.place_id);
  return NextResponse.json(result);
}
