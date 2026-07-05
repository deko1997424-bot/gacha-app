"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useSyncExternalStore } from "react";
import GoodsMockup from "@/components/art/GoodsMockup";
import RarityChip from "@/components/RarityChip";
import { RARITY_RATE } from "@/lib/rarity";
import type { GachaKind, Illustrator, Item } from "@/lib/types";

type Phase = "idle" | "untie" | "open" | "reveal";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const PHASE_TEXT: Record<Phase, string> = {
  idle: "包みをひとつ、お選びください",
  untie: "リボンをほどいています……",
  open: "包み紙をひらいています……",
  reveal: "本日の出会いはこちらでした",
};

// 開封演出スキップ設定: localStorageを外部ストアとして購読する
const SKIP_STORAGE_KEY = "gacha-skip-ritual";
const skipListeners = new Set<() => void>();
const skipStore = {
  subscribe(listener: () => void) {
    skipListeners.add(listener);
    return () => skipListeners.delete(listener);
  },
  get: () => localStorage.getItem(SKIP_STORAGE_KEY) === "1",
  getServer: () => false,
  set(value: boolean) {
    localStorage.setItem(SKIP_STORAGE_KEY, value ? "1" : "0");
    skipListeners.forEach((l) => l());
  },
};

export default function GachaClient({
  illustrator,
  lineup,
  priceSingle,
  priceMulti10,
  loggedIn,
}: {
  illustrator: Illustrator;
  lineup: Item[];
  priceSingle: number;
  priceMulti10: number;
  loggedIn: boolean;
}) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const [results, setResults] = useState<Item[]>([]);
  const [error, setError] = useState<string | null>(null);
  const skipRitual = useSyncExternalStore(
    skipStore.subscribe,
    skipStore.get,
    skipStore.getServer,
  );
  const busy = useRef(false);
  const { palette, motif } = illustrator;

  const toggleSkip = (checked: boolean) => skipStore.set(checked);

  async function pull(kind: GachaKind) {
    if (busy.current) return;
    if (!loggedIn) {
      router.push(`/login?next=/gacha/${illustrator.id}`);
      return;
    }
    busy.current = true;
    setError(null);
    setResults([]);
    try {
      const res = fetch("/api/gacha", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ illustratorId: illustrator.id, kind }),
      });
      if (!skipRitual) {
        setPhase("untie");
        await sleep(1100);
        setPhase("open");
        await sleep(1000);
      }
      const response = await res;
      if (response.status === 401) {
        router.push(`/login?next=/gacha/${illustrator.id}`);
        return;
      }
      const data = await response.json();
      if (data.error) throw new Error(data.error);
      setResults(data.results as Item[]);
      setPhase("reveal");
    } catch {
      setError("ガチャの実行に失敗しました。もう一度お試しください。");
      setPhase("idle");
    } finally {
      busy.current = false;
    }
  }

  const hasSecret = results.some((it) => it.rarity === "SSR");
  const idleOrDone = phase === "idle" || phase === "reveal";

  return (
    <div>
      {/* 開封の儀式 */}
      <div className="mx-auto max-w-xl border border-hairline bg-surface px-6 py-12">
        <p className="text-center font-serif text-sm tracking-[0.2em] text-ink-secondary" role="status">
          {phase === "reveal" && hasSecret
            ? "——シークレットが、あなたのもとへ。"
            : PHASE_TEXT[phase]}
        </p>

        {/* 包み */}
        {phase !== "reveal" && (
          <div className="mt-10 flex justify-center">
            <div
              className={`relative h-48 w-48 ${phase === "idle" ? "animate-package-float" : ""} ${
                phase === "open" ? "animate-paper-open" : ""
              }`}
            >
              {/* 包み紙 */}
              <div
                className="absolute inset-0 border"
                style={{
                  backgroundColor: "#f7f2e9",
                  borderColor: "#e3ddce",
                  boxShadow: "0 14px 30px -18px rgba(30,25,15,0.45)",
                }}
              />
              {/* 包み紙の折り目 */}
              <div
                className="absolute inset-x-0 top-0 h-1/2 origin-top border-b"
                style={{ borderColor: "#e9e3d4", background: "linear-gradient(#faf6ee, #f4eee1)" }}
              />
              {/* リボン */}
              <div
                className={`absolute left-0 right-0 top-1/2 h-6 -translate-y-1/2 ${
                  phase !== "idle" ? "animate-ribbon-h" : ""
                }`}
                style={{ backgroundColor: palette.primary, opacity: 0.9 }}
              />
              <div
                className={`absolute bottom-0 top-0 left-1/2 w-6 -translate-x-1/2 ${
                  phase !== "idle" ? "animate-ribbon-v" : ""
                }`}
                style={{ backgroundColor: palette.primary, opacity: 0.9 }}
              />
              {/* 結び目 */}
              <div
                className={`absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full ${
                  phase !== "idle" ? "animate-knot-away" : ""
                }`}
                style={{ backgroundColor: palette.deep }}
              >
                <div className="h-4 w-4 rounded-full border-2 border-white/60" />
              </div>
              {/* 開封時の光 */}
              {phase === "open" && (
                <div
                  className="absolute inset-0 animate-inner-light rounded-full"
                  style={{
                    background: `radial-gradient(circle, ${palette.soft} 0%, transparent 65%)`,
                  }}
                />
              )}
            </div>
          </div>
        )}

        {/* 結果 */}
        {phase === "reveal" && (
          <div className="mt-8">
            <div
              className={`grid gap-5 ${
                results.length === 1
                  ? "mx-auto max-w-[180px] grid-cols-1"
                  : "grid-cols-2 sm:grid-cols-5"
              }`}
            >
              {results.map((item, i) => (
                <figure
                  key={`${item.id}-${i}`}
                  className="animate-item-rise text-center"
                  style={{ animationDelay: `${i * (skipRitual ? 0.04 : 0.18)}s` }}
                >
                  <div
                    className={
                      item.rarity === "SSR"
                        ? "animate-secret-shimmer bg-surface"
                        : ""
                    }
                  >
                    <GoodsMockup item={item} palette={palette} motif={motif} className="w-full" />
                  </div>
                  <figcaption className="mt-2">
                    <span className="block text-[11px] font-medium leading-tight">
                      {item.name}
                    </span>
                    <span className="mt-1 block text-[10px] text-ink-muted">
                      {item.category}
                    </span>
                    <span className="mt-1 inline-block">
                      <RarityChip rarity={item.rarity} />
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
            <p className="mt-8 text-center text-xs leading-6 text-ink-muted">
              当選グッズは後日発送いたします。発送状況は
              <Link href="/mypage" className="mx-1 underline underline-offset-4 hover:text-foreground">
                マイページ
              </Link>
              から、コンプリート状況は
              <Link
                href={`/collection/${illustrator.id}`}
                className="mx-1 underline underline-offset-4 hover:text-foreground"
              >
                コレクション棚
              </Link>
              からご確認いただけます。
            </p>
          </div>
        )}

        {/* ボタン */}
        <div className="mx-auto mt-10 flex max-w-sm gap-3">
          <button
            onClick={() => pull("single")}
            disabled={!idleOrDone}
            className="flex-1 border py-3 text-sm tracking-[0.15em] transition-opacity hover:opacity-75 disabled:opacity-30"
            style={{ borderColor: palette.deep, color: palette.deep }}
          >
            単発 ¥{priceSingle.toLocaleString()}
          </button>
          <button
            onClick={() => pull("multi10")}
            disabled={!idleOrDone}
            className="flex-1 py-3 text-sm tracking-[0.15em] text-white transition-opacity hover:opacity-85 disabled:opacity-30"
            style={{ backgroundColor: palette.deep }}
          >
            10連 ¥{priceMulti10.toLocaleString()}
          </button>
        </div>
        <p className="mt-3 text-center text-[11px] tracking-wider text-ink-muted">
          10連はSR以上1点確定 ・ 提供割合 N {RARITY_RATE.N} / R {RARITY_RATE.R} / SR{" "}
          {RARITY_RATE.SR} / SECRET {RARITY_RATE.SSR}
        </p>
        <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 text-xs text-ink-secondary">
          <input
            type="checkbox"
            checked={skipRitual}
            onChange={(e) => toggleSkip(e.target.checked)}
            className="h-3.5 w-3.5 accent-current"
          />
          開封演出をスキップする
        </label>
        {!loggedIn && (
          <p className="mt-4 border-t border-hairline pt-4 text-center text-xs leading-5 text-ink-muted">
            ガチャを回すには
            <Link
              href={`/login?next=/gacha/${illustrator.id}`}
              className="mx-1 underline underline-offset-4 hover:text-foreground"
            >
              ログイン
            </Link>
            が必要です(お届け先の登録のため)
          </p>
        )}
        {error && <p className="mt-3 text-center text-sm text-red-600">{error}</p>}
      </div>

      {/* ラインナップ: 横スクロールの棚 */}
      <section className="mt-16">
        <div className="flex items-baseline justify-between border-b border-hairline pb-3">
          <h2 className="font-serif text-lg tracking-[0.2em]">ラインナップ</h2>
          <span className="text-xs text-ink-muted">全{lineup.length}種</span>
        </div>
        <div className="-mx-5 mt-6 overflow-x-auto px-5 pb-4">
          <div className="flex w-max gap-6">
            {lineup.map((item) => {
              const secret = item.rarity === "SSR";
              return (
                <figure key={item.id} className="w-32 shrink-0 text-center">
                  <GoodsMockup
                    item={item}
                    palette={palette}
                    motif={motif}
                    silhouette={secret}
                    className="w-full"
                  />
                  <figcaption className="mt-2">
                    <span className="block truncate text-[11px] font-medium">
                      {secret ? "??????" : item.name}
                    </span>
                    <span className="mt-0.5 block text-[10px] text-ink-muted">
                      {item.category}
                    </span>
                    <span className="mt-1 inline-block">
                      <RarityChip rarity={item.rarity} />
                    </span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
