import { NextRequest, NextResponse } from "next/server";
import { PLACES_DATASET } from "@/lib/dataset";

const UPSTREAM = process.env.BACKEND_API_URL;

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  if (UPSTREAM) {
    try {
      const res = await fetch(`${UPSTREAM}/places?${searchParams.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) return NextResponse.json(await res.json());
    } catch {
      // Fall through to Next.js full-stack handler
    }
  }

  const cluster = searchParams.get("cluster");
  const kind = searchParams.get("kind");

  const items = PLACES_DATASET.filter((p) => {
    if (cluster && cluster !== "all" && p.cluster_slug !== cluster) return false;
    if (kind && kind !== "all" && p.kind !== kind) return false;
    return true;
  });

  return NextResponse.json({
    total: items.length,
    items,
    source: "nextjs-fullstack-api",
  });
}
