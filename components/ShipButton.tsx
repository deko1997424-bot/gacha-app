"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ShipButton({ shipmentId }: { shipmentId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function ship() {
    setBusy(true);
    try {
      await fetch(`/api/shipments/${shipmentId}`, { method: "PATCH" });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      onClick={ship}
      disabled={busy}
      className="rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-white hover:opacity-90 disabled:opacity-50"
    >
      {busy ? "処理中…" : "発送済みにする"}
    </button>
  );
}
