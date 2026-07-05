import Artwork from "@/components/art/Artwork";
import RarityChip from "@/components/RarityChip";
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
    <div className="space-y-12">
      <section>
        <h2 className="font-serif text-lg tracking-[0.15em]">
          本日発送するグッズ
          <span className="ml-3 align-middle border border-hairline px-2.5 py-0.5 text-sm tracking-wider text-ink-secondary">
            {pending.length}件
          </span>
        </h2>
        <p className="mt-2 text-sm text-ink-muted">
          ガチャで当選し、まだ発送していない注文の一覧です。梱包が終わったら「発送済みにする」を押してください。
        </p>
        {pending.length === 0 ? (
          <p className="mt-6 border border-hairline bg-surface p-8 text-center text-sm text-ink-secondary">
            発送待ちはありません。
          </p>
        ) : (
          <div className="mt-5 space-y-3">
            {pending.map((shp) => (
              <ShipmentCard key={shp.id} shipment={shp} actionable />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-serif text-lg tracking-[0.15em]">発送済み(直近20件)</h2>
        <div className="mt-5 space-y-3 opacity-75">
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
    <div className="border border-hairline bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-3 text-sm">
            <span className="font-semibold">{user?.name}</span>
            <span className="text-xs text-ink-muted">
              注文 {shipment.orderId} ・ {dateFmt.format(new Date(shipment.createdAt))}
            </span>
          </div>
          <p className="mt-1 text-sm text-ink-secondary">
            〒{user?.postalCode} {user?.address}
          </p>
          <p className="text-xs text-ink-muted">{user?.phone}</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-serif text-sm tracking-wider text-ink-secondary">
            {ill?.name}
          </span>
          {actionable ? (
            <ShipButton shipmentId={shipment.id} />
          ) : (
            <span className="text-xs text-ink-muted">
              発送 {shipment.shippedAt && dateFmt.format(new Date(shipment.shippedAt))}
            </span>
          )}
        </div>
      </div>
      <ul className="mt-4 flex flex-wrap gap-2">
        {shipment.itemIds.map((itemId, i) => {
          const item = items.find((it) => it.id === itemId);
          if (!item || !ill) return null;
          return (
            <li
              key={`${itemId}-${i}`}
              className="flex items-center gap-2 border border-hairline px-2 py-1.5 text-xs"
            >
              <Artwork
                seed={item.id}
                palette={ill.palette}
                motif={ill.motif}
                className="h-6 w-6 shrink-0"
              />
              <span>
                {item.name}
                <span className="ml-1.5 text-ink-muted">{item.category}</span>
              </span>
              <RarityChip rarity={item.rarity} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
