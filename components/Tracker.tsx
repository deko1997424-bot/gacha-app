"use client";

import { useEffect } from "react";
import type { ClickEventType } from "@/lib/types";

/** ページ閲覧イベントを分析用に記録する(描画なし) */
export default function Tracker({
  type,
  illustratorId = null,
}: {
  type: ClickEventType;
  illustratorId?: string | null;
}) {
  useEffect(() => {
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, illustratorId }),
    }).catch(() => {});
  }, [type, illustratorId]);
  return null;
}
