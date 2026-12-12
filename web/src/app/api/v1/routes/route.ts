import { NextResponse } from "next/server";
import { ROUTES_DATASET } from "@/lib/dataset";

export async function GET() {
  return NextResponse.json({
    total: ROUTES_DATASET.length,
    items: ROUTES_DATASET,
  });
}
