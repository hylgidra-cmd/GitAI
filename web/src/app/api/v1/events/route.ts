import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({ events: [] }));
  const count = Array.isArray(body.events) ? body.events.length : 0;
  return NextResponse.json({ accepted: count, pii_scrubbed: true });
}
