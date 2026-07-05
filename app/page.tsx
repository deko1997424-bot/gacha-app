import Link from "next/link";
import Artwork from "@/components/art/Artwork";
import Tracker from "@/components/Tracker";
import {
  GACHA_PRICE_MULTI10,
  GACHA_PRICE_SINGLE,
  illustrators,
  items,
} from "@/lib/seed";

export default function HomePage() {
  return (
    <div>
      <Tracker type="view_home" />

      {/* ヒーロー */}
      <section className="mx-auto max-w-3xl px-5 pb-16 pt-20 text-center">
        <p className="text-[11px] tracking-[0.35em] text-ink-muted">
          ILLUSTRATOR GOODS GACHA
        </p>
        <h1 className="mt-5 font-serif text-3xl leading-relaxed tracking-wide sm:text-4xl">
          好きな作家の、
          <br className="sm:hidden" />
          ちいさな宝物を集める。
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-ink-secondary">
          イラストレーターとつくったオリジナルグッズが当たるガチャです。
          シール、アクリルキーホルダー、缶バッジ——
          当たった作品は、後日ていねいに梱包してお届けします。
        </p>
        <p className="mt-4 text-xs tracking-wider text-ink-muted">
          単発 ¥{GACHA_PRICE_SINGLE.toLocaleString()} ・ 10連 ¥
          {GACHA_PRICE_MULTI10.toLocaleString()}(SR以上1点確定)
        </p>
      </section>

      {/* 作家一覧: 交互の特集レイアウト */}
      <section className="mx-auto max-w-5xl px-5 pb-24">
        <div className="flex items-baseline justify-between border-b border-hairline pb-3">
          <h2 className="font-serif text-lg tracking-[0.2em]">参加作家</h2>
          <span className="text-xs text-ink-muted">{illustrators.length}名</span>
        </div>

        <div className="mt-4 divide-y divide-hairline">
          {illustrators.map((ill, idx) => {
            const lineup = items.filter((it) => it.illustratorId === ill.id);
            return (
              <article
                key={ill.id}
                className={`flex flex-col gap-8 py-12 sm:items-center ${
                  idx % 2 === 0 ? "sm:flex-row" : "sm:flex-row-reverse"
                }`}
              >
                <Link
                  href={`/gacha/${ill.id}`}
                  className="block w-full overflow-hidden sm:w-[55%]"
                >
                  <Artwork
                    seed={`${ill.id}-keyvisual`}
                    palette={ill.palette}
                    motif={ill.motif}
                    wide
                    className="aspect-[16/9] w-full transition-transform duration-500 hover:scale-[1.02]"
                  />
                </Link>
                <div className="flex-1">
                  <p className="text-[10px] tracking-[0.3em] text-ink-muted">
                    {ill.nameEn.toUpperCase()}
                  </p>
                  <h3 className="mt-2 font-serif text-2xl tracking-wider">
                    {ill.name}
                  </h3>
                  <p className="mt-4 text-sm leading-7 text-ink-secondary">
                    {ill.bio}
                  </p>
                  <p className="mt-3 text-xs text-ink-muted">
                    グッズ全{lineup.length}種(シークレット1種を含む)
                  </p>
                  <Link
                    href={`/gacha/${ill.id}`}
                    className="group mt-6 inline-flex items-center gap-2 text-sm tracking-wider"
                    style={{ color: ill.palette.deep }}
                  >
                    <span className="border-b border-current pb-0.5 transition-colors group-hover:opacity-70">
                      ガチャページへ
                    </span>
                    <span aria-hidden className="transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
