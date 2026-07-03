"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { RARITY_COLOR, RARITY_LABEL, RARITY_RATE } from "@/lib/rarity";
import type { GachaKind, Illustrator, Item, Rarity } from "@/lib/types";

type Phase = "idle" | "shaking" | "capsule" | "burst" | "reveal";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function GachaClient({
  illustrator,
  lineup,
  priceSingle,
  priceMulti10,
}: {
  illustrator: Illustrator;
  lineup: Item[];
  priceSingle: number;
  priceMulti10: number;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [results, setResults] = useState<Item[]>([]);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);

  async function pull(kind: GachaKind) {
    if (busy.current) return;
    busy.current = true;
    setError(null);
    setResults([]);
    try {
      setPhase("shaking");
      const res = fetch("/api/gacha", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ illustratorId: illustrator.id, kind }),
      });
      await sleep(1500); // ハンドルを回す演出
      setPhase("capsule");
      await sleep(900); // カプセルが落ちる
      const data = await (await res).json();
      if (data.error) throw new Error(data.error);
      setPhase("burst");
      await sleep(500); // カプセルが開く
      setResults(data.results as Item[]);
      setPhase("reveal");
    } catch {
      setError("ガチャの実行に失敗しました。もう一度お試しください。");
      setPhase("idle");
    } finally {
      busy.current = false;
    }
  }

  const hasSSR = results.some((it) => it.rarity === "SSR");

  return (
    <div>
      {/* ガチャマシン */}
      <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-hairline bg-surface p-8">
        <div
          className={`relative flex h-44 w-44 items-center justify-center rounded-full border-8 text-7xl ${
            phase === "shaking" ? "animate-capsule-shake" : ""
          }`}
          style={{
            borderColor: illustrator.themeColor,
            backgroundColor: `${illustrator.themeColor}18`,
          }}
          aria-hidden
        >
          {illustrator.avatarEmoji}
          {(phase === "capsule" || phase === "burst") && (
            <span
              className={`absolute -bottom-6 text-6xl ${
                phase === "capsule" ? "animate-capsule-drop" : "animate-capsule-burst"
              }`}
            >
              🔮
            </span>
          )}
        </div>

        <p className="mt-8 h-5 text-sm text-ink-muted" role="status">
          {phase === "shaking" && "ハンドルを回しています…"}
          {phase === "capsule" && "カプセルが出てきた!"}
          {phase === "burst" && "オープン!"}
          {phase === "idle" && "ボタンを押してガチャを回そう"}
          {phase === "reveal" && (hasSSR ? "✨ シークレット排出!おめでとう!" : "結果はこちら!")}
        </p>

        <div className="mt-4 flex w-full gap-3">
          <button
            onClick={() => pull("single")}
            disabled={phase !== "idle" && phase !== "reveal"}
            className="flex-1 rounded-xl border-2 py-3 font-bold transition-transform hover:scale-105 disabled:opacity-40 disabled:hover:scale-100"
            style={{ borderColor: illustrator.themeColor, color: illustrator.themeColor }}
          >
            単発 ¥{priceSingle.toLocaleString()}
          </button>
          <button
            onClick={() => pull("multi10")}
            disabled={phase !== "idle" && phase !== "reveal"}
            className="flex-1 rounded-xl py-3 font-bold text-white transition-transform hover:scale-105 disabled:opacity-40 disabled:hover:scale-100"
            style={{ backgroundColor: illustrator.themeColor }}
          >
            10連 ¥{priceMulti10.toLocaleString()}
          </button>
        </div>
        <p className="mt-2 text-xs text-ink-muted">10連はSR以上1枚確定</p>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      </div>

      {/* 結果 */}
      {phase === "reveal" && (
        <section className="mt-10">
          <h2 className="text-center text-xl font-bold">ガチャ結果</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
            {results.map((item, i) => (
              <ResultCard key={`${item.id}-${i}`} item={item} index={i} />
            ))}
          </div>
          <p className="mt-6 text-center text-sm text-ink-secondary">
            当選グッズは後日発送されます。発送状況は
            <Link href="/mypage" className="mx-1 text-accent underline">
              マイページ
            </Link>
            で確認できます。
          </p>
          <p className="mt-2 text-center text-sm">
            <Link
              href={`/collection/${illustrator.id}`}
              className="text-accent underline"
            >
              コレクションのコンプ状況を見る →
            </Link>
          </p>
        </section>
      )}

      {/* ラインナップ・提供割合 */}
      <section className="mt-12">
        <h2 className="text-lg font-bold">ラインナップ(全{lineup.length}種)</h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-hairline bg-surface">
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="border-b border-hairline text-left text-xs text-ink-muted">
                <th className="px-4 py-2 font-medium">グッズ</th>
                <th className="px-4 py-2 font-medium">種類</th>
                <th className="px-4 py-2 font-medium">レアリティ</th>
              </tr>
            </thead>
            <tbody>
              {[...lineup]
                .sort((a, b) => rarityOrder(b.rarity) - rarityOrder(a.rarity))
                .map((item) => (
                  <tr key={item.id} className="border-b border-hairline last:border-0">
                    <td className="px-4 py-2">
                      {item.rarity === "SSR" ? (
                        <span className="text-ink-muted">??????(シークレット)</span>
                      ) : (
                        <>
                          <span className="mr-2">{item.emoji}</span>
                          {item.name}
                        </>
                      )}
                    </td>
                    <td className="px-4 py-2 text-ink-secondary">{item.category}</td>
                    <td className="px-4 py-2">
                      <RarityBadge rarity={item.rarity} />
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-ink-muted">
          提供割合: N {RARITY_RATE.N} / R {RARITY_RATE.R} / SR {RARITY_RATE.SR} / SSR{" "}
          {RARITY_RATE.SSR}
        </p>
      </section>
    </div>
  );
}

function rarityOrder(r: Rarity): number {
  return { N: 0, R: 1, SR: 2, SSR: 3 }[r];
}

export function RarityBadge({ rarity }: { rarity: Rarity }) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold text-white"
      style={{ backgroundColor: RARITY_COLOR[rarity] }}
      title={RARITY_LABEL[rarity]}
    >
      {rarity}
    </span>
  );
}

function ResultCard({ item, index }: { item: Item; index: number }) {
  const isSSR = item.rarity === "SSR";
  return (
    <div
      className={`animate-card-reveal rounded-xl border-2 bg-surface p-3 text-center ${
        isSSR ? "animate-ssr-glow" : ""
      }`}
      style={{
        borderColor: RARITY_COLOR[item.rarity],
        animationDelay: `${index * 0.15}s`,
      }}
    >
      <div className="text-4xl">{item.emoji}</div>
      <div className="mt-2 text-xs font-semibold leading-tight">{item.name}</div>
      <div className="mt-1 text-[11px] text-ink-muted">{item.category}</div>
      <div className="mt-2">
        <RarityBadge rarity={item.rarity} />
      </div>
    </div>
  );
}
