import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  if (!email.includes("@")) {
    return NextResponse.json({ detail: "Valid email required" }, { status: 400 });
  }
  return NextResponse.json({
    ok: true,
    message: "OTP sent (demo code: 123456)",
    demo_hint: "123456",
  });
}
