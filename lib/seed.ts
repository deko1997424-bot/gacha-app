import type { Illustrator, Item, ItemCategory, Rarity, User } from "./types";

export const GACHA_PRICE_SINGLE = 500;
export const GACHA_PRICE_MULTI10 = 4500;

export const illustrators: Illustrator[] = [
  {
    id: "yumeno",
    name: "夢乃さくら",
    nameEn: "Yumeno Sakura",
    bio: "ゆめかわいい世界観と桜モチーフが人気のイラストレーター。パステルカラーの女の子を描きます。",
    motif: "petal",
    palette: {
      primary: "#c9577e",
      deep: "#8e3a58",
      soft: "#f2c6d4",
      washLight: "#fdf6f8",
      washDark: "#211318",
    },
    sns: [
      { label: "X (Twitter)", url: "#" },
      { label: "pixiv", url: "#" },
      { label: "Instagram", url: "#" },
    ],
    works: ["春のワンピース", "夜桜の帰り道", "ティーパーティー"],
  },
  {
    id: "kurogane",
    name: "黒鉄ヴォル",
    nameEn: "Kurogane Vol",
    bio: "ダークファンタジーとメカを融合させた重厚な作風。海外ファンも多い実力派。",
    motif: "shard",
    palette: {
      primary: "#5a4fae",
      deep: "#2c2653",
      soft: "#b9b3e0",
      washLight: "#f4f3f8",
      washDark: "#15131e",
    },
    sns: [
      { label: "X (Twitter)", url: "#" },
      { label: "pixiv", url: "#" },
      { label: "ArtStation", url: "#" },
    ],
    works: ["漆黒の玉座", "機竜、目覚める", "残響都市"],
  },
  {
    id: "mochico",
    name: "もちこ",
    nameEn: "Mochico",
    bio: "ゆるくてもちもちした動物キャラ「もちアニマルズ」の生みの親。グッズ化多数。",
    motif: "blob",
    palette: {
      primary: "#c9862b",
      deep: "#8a5a1a",
      soft: "#f0d9a8",
      washLight: "#fbf7ee",
      washDark: "#1f1a11",
    },
    sns: [
      { label: "X (Twitter)", url: "#" },
      { label: "Instagram", url: "#" },
      { label: "LINEスタンプ", url: "#" },
    ],
    works: ["おひるねの丘", "はちみつ泥棒", "みんなでピクニック"],
  },
  {
    id: "aoi",
    name: "蒼井レン",
    nameEn: "Aoi Ren",
    bio: "透明感のある水彩タッチで描く風景と少年画。画集は即完売の人気作家。",
    motif: "wave",
    palette: {
      primary: "#3a7ca5",
      deep: "#24506b",
      soft: "#bcd9e8",
      washLight: "#f3f8fb",
      washDark: "#111a21",
    },
    sns: [
      { label: "X (Twitter)", url: "#" },
      { label: "pixiv", url: "#" },
      { label: "個人サイト", url: "#" },
    ],
    works: ["海辺の通学路", "雨上がりの音", "八月の水平線"],
  },
];

// 各イラストレーター12種: N5 / R4 / SR2 / SSR1
const itemPlan: { category: ItemCategory; rarity: Rarity }[] = [
  { category: "シール", rarity: "N" },
  { category: "シール", rarity: "N" },
  { category: "ステッカー", rarity: "N" },
  { category: "ポストカード", rarity: "N" },
  { category: "ポストカード", rarity: "N" },
  { category: "缶バッジ", rarity: "R" },
  { category: "缶バッジ", rarity: "R" },
  { category: "ステッカー", rarity: "R" },
  { category: "アクリルキーホルダー", rarity: "R" },
  { category: "アクリルキーホルダー", rarity: "SR" },
  { category: "アクリルスタンド", rarity: "SR" },
  { category: "アクリルスタンド", rarity: "SSR" },
];

const itemNames: Record<string, string[]> = {
  yumeno: [
    "さくらちゃん(笑顔)", "さくらちゃん(ウィンク)", "花びらロゴ", "春の午後", "ティータイム",
    "さくらちゃん(制服)", "うさぎのミミ", "夜桜ver.", "さくらちゃん(私服)",
    "さくらちゃん(浴衣)", "満開さくらちゃん", "【限定】天使さくらちゃん",
  ],
  kurogane: [
    "鋼の紋章", "刻印ロゴ", "残骸都市", "黒騎士(横顔)", "廃墟の空",
    "黒騎士(全身)", "機竜ドラグ", "紅い月", "双剣士ノア",
    "黒騎士(戦闘Ver.)", "機竜ドラグ(飛翔)", "【限定】漆黒の王",
  ],
  mochico: [
    "もちうさ", "もちねこ", "もちぐま", "もちいぬ", "もちことり",
    "もちうさ(のび〜)", "もちねこ(まんぞく)", "もちアニマルズ集合", "もちぐま(はちみつ)",
    "もちうさ(おひるね)", "もちアニマルズ(ピクニック)", "【限定】きんいろもちうさ",
  ],
  aoi: [
    "海辺の道", "青の教室", "雨上がり", "夏空ロゴ", "水面",
    "少年と自転車", "夕凪", "青の少年(横顔)", "波音",
    "青の少年(制服)", "海と入道雲", "【限定】蒼の世界",
  ],
};

export const items: Item[] = illustrators.flatMap((ill) =>
  itemPlan.map((plan, i) => ({
    id: `${ill.id}-${String(i + 1).padStart(2, "0")}`,
    illustratorId: ill.id,
    name: itemNames[ill.id][i],
    category: plan.category,
    rarity: plan.rarity,
  })),
);

/** 現在ブラウザで操作しているデモユーザー */
export const DEMO_USER_ID = "u-demo";

export const users: User[] = [
  {
    id: DEMO_USER_ID,
    name: "デモ ユーザー",
    postalCode: "150-0001",
    address: "東京都渋谷区神宮前1-2-3 デモマンション101",
    phone: "090-0000-0000",
  },
  {
    id: "u-tanaka",
    name: "田中 美咲",
    postalCode: "160-0022",
    address: "東京都新宿区新宿4-5-6 コーポ新宿203",
    phone: "080-1111-2222",
  },
  {
    id: "u-sato",
    name: "佐藤 健太",
    postalCode: "530-0001",
    address: "大阪府大阪市北区梅田2-3-4 グランメゾン502",
    phone: "090-3333-4444",
  },
  {
    id: "u-suzuki",
    name: "鈴木 あかり",
    postalCode: "460-0008",
    address: "愛知県名古屋市中区栄3-4-5 サンハイツ栄301",
    phone: "070-5555-6666",
  },
  {
    id: "u-takahashi",
    name: "高橋 蓮",
    postalCode: "810-0001",
    address: "福岡県福岡市中央区天神1-6-7 レジデンス天神804",
    phone: "080-7777-8888",
  },
  {
    id: "u-ito",
    name: "伊藤 さくら",
    postalCode: "060-0042",
    address: "北海道札幌市中央区大通西5-6-7 パークサイド札幌605",
    phone: "090-9999-0000",
  },
];
