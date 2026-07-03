import Link from "next/link";
import { notFound } from "next/navigation";
import GachaClient from "@/components/GachaClient";
import Tracker from "@/components/Tracker";
import {
  GACHA_PRICE_MULTI10,
  GACHA_PRICE_SINGLE,
  illustrators,
  items,
} from "@/lib/seed";

export default async function GachaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const illustrator = illustrators.find((i) => i.id === id);
  if (!illustrator) notFound();

  const lineup = items.filter((it) => it.illustratorId === id);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Tracker type="view_illustrator" illustratorId={id} />
      <nav className="mb-6 text-sm text-ink-muted">
        <Link href="/" className="hover:text-foreground">
          イラストレーター一覧
        </Link>
        <span className="mx-2">/</span>
        <span>{illustrator.name}</span>
      </nav>

      <header className="mb-8 flex items-center gap-4">
        <span
          className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full text-4xl"
          style={{ backgroundColor: `${illustrator.themeColor}22` }}
        >
          {illustrator.avatarEmoji}
        </span>
        <div>
          <h1 className="text-2xl font-bold">{illustrator.name} コラボガチャ</h1>
          <p className="mt-1 text-sm text-ink-secondary">{illustrator.bio}</p>
          <Link
            href={`/collection/${illustrator.id}`}
            className="mt-2 inline-block text-sm text-accent underline"
          >
            コレクションを確認する →
          </Link>
        </div>
      </header>

      <GachaClient
        illustrator={illustrator}
        lineup={lineup}
        priceSingle={GACHA_PRICE_SINGLE}
        priceMulti10={GACHA_PRICE_MULTI10}
      />
    </div>
  );
}
