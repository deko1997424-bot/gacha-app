import { NextResponse } from "next/server";
import { markShipped } from "@/lib/store";

export async function PATCH(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const shipment = markShipped(id);
  if (!shipment) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  return NextResponse.json(shipment);
}
