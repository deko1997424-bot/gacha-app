import Link from "next/link";
import { notFound } from "next/navigation";
import Tracker from "@/components/Tracker";
import { RARITY_COLOR } from "@/lib/rarity";
import { DEMO_USER_ID, illustrators, items } from "@/lib/seed";
import { getOwnedItemIds } from "@/lib/store";
import type { Item, Rarity } from "@/lib/types";

export const dynamic = "force-dynamic";

const rarityOrder: Record<Rarity, number> = { N: 0, R: 1, SR: 2, SSR: 3 };

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const illustrator = illustrators.find((i) => i.id === id);
  if (!illustrator) notFound();

  const lineup = items
    .filter((it) => it.illustratorId === id)
    .sort((a, b) => rarityOrder[b.rarity] - rarityOrder[a.rarity]);
  const owned = new Set(getOwnedItemIds(DEMO_USER_ID, id));
  const rate = Math.round((owned.size / lineup.length) * 100);
  const complete = owned.size === lineup.length;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Tracker type="view_collection" illustratorId={id} />
      <nav className="mb-6 text-sm text-ink-muted">
        <Link href="/" className="hover:text-foreground">
          イラストレーター一覧
        </Link>
        <span className="mx-2">/</span>
        <Link href={`/gacha/${id}`} className="hover:text-foreground">
          {illustrator.name}
        </Link>
        <span className="mx-2">/</span>
        <span>コレクション</span>
      </nav>

      <header className="mb-6">
        <h1 className="text-2xl font-bold">
          {illustrator.avatarEmoji} {illustrator.name} コレクション
        </h1>
        <div className="mt-4 rounded-xl border border-hairline bg-surface p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-ink-secondary">コンプリート率</span>
            <span className="text-2xl font-bold">
              {owned.size}
              <span className="text-sm font-normal text-ink-muted">
                {" "}/ {lineup.length}種({rate}%)
              </span>
            </span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-hairline">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${rate}%`, backgroundColor: illustrator.themeColor }}
            />
          </div>
          {complete && (
            <p className="mt-3 text-sm font-bold" style={{ color: illustrator.themeColor }}>
              🎉 コンプリートおめでとうございます!
            </p>
          )}
        </div>
      </header>

      <div className="grid grid-cols-3 gap-4 sm:grid-cols-4">
        {lineup.map((item) => (
          <CollectionCard key={item.id} item={item} owned={owned.has(item.id)} />
        ))}
      </div>

      <p className="mt-8 text-center">
        <Link
          href={`/gacha/${id}`}
          className="inline-block rounded-full px-6 py-2.5 font-semibold text-white"
          style={{ backgroundColor: illustrator.themeColor }}
        >
          ガチャを回して集める →
        </Link>
      </p>
    </div>
  );
}

function CollectionCard({ item, owned }: { item: Item; owned: boolean }) {
  if (!owned) {
    // 未入手は黒塗りシルエット表示
    return (
      <div
        className="rounded-xl border border-neutral-700 bg-neutral-950 p-3 text-center"
        aria-label="未入手"
      >
        <div
          className="text-4xl"
          style={{ filter: "brightness(0) invert(0.25)" }}
          aria-hidden
        >
          {item.emoji}
        </div>
        <div className="mt-2 text-xs font-semibold text-neutral-500">???</div>
        <div className="mt-1 text-[11px] text-neutral-600">{item.category}</div>
        <div className="mt-2">
          <span
            className="inline-flex rounded-full px-2 py-0.5 text-xs font-bold text-white"
            style={{ backgroundColor: RARITY_COLOR[item.rarity] }}
          >
            {item.rarity}
          </span>
        </div>
      </div>
    );
  }
  return (
    <div
      className="rounded-xl border-2 bg-surface p-3 text-center"
      style={{ borderColor: RARITY_COLOR[item.rarity] }}
    >
      <div className="text-4xl">{item.emoji}</div>
      <div className="mt-2 text-xs font-semibold leading-tight">{item.name}</div>
      <div className="mt-1 text-[11px] text-ink-muted">{item.category}</div>
      <div className="mt-2">
        <span
          className="inline-flex rounded-full px-2 py-0.5 text-xs font-bold text-white"
          style={{ backgroundColor: RARITY_COLOR[item.rarity] }}
        >
          {item.rarity}
        </span>
      </div>
    </div>
  );
}
