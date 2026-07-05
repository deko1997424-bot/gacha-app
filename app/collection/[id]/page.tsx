import Link from "next/link";
import { notFound } from "next/navigation";
import Artwork from "@/components/art/Artwork";
import RarityChip from "@/components/RarityChip";
import Tracker from "@/components/Tracker";
import { getCurrentUser } from "@/lib/auth";
import { illustrators, items } from "@/lib/seed";
import { getOwnedItemIds } from "@/lib/store";
import type { Illustrator, Item, Rarity } from "@/lib/types";

export const dynamic = "force-dynamic";

const rarityOrder: Record<Rarity, number> = { N: 0, R: 1, SR: 2, SSR: 3 };

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const illustrator = illustrators.find((i) => i.id === id);
  if (!illustrator) notFound();

  const user = await getCurrentUser();
  const lineup = items
    .filter((it) => it.illustratorId === id)
    .sort((a, b) => rarityOrder[b.rarity] - rarityOrder[a.rarity]);
  const owned = new Set(user ? getOwnedItemIds(user.id, id) : []);
  const rate = Math.round((owned.size / lineup.length) * 100);
  const complete = owned.size === lineup.length;
  const { palette } = illustrator;

  return (
    <div
      style={{
        background: `light-dark(${palette.washLight}, ${palette.washDark})`,
      }}
    >
      <Tracker type="view_collection" illustratorId={id} />
      <div className="mx-auto max-w-4xl px-5 pb-24 pt-8">
        <nav className="text-xs tracking-wider text-ink-muted">
          <Link href="/" className="hover:text-foreground">
            作家一覧
          </Link>
          <span className="mx-2">/</span>
          <Link href={`/gacha/${id}`} className="hover:text-foreground">
            {illustrator.name}
          </Link>
          <span className="mx-2">/</span>
          <span>コレクション棚</span>
        </nav>

        <header className="mt-10 text-center">
          <p className="text-[10px] tracking-[0.35em] text-ink-muted">COLLECTION</p>
          <h1 className="mt-3 font-serif text-2xl tracking-[0.2em]">
            {illustrator.name} の棚
          </h1>
          {!user && (
            <p className="mx-auto mt-5 max-w-md border border-hairline bg-surface p-3 text-xs leading-5 text-ink-secondary">
              <Link
                href={`/login?next=/collection/${id}`}
                className="underline underline-offset-4 hover:text-foreground"
              >
                ログイン
              </Link>
              すると、あなたの入手状況がこの棚に表示されます。
            </p>
          )}
          <p className="mt-5 font-serif text-sm tracking-[0.15em] text-ink-secondary">
            {complete ? (
              <span style={{ color: palette.deep }}>
                すべての作品が、この棚に揃いました。
              </span>
            ) : (
              <>
                {lineup.length}点のうち {owned.size}点を額装済み({rate}%)
              </>
            )}
          </p>
          <div className="mx-auto mt-4 h-px w-48 overflow-hidden bg-hairline">
            <div
              className="h-full"
              style={{ width: `${rate}%`, backgroundColor: palette.deep }}
            />
          </div>
        </header>

        {/* 作品棚: 段ごとに額装を並べる */}
        <div className="mt-14 space-y-16">
          {chunk(lineup, 4).map((row, ri) => (
            <div key={ri}>
              <div className="grid grid-cols-2 items-end gap-4 px-2 sm:grid-cols-4 sm:gap-7">
                {row.map((item) => (
                  <FramedItem
                    key={item.id}
                    item={item}
                    illustrator={illustrator}
                    owned={owned.has(item.id)}
                  />
                ))}
              </div>
              {/* 棚板 */}
              <div className="shelf-board mt-3 h-2" />
            </div>
          ))}
        </div>

        <p className="mt-16 text-center">
          <Link
            href={`/gacha/${id}`}
            className="inline-block px-8 py-3 font-serif text-sm tracking-[0.25em] text-white hover:opacity-85"
            style={{ backgroundColor: palette.deep }}
          >
            続きを集めにいく →
          </Link>
        </p>
      </div>
    </div>
  );
}

/** 額装された1点。未入手は黒く塗りつぶしたシルエットで飾られる。 */
function FramedItem({
  item,
  illustrator,
  owned,
}: {
  item: Item;
  illustrator: Illustrator;
  owned: boolean;
}) {
  const secret = item.rarity === "SSR";
  return (
    <figure className="text-center">
      {/* 額縁 */}
      <div className={`p-[7px] ${owned ? "frame-wood" : "frame-wood--unowned"}`}>
        {/* マット(中台紙) */}
        <div className={`p-[7px] ${owned ? "frame-mat" : "frame-mat--unowned"}`}>
          {owned ? (
            <Artwork
              seed={item.id}
              palette={illustrator.palette}
              motif={illustrator.motif}
              className="aspect-square w-full"
            />
          ) : (
            // 未入手: 黒塗りのシルエット
            <div className="relative">
              <Artwork
                seed={item.id}
                palette={illustrator.palette}
                motif={illustrator.motif}
                className="aspect-square w-full"
              />
              <div
                className="absolute inset-0"
                style={{ backgroundColor: "rgba(8,7,5,0.94)" }}
              />
              <span className="absolute inset-0 flex items-center justify-center font-serif text-[11px] tracking-[0.3em] text-neutral-500">
                未入手
              </span>
            </div>
          )}
        </div>
      </div>
      <figcaption className="mt-3">
        <span className="block truncate font-serif text-xs tracking-wider">
          {owned ? item.name : secret ? "??????" : "???"}
        </span>
        <span className="mt-1 block text-[10px] text-ink-muted">{item.category}</span>
        <span className="mt-1 inline-block">
          <RarityChip rarity={item.rarity} />
        </span>
      </figcaption>
    </figure>
  );
}
