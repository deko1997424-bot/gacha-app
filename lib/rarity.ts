import type { Rarity } from "./types";

export const RARITY_LABEL: Record<Rarity, string> = {
  N: "ノーマル",
  R: "レア",
  SR: "スーパーレア",
  SSR: "シークレット",
};

/** レアリティ演出用のアクセントカラー(バッジ・グロー) */
export const RARITY_COLOR: Record<Rarity, string> = {
  N: "#898781",
  R: "#2a78d6",
  SR: "#9085e9",
  SSR: "#eda100",
};

export const RARITY_RATE: Record<Rarity, string> = {
  N: "55%",
  R: "30%",
  SR: "12%",
  SSR: "3%",
};
