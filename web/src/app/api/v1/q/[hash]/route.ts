import { NextRequest, NextResponse } from "next/server";
import { PLACES_DATASET } from "@/lib/dataset";

const UPSTREAM = process.env.BACKEND_API_URL;

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ hash: string }> }
) {
  const { hash } = await context.params;
  const lang = new URL(req.url).searchParams.get("lang") || "en";

  if (UPSTREAM) {
    try {
      const res = await fetch(`${UPSTREAM}/q/${encodeURIComponent(hash)}?lang=${lang}`, {
        cache: "no-store",
      });
      if (res.ok) return NextResponse.json(await res.json());
    } catch {
      // Fall through to full-stack dataset
    }
  }

  const place =
    PLACES_DATASET.find((p) => p.qr_hash === hash || p.slug === hash) || PLACES_DATASET[0];

  return NextResponse.json({
    ...place,
    scanned_hash: hash,
    scanned_at: new Date().toISOString(),
  });
}
