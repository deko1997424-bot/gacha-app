import ShipButton from "@/components/ShipButton";
import { illustrators, items, users } from "@/lib/seed";
import { getShipments } from "@/lib/store";
import type { Shipment } from "@/lib/types";

export const dynamic = "force-dynamic";

const dateFmt = new Intl.DateTimeFormat("ja-JP", {
  month: "numeric",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export default function AdminShipmentsPage() {
  const shipments = getShipments();
  const pending = shipments.filter((s) => s.status === "pending");
  const shipped = shipments.filter((s) => s.status === "shipped").slice(0, 20);

  return (
    <div className="space-y-10">
      <section>
        <h2 className="text-lg font-bold">
          本日発送するグッズ
          <span className="ml-2 rounded-full bg-amber-100 px-2.5 py-0.5 text-sm font-bold text-amber-800 dark:bg-amber-900 dark:text-amber-200">
            {pending.length}件
          </span>
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          ガチャで当選し、まだ発送していない注文の一覧です。梱包が終わったら「発送済みにする」を押してください。
        </p>
        {pending.length === 0 ? (
          <p className="mt-4 rounded-xl border border-hairline bg-surface p-6 text-center text-sm text-ink-secondary">
            発送待ちはありません 🎉
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {pending.map((shp) => (
              <ShipmentCard key={shp.id} shipment={shp} actionable />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-lg font-bold">発送済み(直近20件)</h2>
        <div className="mt-4 space-y-3 opacity-80">
          {shipped.map((shp) => (
            <ShipmentCard key={shp.id} shipment={shp} />
          ))}
        </div>
      </section>
    </div>
  );
}

function ShipmentCard({
  shipment,
  actionable = false,
}: {
  shipment: Shipment;
  actionable?: boolean;
}) {
  const user = users.find((u) => u.id === shipment.userId);
  const ill = illustrators.find((i) => i.id === shipment.illustratorId);

  return (
    <div className="rounded-xl border border-hairline bg-surface p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm">
            <span className="font-bold">{user?.name}</span>
            <span className="text-xs text-ink-muted">
              注文 {shipment.orderId} / {dateFmt.format(new Date(shipment.createdAt))}
            </span>
          </div>
          <p className="mt-1 text-sm text-ink-secondary">
            〒{user?.postalCode} {user?.address}
          </p>
          <p className="text-xs text-ink-muted">{user?.phone}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-ink-secondary">
            {ill?.avatarEmoji} {ill?.name}
          </span>
          {actionable ? (
            <ShipButton shipmentId={shipment.id} />
          ) : (
            <span className="text-xs text-ink-muted">
              発送: {shipment.shippedAt && dateFmt.format(new Date(shipment.shippedAt))}
            </span>
          )}
        </div>
      </div>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {shipment.itemIds.map((itemId, i) => {
          const item = items.find((it) => it.id === itemId);
          if (!item) return null;
          return (
            <li
              key={`${itemId}-${i}`}
              className="rounded-md border border-hairline px-2 py-1 text-xs"
            >
              {item.emoji} {item.name}
              <span className="ml-1 text-ink-muted">
                [{item.category} / {item.rarity}]
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
