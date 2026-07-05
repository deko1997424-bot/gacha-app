import type { IllustratorPalette, Item, Motif } from "@/lib/types";
import Artwork from "./Artwork";

/**
 * グッズの形状がわかる商品写真風モックアップ。
 * カテゴリごとにアクリルキーホルダー・缶バッジなどの枠を描き、
 * 中にプレースホルダーアートをはめ込む。
 */
export default function GoodsMockup({
  item,
  palette,
  motif,
  className,
  /** シークレット用: 中身をシルエットで隠す */
  silhouette = false,
}: {
  item: Item;
  palette: IllustratorPalette;
  motif: Motif;
  className?: string;
  silhouette?: boolean;
}) {
  const art = (
    x: number,
    y: number,
    w: number,
    h: number,
    clipId: string,
    rx = 0,
  ) => (
    <>
      <defs>
        <clipPath id={clipId}>
          <rect x={x} y={y} width={w} height={h} rx={rx} />
        </clipPath>
      </defs>
      <g
        clipPath={`url(#${clipId})`}
        style={silhouette ? { filter: "brightness(0.16) saturate(0.25)" } : undefined}
      >
        <svg x={x} y={y} width={w} height={h}>
          <Artwork seed={item.id} palette={palette} motif={motif} />
        </svg>
      </g>
    </>
  );
  const clipId = `clip-${item.id}${silhouette ? "-s" : ""}`;

  switch (item.category) {
    case "アクリルキーホルダー":
      return (
        <svg viewBox="0 0 120 150" className={className} role="img" aria-label={`${item.category}のモックアップ`}>
          <ellipse cx="60" cy="142" rx="38" ry="5" fill="#000" opacity="0.07" />
          {/* 金具 */}
          <circle cx="60" cy="13" r="7" fill="none" stroke="#b3b0a6" strokeWidth="3" />
          <rect x="57.5" y="19" width="5" height="7" rx="1.5" fill="#b3b0a6" />
          {/* アクリル板 */}
          <rect x="22" y="26" width="76" height="110" rx="12" fill="#ffffff" stroke="#d8d5cc" strokeWidth="1.5" />
          {art(27, 31, 66, 100, clipId, 9)}
          {/* 吊り穴 */}
          <circle cx="60" cy="33" r="4" fill="#ffffff" stroke="#c9c6bd" strokeWidth="1.5" />
          {/* アクリルの光沢 */}
          <path d="M30 30 L44 30 L30 62 Z" fill="#ffffff" opacity="0.35" />
        </svg>
      );

    case "缶バッジ":
      return (
        <svg viewBox="0 0 120 150" className={className} role="img" aria-label={`${item.category}のモックアップ`}>
          <ellipse cx="60" cy="142" rx="40" ry="5" fill="#000" opacity="0.07" />
          <circle cx="60" cy="80" r="54" fill="#e8e5dc" />
          <defs>
            <clipPath id={clipId}>
              <circle cx="60" cy="80" r="50" />
            </clipPath>
          </defs>
          <g
            clipPath={`url(#${clipId})`}
            style={silhouette ? { filter: "brightness(0.16) saturate(0.25)" } : undefined}
          >
            <svg x="10" y="30" width="100" height="100">
              <Artwork seed={item.id} palette={palette} motif={motif} />
            </svg>
          </g>
          <circle cx="60" cy="80" r="52" fill="none" stroke="#c9c6bd" strokeWidth="2.5" />
          {/* 光沢 */}
          <ellipse cx="42" cy="56" rx="22" ry="12" fill="#ffffff" opacity="0.35" transform="rotate(-32 42 56)" />
        </svg>
      );

    case "シール":
      return (
        <svg viewBox="0 0 120 150" className={className} role="img" aria-label={`${item.category}のモックアップ`}>
          <ellipse cx="60" cy="140" rx="36" ry="5" fill="#000" opacity="0.06" />
          {/* ダイカットの白フチ */}
          <circle cx="60" cy="78" r="50" fill="#ffffff" stroke="#e3e0d7" strokeWidth="1" />
          <defs>
            <clipPath id={clipId}>
              <circle cx="60" cy="78" r="43" />
            </clipPath>
          </defs>
          <g
            clipPath={`url(#${clipId})`}
            style={silhouette ? { filter: "brightness(0.16) saturate(0.25)" } : undefined}
          >
            <svg x="17" y="35" width="86" height="86">
              <Artwork seed={item.id} palette={palette} motif={motif} />
            </svg>
          </g>
          {/* めくれ */}
          <path d="M92 108 Q99 116 90 121 Q95 112 86 110 Z" fill="#f2efe6" stroke="#d8d5cc" strokeWidth="0.8" />
        </svg>
      );

    case "ステッカー":
      return (
        <svg viewBox="0 0 120 150" className={className} role="img" aria-label={`${item.category}のモックアップ`}>
          <ellipse cx="60" cy="142" rx="38" ry="5" fill="#000" opacity="0.06" />
          <rect x="18" y="34" width="84" height="92" rx="14" fill="#ffffff" stroke="#e3e0d7" strokeWidth="1" transform="rotate(-2 60 80)" />
          <g transform="rotate(-2 60 80)">{art(25, 41, 70, 78, clipId, 9)}</g>
        </svg>
      );

    case "アクリルスタンド":
      return (
        <svg viewBox="0 0 120 150" className={className} role="img" aria-label={`${item.category}のモックアップ`}>
          <ellipse cx="60" cy="141" rx="42" ry="5" fill="#000" opacity="0.08" />
          {/* 台座 */}
          <path d="M28 128 L92 128 L98 140 L22 140 Z" fill="#efece3" stroke="#d8d5cc" strokeWidth="1" />
          <rect x="52" y="124" width="16" height="6" fill="#dedbd2" />
          {/* 本体 */}
          <rect x="26" y="16" width="68" height="110" rx="8" fill="#ffffff" stroke="#d8d5cc" strokeWidth="1.5" />
          {art(30, 20, 60, 102, clipId, 6)}
          <path d="M32 20 L46 20 L32 54 Z" fill="#ffffff" opacity="0.3" />
        </svg>
      );

    case "ポストカード":
      return (
        <svg viewBox="0 0 120 150" className={className} role="img" aria-label={`${item.category}のモックアップ`}>
          <ellipse cx="60" cy="132" rx="46" ry="5" fill="#000" opacity="0.06" />
          <rect x="12" y="30" width="96" height="66" fill="#fffef9" stroke="#e3e0d7" strokeWidth="1" transform="rotate(1.5 60 63)" />
          <g transform="rotate(1.5 60 63)">{art(17, 35, 86, 56, clipId, 1)}</g>
          {/* 下に重なる2枚目 */}
          <rect x="18" y="102" width="84" height="14" fill="#f6f3ea" stroke="#e3e0d7" strokeWidth="0.8" transform="rotate(-1 60 109)" />
        </svg>
      );
  }
}
