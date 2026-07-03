"use client";

import { useMemo, useRef, useState } from "react";
import type { DailyPoint, FunnelStage } from "@/lib/analytics";

const yen = (v: number) => `¥${v.toLocaleString()}`;

export function StatTile({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note?: string;
}) {
  return (
    <div className="rounded-xl border border-hairline bg-surface p-4">
      <div className="text-xs text-ink-muted">{label}</div>
      <div className="mt-1 text-2xl font-semibold">{value}</div>
      {note && <div className="mt-1 text-xs text-ink-muted">{note}</div>}
    </div>
  );
}

/** 日別売上の折れ線(単一系列・ホバーで十字線+ツールチップ) */
export function RevenueLineChart({ points }: { points: DailyPoint[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const W = 640;
  const H = 220;
  const PAD = { top: 16, right: 16, bottom: 28, left: 56 };
  const iw = W - PAD.left - PAD.right;
  const ih = H - PAD.top - PAD.bottom;

  const { max, ticks } = useMemo(() => {
    const rawMax = Math.max(...points.map((p) => p.revenue), 1);
    // きりの良い上限に丸める
    const step = Math.pow(10, Math.floor(Math.log10(rawMax)));
    const max = Math.ceil(rawMax / step) * step;
    const ticks = [0, max / 2, max];
    return { max, ticks };
  }, [points]);

  const x = (i: number) => PAD.left + (i / (points.length - 1)) * iw;
  const y = (v: number) => PAD.top + ih - (v / max) * ih;

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p.revenue).toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L${x(points.length - 1).toFixed(1)},${PAD.top + ih} L${PAD.left},${PAD.top + ih} Z`;

  function onMove(e: React.MouseEvent<SVGSVGElement>) {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const i = Math.round(((px - PAD.left) / iw) * (points.length - 1));
    setHover(Math.max(0, Math.min(points.length - 1, i)));
  }

  const last = points[points.length - 1];

  return (
    <div className="relative">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
        role="img"
        aria-label="日別売上の推移"
      >
        {/* グリッド線(ヘアライン) */}
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={y(t)}
              y2={y(t)}
              stroke="var(--gridline)"
              strokeWidth="1"
            />
            <text
              x={PAD.left - 8}
              y={y(t) + 4}
              textAnchor="end"
              fontSize="11"
              fill="var(--ink-muted)"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {t >= 1000 ? `${(t / 1000).toLocaleString()}k` : t}
            </text>
          </g>
        ))}
        {/* x軸ラベル(間引き) */}
        {points.map((p, i) =>
          i % 2 === 0 ? (
            <text
              key={p.label}
              x={x(i)}
              y={H - 8}
              textAnchor="middle"
              fontSize="11"
              fill="var(--ink-muted)"
            >
              {p.label}
            </text>
          ) : null,
        )}
        {/* エリアウォッシュ + 折れ線 */}
        <path d={areaPath} fill="var(--series-1)" opacity="0.1" />
        <path
          d={linePath}
          fill="none"
          stroke="var(--series-1)"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {/* 終端ドット(サーフェスリング付き)+ 終端ラベル */}
        <circle
          cx={x(points.length - 1)}
          cy={y(last.revenue)}
          r="6"
          fill="var(--series-1)"
          stroke="var(--surface)"
          strokeWidth="2"
        />
        <text
          x={x(points.length - 1) - 8}
          y={y(last.revenue) - 10}
          textAnchor="end"
          fontSize="11"
          fontWeight="600"
          fill="var(--foreground)"
        >
          {yen(last.revenue)}
        </text>
        {/* ホバー十字線 */}
        {hover !== null && (
          <g pointerEvents="none">
            <line
              x1={x(hover)}
              x2={x(hover)}
              y1={PAD.top}
              y2={PAD.top + ih}
              stroke="var(--baseline)"
              strokeWidth="1"
            />
            <circle
              cx={x(hover)}
              cy={y(points[hover].revenue)}
              r="5"
              fill="var(--series-1)"
              stroke="var(--surface)"
              strokeWidth="2"
            />
          </g>
        )}
      </svg>
      {hover !== null && (
        <div
          className="pointer-events-none absolute -top-1 z-10 rounded-lg border border-hairline bg-surface px-3 py-2 text-xs shadow-md"
          style={{
            left: `${(x(hover) / W) * 100}%`,
            transform: hover > points.length / 2 ? "translateX(-110%)" : "translateX(10%)",
          }}
        >
          <div className="font-semibold">{points[hover].label}</div>
          <div className="mt-0.5 text-ink-secondary">
            売上 {yen(points[hover].revenue)} / {points[hover].orders}件
          </div>
        </div>
      )}
    </div>
  );
}

/** イラストレーター別売上の横棒(大小比較 → 単色シーケンシャル) */
export function RevenueBarChart({
  rows,
}: {
  rows: { name: string; revenue: number; orders: number }[];
}) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...rows.map((r) => r.revenue), 1);
  return (
    <div className="space-y-3">
      {rows.map((r, i) => (
        <div
          key={r.name}
          className="relative"
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(null)}
        >
          <div className="mb-1 flex items-baseline justify-between text-sm">
            <span>{r.name}</span>
            <span
              className="font-semibold"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {yen(r.revenue)}
            </span>
          </div>
          <div className="h-5 w-full">
            <div
              className="h-full max-h-6 rounded-r"
              style={{
                width: `${(r.revenue / max) * 100}%`,
                backgroundColor: "var(--series-1)",
                opacity: hover === null || hover === i ? 1 : 0.55,
                borderRadius: "0 4px 4px 0",
                transition: "opacity 120ms",
              }}
            />
          </div>
          {hover === i && (
            <div className="pointer-events-none absolute right-0 top-0 z-10 rounded-lg border border-hairline bg-surface px-3 py-1.5 text-xs shadow-md">
              購入 {r.orders.toLocaleString()}件 / 売上 {yen(r.revenue)}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/** クリック経路ファネル(順序尺度 → 青の段階ランプ) */
export function FunnelChart({ stages }: { stages: FunnelStage[] }) {
  const ramp = ["var(--seq-250)", "var(--seq-350)", "var(--seq-450)", "var(--seq-550)"];
  const max = Math.max(...stages.map((s) => s.count), 1);
  return (
    <div className="space-y-4">
      {stages.map((s, i) => {
        const prev = i > 0 ? stages[i - 1].count : null;
        const rate =
          prev && prev > 0 ? `${Math.round((s.count / prev) * 100)}%` : null;
        return (
          <div key={s.label}>
            <div className="mb-1 flex items-baseline justify-between text-sm">
              <span>
                {s.label}
                {rate && (
                  <span className="ml-2 text-xs text-ink-muted">
                    (前段階から {rate})
                  </span>
                )}
              </span>
              <span
                className="font-semibold"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {s.count.toLocaleString()}
              </span>
            </div>
            <div className="h-5 w-full">
              <div
                className="h-full"
                style={{
                  width: `${Math.max((s.count / max) * 100, 1)}%`,
                  backgroundColor: ramp[Math.min(i, ramp.length - 1)],
                  borderRadius: "0 4px 4px 0",
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
