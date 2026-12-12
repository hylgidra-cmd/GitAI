import { NextRequest, NextResponse } from "next/server";
import { GUIDES_DATASET } from "@/lib/dataset";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const guide = GUIDES_DATASET.find((g) => g.id === id);
  if (!guide) {
    return NextResponse.json({ detail: "Guide not found" }, { status: 404 });
  }

  const body = await req.json().catch(() => ({}));
  const requestId = `req_${Date.now()}`;
  const telegramToken = process.env.TELEGRAM_BOT_TOKEN;
  const telegramChat = process.env.TELEGRAM_ADMIN_CHAT_ID;

  if (telegramToken && telegramChat) {
    await fetch(`https://api.telegram.org/bot${telegramToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: telegramChat,
        text: `🧭 New Guide Request (${requestId})\nGuide: ${guide.display_name}\nDates: ${body.date_from} → ${body.date_to}\nGroup: ${body.group_size}\nNotes: ${body.notes || "-"}`,
      }),
    }).catch(() => {});
  }

  return NextResponse.json(
    {
      id: requestId,
      guide_id: guide.id,
      guide_name: guide.display_name,
      status: "pending",
      response_deadline_hours: 24,
      created_at: new Date().toISOString(),
    },
    { status: 201 }
  );
}
