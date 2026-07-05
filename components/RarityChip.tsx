import { RARITY_LABEL, RARITY_SHORT } from "@/lib/rarity";
import type { Rarity } from "@/lib/types";

/**
 * レアリティ表示。作品の色を邪魔しないよう、ベタ塗りではなく
 * 細い枠線+文字だけの控えめなラベルにする。シークレットのみ金色。
 */
export default function RarityChip({ rarity }: { rarity: Rarity }) {
  const secret = rarity === "SSR";
  return (
    <span
      title={RARITY_LABEL[rarity]}
      className={`inline-flex items-center border px-1.5 py-px text-[10px] font-medium tracking-[0.12em] ${
        secret
          ? "border-gold text-gold"
          : "border-hairline text-ink-muted"
      }`}
    >
      {RARITY_SHORT[rarity]}
    </span>
  );
}
