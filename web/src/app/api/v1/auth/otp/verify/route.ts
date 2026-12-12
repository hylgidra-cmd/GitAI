import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  const code = String(body.code || "").trim();
  if (!email.includes("@") || code.length < 4) {
    return NextResponse.json({ detail: "Invalid email or OTP code" }, { status: 400 });
  }

  const res = NextResponse.json({
    ok: true,
    user: { email, role: "tourist" },
  });
  res.cookies.set("miras_session", Buffer.from(email).toString("base64"), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
