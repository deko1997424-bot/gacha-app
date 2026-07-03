import Link from "next/link";
import { DEMO_USER_ID, illustrators, items, users } from "@/lib/seed";
import { getShipments } from "@/lib/store";

export const dynamic = "force-dynamic";

const dateFmt = new Intl.DateTimeFormat("ja-JP", {
  month: "numeric",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export default function MyPage() {
  const me = users.find((u) => u.id === DEMO_USER_ID)!;
  const myShipments = getShipments().filter((s) => s.userId === DEMO_USER_ID);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold">マイページ</h1>

      <section className="mt-6 rounded-xl border border-hairline bg-surface p-5">
        <h2 className="text-sm font-bold text-ink-muted">お届け先</h2>
        <p className="mt-2 font-semibold">{me.name}</p>
        <p className="text-sm text-ink-secondary">
          〒{me.postalCode} {me.address}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-bold">発送状況</h2>
        {myShipments.length === 0 ? (
          <p className="mt-4 rounded-xl border border-hairline bg-surface p-6 text-center text-sm text-ink-secondary">
            まだガチャを回していません。
            <Link href="/" className="ml-1 text-accent underline">
              イラストレーターを選んでガチャを回す →
            </Link>
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {myShipments.map((shp) => {
              const ill = illustrators.find((i) => i.id === shp.illustratorId);
              return (
                <li
                  key={shp.id}
                  className="rounded-xl border border-hairline bg-surface p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold">
                      {ill?.avatarEmoji} {ill?.name}({shp.itemIds.length}点)
                    </span>
                    {shp.status === "pending" ? (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800 dark:bg-amber-900 dark:text-amber-200">
                        発送準備中
                      </span>
                    ) : (
                      <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-bold text-green-800 dark:bg-green-900 dark:text-green-200">
                        発送済み
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-ink-muted">
                    ガチャ実行: {dateFmt.format(new Date(shp.createdAt))}
                    {shp.shippedAt &&
                      ` / 発送: ${dateFmt.format(new Date(shp.shippedAt))}`}
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {shp.itemIds.map((itemId, i) => {
                      const item = items.find((it) => it.id === itemId);
                      if (!item) return null;
                      return (
                        <li
                          key={`${itemId}-${i}`}
                          className="rounded-md border border-hairline px-2 py-1 text-xs"
                        >
                          {item.emoji} {item.name}
                          <span className="ml-1 text-ink-muted">[{item.rarity}]</span>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
