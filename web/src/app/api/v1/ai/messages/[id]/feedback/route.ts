import { NextRequest, NextResponse } from "next/server";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = await req.json().catch(() => ({}));
  return NextResponse.json({
    message_id: id,
    rating: body.rating || "helpful",
    recorded: true,
  });
}
