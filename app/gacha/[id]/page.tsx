import Link from "next/link";
import { notFound } from "next/navigation";
import Artwork from "@/components/art/Artwork";
import GachaClient from "@/components/GachaClient";
import Tracker from "@/components/Tracker";
import { getCurrentUser } from "@/lib/auth";
import {
  GACHA_PRICE_MULTI10,
  GACHA_PRICE_SINGLE,
  illustrators,
  items,
} from "@/lib/seed";
import type { Rarity } from "@/lib/types";

const rarityOrder: Record<Rarity, number> = { N: 0, R: 1, SR: 2, SSR: 3 };

export default async function GachaPage({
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
  const { palette, motif } = illustrator;

  return (
    // 作家ごとにページ全体の色が切り替わる背景ウォッシュ
    <div
      style={{
        background: `light-dark(${palette.washLight}, ${palette.washDark})`,
      }}
    >
      <Tracker type="view_illustrator" illustratorId={id} />

      {/* キービジュアル */}
      <div className="relative">
        <Artwork
          seed={`${id}-keyvisual`}
          palette={palette}
          motif={motif}
          wide
          className="h-52 w-full sm:h-72"
        />
        <div
          className="absolute inset-x-0 bottom-0 h-24"
          style={{
            background: `linear-gradient(transparent, light-dark(${palette.washLight}, ${palette.washDark}))`,
          }}
        />
      </div>

      <div className="mx-auto max-w-4xl px-5 pb-24">
        <nav className="pt-6 text-xs tracking-wider text-ink-muted">
          <Link href="/" className="hover:text-foreground">
            作家一覧
          </Link>
          <span className="mx-2">/</span>
          <span>{illustrator.name}</span>
        </nav>

        {/* 作家プロフィール */}
        <header className="mt-10 text-center">
          <p className="text-[10px] tracking-[0.35em] text-ink-muted">
            {illustrator.nameEn.toUpperCase()}
          </p>
          <h1 className="mt-3 font-serif text-3xl tracking-[0.15em]">
            {illustrator.name}
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-ink-secondary">
            {illustrator.bio}
          </p>
          <ul className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {illustrator.sns.map((s) => (
              <li key={s.label}>
                <a
                  href={s.url}
                  className="text-xs tracking-wider text-ink-muted underline underline-offset-4 hover:text-foreground"
                >
                  {s.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </header>

        {/* 代表作ギャラリー */}
        <section className="mt-14">
          <h2 className="text-center text-[11px] tracking-[0.3em] text-ink-muted">
            REPRESENTATIVE WORKS
          </h2>
          <div className="mt-6 grid grid-cols-3 gap-4 sm:gap-8">
            {illustrator.works.map((title, i) => (
              <figure key={title} className="text-center">
                <div className="border border-hairline bg-surface p-2 sm:p-3">
                  <Artwork
                    seed={`${id}-work-${i}`}
                    palette={palette}
                    motif={motif}
                    className="aspect-square w-full"
                  />
                </div>
                <figcaption className="mt-2 font-serif text-xs tracking-wider text-ink-secondary">
                  「{title}」
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* ガチャ */}
        <section className="mt-20">
          <div className="mb-8 text-center">
            <h2 className="font-serif text-xl tracking-[0.25em]">
              {illustrator.name} の包み
            </h2>
            <p className="mt-3 text-xs leading-6 text-ink-muted">
              ひと包みに、作家のグッズが一点。
              <br className="sm:hidden" />
              何が届くかは、ひらくまでのお楽しみ。
            </p>
          </div>
          <GachaClient
            illustrator={illustrator}
            lineup={lineup}
            priceSingle={GACHA_PRICE_SINGLE}
            priceMulti10={GACHA_PRICE_MULTI10}
            loggedIn={!!user}
          />
        </section>

        <p className="mt-14 text-center">
          <Link
            href={`/collection/${id}`}
            className="inline-block border-b pb-1 font-serif text-sm tracking-[0.2em] hover:opacity-70"
            style={{ borderColor: palette.deep, color: palette.deep }}
          >
            あなたのコレクション棚を見る →
          </Link>
        </p>
      </div>
    </div>
  );
}
