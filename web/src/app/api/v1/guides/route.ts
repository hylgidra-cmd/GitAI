import { NextRequest, NextResponse } from "next/server";
import { GUIDES_DATASET } from "@/lib/dataset";
import { Lang } from "@/i18n/messages";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lang = searchParams.get("lang");
  const only4x4 = searchParams.get("only4x4") === "true";

  const items = GUIDES_DATASET.filter((g) => g.status === "approved")
    .filter((g) => (!lang || lang === "all" ? true : g.languages.includes(lang as Lang)))
    .filter((g) => (only4x4 ? g.has_4x4 : true));

  return NextResponse.json({ total: items.length, items });
}
