import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { illustrators, items } from "@/lib/seed";
import { pullGacha } from "@/lib/store";
import type { GachaKind } from "@/lib/types";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "login_required" }, { status: 401 });
  }

  const body = (await req.json()) as {
    illustratorId?: string;
    kind?: GachaKind;
  };
  const { illustratorId, kind } = body;

  if (!illustratorId || !illustrators.some((i) => i.id === illustratorId)) {
    return NextResponse.json({ error: "unknown illustrator" }, { status: 400 });
  }
  if (kind !== "single" && kind !== "multi10") {
    return NextResponse.json({ error: "invalid kind" }, { status: 400 });
  }

  const order = pullGacha(user.id, illustratorId, kind);
  const results = order.itemIds.map(
    (id) => items.find((it) => it.id === id)!,
  );
  return NextResponse.json({ orderId: order.id, price: order.price, results });
}
