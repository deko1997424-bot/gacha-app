import Link from "next/link";
import { redirect } from "next/navigation";
import Artwork from "@/components/art/Artwork";
import RarityChip from "@/components/RarityChip";
import { getCurrentUser } from "@/lib/auth";
import { illustrators, items } from "@/lib/seed";
import { getShipments } from "@/lib/store";

export const dynamic = "force-dynamic";

const dateFmt = new Intl.DateTimeFormat("ja-JP", {
  month: "numeric",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export default async function MyPage() {
  const me = await getCurrentUser();
  if (!me) redirect("/login?next=/mypage");
  const myShipments = getShipments().filter((s) => s.userId === me.id);

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <p className="text-[10px] tracking-[0.35em] text-ink-muted">MY PAGE</p>
      <h1 className="mt-2 font-serif text-2xl tracking-[0.15em]">マイページ</h1>

      <section className="mt-8 border border-hairline bg-surface p-6">
        <h2 className="text-[11px] tracking-[0.25em] text-ink-muted">お届け先</h2>
        <p className="mt-3 font-serif tracking-wider">{me.name}</p>
        <p className="mt-1 text-sm text-ink-secondary">
          〒{me.postalCode} {me.address}
        </p>
      </section>

      <section className="mt-12">
        <div className="flex items-baseline justify-between border-b border-hairline pb-3">
          <h2 className="font-serif text-lg tracking-[0.2em]">お届けの記録</h2>
          <span className="text-xs text-ink-muted">{myShipments.length}件</span>
        </div>

        {myShipments.length === 0 ? (
          <p className="mt-8 text-center text-sm leading-7 text-ink-secondary">
            まだ包みをひらいていません。
            <br />
            <Link href="/" className="underline underline-offset-4 hover:text-foreground">
              作家一覧からガチャをひらく →
            </Link>
          </p>
        ) : (
          <ul className="mt-6 space-y-4">
            {myShipments.map((shp) => {
              const ill = illustrators.find((i) => i.id === shp.illustratorId);
              return (
                <li key={shp.id} className="border border-hairline bg-surface p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-serif text-sm tracking-wider">
                      {ill?.name}({shp.itemIds.length}点)
                    </span>
                    {shp.status === "pending" ? (
                      <span className="border border-hairline px-2.5 py-0.5 text-[11px] tracking-wider text-ink-secondary">
                        発送準備中
                      </span>
                    ) : (
                      <span
                        className="border px-2.5 py-0.5 text-[11px] tracking-wider"
                        style={{ borderColor: "var(--good)", color: "var(--good)" }}
                      >
                        発送済み
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-ink-muted">
                    ガチャ実行 {dateFmt.format(new Date(shp.createdAt))}
                    {shp.shippedAt &&
                      ` ・ 発送 ${dateFmt.format(new Date(shp.shippedAt))}`}
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {shp.itemIds.map((itemId, i) => {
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
                          <span>{item.name}</span>
                          <RarityChip rarity={item.rarity} />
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
