import type { Rarity } from "./types";

export const RARITY_LABEL: Record<Rarity, string> = {
  N: "ノーマル",
  R: "レア",
  SR: "スーパーレア",
  SSR: "シークレット",
};

/** 表示用の短い表記(SSRは「SECRET」として演出する) */
export const RARITY_SHORT: Record<Rarity, string> = {
  N: "N",
  R: "R",
  SR: "SR",
  SSR: "SECRET",
};

export const RARITY_RATE: Record<Rarity, string> = {
  N: "55%",
  R: "30%",
  SR: "12%",
  SSR: "3%",
};
