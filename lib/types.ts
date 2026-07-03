export type Rarity = "N" | "R" | "SR" | "SSR";

export type ItemCategory =
  | "シール"
  | "ステッカー"
  | "アクリルキーホルダー"
  | "アクリルスタンド"
  | "缶バッジ"
  | "ポストカード";

export interface Illustrator {
  id: string;
  name: string;
  nameEn: string;
  bio: string;
  /** テーマカラー(カード装飾用) */
  themeColor: string;
  avatarEmoji: string;
}

export interface Item {
  id: string;
  illustratorId: string;
  name: string;
  category: ItemCategory;
  rarity: Rarity;
  emoji: string;
}

export interface User {
  id: string;
  name: string;
  postalCode: string;
  address: string;
  phone: string;
}

export type GachaKind = "single" | "multi10";

export interface Order {
  id: string;
  userId: string;
  illustratorId: string;
  kind: GachaKind;
  price: number;
  itemIds: string[];
  createdAt: string; // ISO
}

export type ShipmentStatus = "pending" | "shipped";

export interface Shipment {
  id: string;
  orderId: string;
  userId: string;
  illustratorId: string;
  itemIds: string[];
  status: ShipmentStatus;
  createdAt: string;
  shippedAt: string | null;
}

export type ClickEventType =
  | "view_home"
  | "view_illustrator"
  | "view_collection"
  | "click_gacha_single"
  | "click_gacha_multi10";

export interface ClickEvent {
  id: string;
  userId: string;
  type: ClickEventType;
  illustratorId: string | null;
  at: string; // ISO
}
