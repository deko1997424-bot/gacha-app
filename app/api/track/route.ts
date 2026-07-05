import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { trackEvent } from "@/lib/store";
import type { ClickEventType } from "@/lib/types";

const VALID_TYPES: ClickEventType[] = [
  "view_home",
  "view_illustrator",
  "view_collection",
  "click_gacha_single",
  "click_gacha_multi10",
];

export async function POST(req: Request) {
  const body = (await req.json()) as {
    type?: ClickEventType;
    illustratorId?: string | null;
  };
  if (!body.type || !VALID_TYPES.includes(body.type)) {
    return NextResponse.json({ error: "invalid type" }, { status: 400 });
  }
  const user = await getCurrentUser();
  trackEvent(user?.id ?? "guest", body.type, body.illustratorId ?? null);
  return NextResponse.json({ ok: true });
}
