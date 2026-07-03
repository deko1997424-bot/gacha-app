import Link from "next/link";
import Tracker from "@/components/Tracker";
import { GACHA_PRICE_MULTI10, GACHA_PRICE_SINGLE, illustrators, items } from "@/lib/seed";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Tracker type="view_home" />
      <section className="mb-10 text-center">
        <h1 className="text-3xl font-bold tracking-tight">
          好きなイラストレーターのグッズを当てよう
        </h1>
        <p className="mt-3 text-ink-secondary">
          イラストレーターを選んでガチャを回すと、シールやアクリルキーホルダーなどの
          コラボグッズが当たります。当選したグッズは後日ご自宅へ発送されます。
        </p>
        <p className="mt-2 text-sm text-ink-muted">
          単発 ¥{GACHA_PRICE_SINGLE.toLocaleString()} / 10連 ¥
          {GACHA_PRICE_MULTI10.toLocaleString()}(SR以上1枚確定)
        </p>
      </section>

      <section className="grid gap-6 sm:grid-cols-2">
        {illustrators.map((ill) => {
          const lineup = items.filter((it) => it.illustratorId === ill.id);
          const ssr = lineup.find((it) => it.rarity === "SSR");
          return (
            <Link
              key={ill.id}
              href={`/gacha/${ill.id}`}
              className="group rounded-2xl border border-hairline bg-surface p-6 transition-shadow hover:shadow-lg"
            >
              <div className="flex items-center gap-4">
                <span
                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-3xl"
                  style={{ backgroundColor: `${ill.themeColor}22` }}
                >
                  {ill.avatarEmoji}
                </span>
                <div>
                  <h2 className="text-xl font-bold">{ill.name}</h2>
                  <p className="text-xs text-ink-muted">{ill.nameEn}</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                {ill.bio}
              </p>
              <div className="mt-4 flex items-center justify-between text-sm">
                <span className="text-ink-muted">
                  全{lineup.length}種 / シークレット「{ssr?.name}」
                </span>
                <span
                  className="rounded-full px-4 py-1.5 font-semibold text-white transition-transform group-hover:scale-105"
                  style={{ backgroundColor: ill.themeColor }}
                >
                  ガチャを回す →
                </span>
              </div>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
