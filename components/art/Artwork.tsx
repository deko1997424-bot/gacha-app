import type { IllustratorPalette, Motif } from "@/lib/types";

/**
 * イラストのプレースホルダーを生成するコンポーネント。
 * seed文字列から決定論的に構図を決めるため、同じアイテムは常に同じ絵になる。
 * 本番では実際のイラスト画像に差し替える想定。
 */

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Rand = () => number;
const between = (rand: Rand, min: number, max: number) =>
  min + rand() * (max - min);

interface ArtworkProps {
  seed: string;
  palette: IllustratorPalette;
  motif: Motif;
  /** 横長構図(キービジュアル・バナー用) */
  wide?: boolean;
  className?: string;
}

export default function Artwork({
  seed,
  palette,
  motif,
  wide = false,
  className,
}: ArtworkProps) {
  const rand = mulberry32(hashSeed(seed));
  const W = wide ? 200 : 100;
  const H = wide ? 110 : 100;
  const gid = `g-${hashSeed(seed).toString(36)}`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={className}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="作品イメージ"
    >
      {motif === "petal" && <Petal rand={rand} p={palette} W={W} H={H} gid={gid} />}
      {motif === "shard" && <Shard rand={rand} p={palette} W={W} H={H} gid={gid} />}
      {motif === "blob" && <Blob rand={rand} p={palette} W={W} H={H} gid={gid} />}
      {motif === "wave" && <Wave rand={rand} p={palette} W={W} H={H} gid={gid} />}
    </svg>
  );
}

interface MotifProps {
  rand: Rand;
  p: IllustratorPalette;
  W: number;
  H: number;
  gid: string;
}

/** 桜・パステル: 淡い空に花びらが舞う */
function Petal({ rand, p, W, H, gid }: MotifProps) {
  const petals = Array.from({ length: W > 100 ? 22 : 12 }, () => ({
    x: between(rand, 0, W),
    y: between(rand, 0, H),
    rx: between(rand, 2.2, 4.5),
    ry: between(rand, 5, 10),
    rot: between(rand, 0, 360),
    o: between(rand, 0.35, 0.85),
    fill: rand() < 0.6 ? p.primary : p.soft,
  }));
  const moonX = between(rand, W * 0.25, W * 0.75);
  const moonY = between(rand, H * 0.2, H * 0.45);
  return (
    <>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffdfd" />
          <stop offset="100%" stopColor={p.soft} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${gid})`} />
      <circle cx={moonX} cy={moonY} r={between(rand, 14, 22)} fill="#ffffff" opacity="0.7" />
      <circle cx={moonX} cy={moonY} r={between(rand, 8, 12)} fill={p.soft} opacity="0.5" />
      {petals.map((pt, i) => (
        <ellipse
          key={i}
          cx={pt.x}
          cy={pt.y}
          rx={pt.rx}
          ry={pt.ry}
          fill={pt.fill}
          opacity={pt.o}
          transform={`rotate(${pt.rot} ${pt.x} ${pt.y})`}
        />
      ))}
      <path
        d={`M0 ${H * 0.88} Q ${W * 0.3} ${H * 0.8}, ${W * 0.55} ${H * 0.9} T ${W} ${H * 0.86} V${H} H0 Z`}
        fill={p.primary}
        opacity="0.18"
      />
    </>
  );
}

/** ダークファンタジー: 破片と紅い月 */
function Shard({ rand, p, W, H, gid }: MotifProps) {
  const shards = Array.from({ length: W > 100 ? 14 : 8 }, () => {
    const x = between(rand, 0, W);
    const y = between(rand, 0, H);
    const s = between(rand, 6, 20);
    const rot = between(rand, 0, 360);
    return {
      d: `M${x} ${y - s} L${x + s * 0.55} ${y + s * 0.7} L${x - s * 0.55} ${y + s * 0.4} Z`,
      rot,
      x,
      y,
      fill: rand() < 0.55 ? p.primary : p.soft,
      o: between(rand, 0.2, 0.6),
    };
  });
  const moonX = between(rand, W * 0.55, W * 0.85);
  const moonY = between(rand, H * 0.18, H * 0.4);
  return (
    <>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor={p.deep} />
          <stop offset="100%" stopColor="#0c0a14" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${gid})`} />
      <circle cx={moonX} cy={moonY} r={between(rand, 12, 18)} fill="#c04a4a" opacity="0.85" />
      <circle cx={moonX} cy={moonY} r={between(rand, 18, 26)} fill="#c04a4a" opacity="0.15" />
      {shards.map((s, i) => (
        <path
          key={i}
          d={s.d}
          fill={s.fill}
          opacity={s.o}
          transform={`rotate(${s.rot} ${s.x} ${s.y})`}
        />
      ))}
      <line
        x1={between(rand, 0, W * 0.3)}
        y1={H}
        x2={between(rand, W * 0.6, W)}
        y2={0}
        stroke={p.soft}
        strokeWidth="0.6"
        opacity="0.35"
      />
      <path
        d={`M0 ${H * 0.82} L${W * 0.2} ${H * 0.66} L${W * 0.34} ${H * 0.78} L${W * 0.52} ${H * 0.6} L${W * 0.7} ${H * 0.76} L${W} ${H * 0.64} V${H} H0 Z`}
        fill="#08070d"
        opacity="0.9"
      />
    </>
  );
}

/** もちもち動物: あたたかい色のまるい生きもの */
function Blob({ rand, p, W, H, gid }: MotifProps) {
  const bodies = Array.from({ length: W > 100 ? 4 : 2 }, () => ({
    x: between(rand, W * 0.2, W * 0.8),
    y: between(rand, H * 0.45, H * 0.75),
    rx: between(rand, 13, 22),
    ry: between(rand, 10, 16),
    fill: rand() < 0.5 ? "#fffaf0" : p.soft,
  }));
  const dots = Array.from({ length: 7 }, () => ({
    x: between(rand, 0, W),
    y: between(rand, 0, H * 0.4),
    r: between(rand, 0.8, 2),
  }));
  return (
    <>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffdf7" />
          <stop offset="100%" stopColor={p.soft} stopOpacity="0.55" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${gid})`} />
      <ellipse cx={W / 2} cy={H * 0.92} rx={W * 0.55} ry={H * 0.18} fill={p.primary} opacity="0.14" />
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={p.primary} opacity="0.3" />
      ))}
      {bodies.map((b, i) => (
        <g key={i}>
          <ellipse cx={b.x} cy={b.y} rx={b.rx} ry={b.ry} fill={b.fill} stroke={p.deep} strokeWidth="1" strokeOpacity="0.5" />
          {/* 耳 */}
          <ellipse cx={b.x - b.rx * 0.45} cy={b.y - b.ry * 0.95} rx={b.rx * 0.2} ry={b.ry * 0.42} fill={b.fill} stroke={p.deep} strokeWidth="0.8" strokeOpacity="0.5" />
          <ellipse cx={b.x + b.rx * 0.45} cy={b.y - b.ry * 0.95} rx={b.rx * 0.2} ry={b.ry * 0.42} fill={b.fill} stroke={p.deep} strokeWidth="0.8" strokeOpacity="0.5" />
          {/* 目とほっぺ */}
          <circle cx={b.x - b.rx * 0.3} cy={b.y - b.ry * 0.15} r="1.1" fill={p.deep} />
          <circle cx={b.x + b.rx * 0.3} cy={b.y - b.ry * 0.15} r="1.1" fill={p.deep} />
          <ellipse cx={b.x - b.rx * 0.5} cy={b.y + b.ry * 0.12} rx="2" ry="1.2" fill={p.primary} opacity="0.35" />
          <ellipse cx={b.x + b.rx * 0.5} cy={b.y + b.ry * 0.12} rx="2" ry="1.2" fill={p.primary} opacity="0.35" />
        </g>
      ))}
    </>
  );
}

/** 水彩の海と空 */
function Wave({ rand, p, W, H, gid }: MotifProps) {
  const horizon = between(rand, H * 0.4, H * 0.55);
  const sunX = between(rand, W * 0.2, W * 0.8);
  const bands = Array.from({ length: 4 }, (_, i) => {
    const y = horizon + ((H - horizon) / 4.5) * (i + 0.6);
    const amp = between(rand, 2, 6);
    const phase = between(rand, 0, W);
    return {
      d: `M0 ${y} Q ${W * 0.25 + phase * 0.1} ${y - amp}, ${W * 0.5} ${y} T ${W + 20} ${y} V${H} H0 Z`,
      o: 0.25 + i * 0.16,
    };
  });
  return (
    <>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fdfefe" />
          <stop offset="100%" stopColor={p.soft} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${gid})`} />
      <circle cx={sunX} cy={horizon * 0.55} r={between(rand, 8, 13)} fill="#ffffff" opacity="0.9" />
      <circle cx={sunX} cy={horizon * 0.55} r={between(rand, 14, 20)} fill={p.soft} opacity="0.4" />
      {/* 雲 */}
      {Array.from({ length: 3 }, (_, i) => {
        const cx = between(rand, 0, W);
        const cy = between(rand, H * 0.08, horizon * 0.8);
        return (
          <g key={i} opacity="0.75">
            <ellipse cx={cx} cy={cy} rx={between(rand, 8, 16)} ry={between(rand, 2.5, 4.5)} fill="#ffffff" />
            <ellipse cx={cx + 6} cy={cy - 2} rx={between(rand, 5, 9)} ry={between(rand, 2, 3.5)} fill="#ffffff" />
          </g>
        );
      })}
      <rect x="0" y={horizon} width={W} height={H - horizon} fill={p.primary} opacity="0.25" />
      {bands.map((b, i) => (
        <path key={i} d={b.d} fill={p.primary} opacity={b.o} />
      ))}
      <line x1="0" y1={horizon} x2={W} y2={horizon} stroke={p.deep} strokeWidth="0.5" opacity="0.4" />
    </>
  );
}
