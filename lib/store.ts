import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import {
  DEMO_USER_ID,
  GACHA_PRICE_MULTI10,
  GACHA_PRICE_SINGLE,
  illustrators,
  items,
  users,
} from "./seed";
import type {
  ClickEvent,
  ClickEventType,
  GachaKind,
  Item,
  Order,
  Rarity,
  Shipment,
  User,
} from "./types";

interface Account {
  userId: string;
  email: string;
  passwordHash: string;
  salt: string;
}

interface Store {
  orders: Order[];
  shipments: Shipment[];
  events: ClickEvent[];
  users: User[];
  accounts: Account[];
  /** セッショントークン → ユーザーID */
  sessions: Record<string, string>;
  seq: number;
}

// 開発サーバーのHMRでもデータが消えないよう globalThis に保持する。
// 本番実装ではDBに置き換える想定のプロトタイプ用インメモリストア。
const g = globalThis as typeof globalThis & { __gachaStore?: Store };

function nextId(store: Store, prefix: string): string {
  store.seq += 1;
  return `${prefix}-${store.seq.toString(36)}`;
}

const RARITY_WEIGHTS: Record<Rarity, number> = { N: 55, R: 30, SR: 12, SSR: 3 };

function pickRarity(rand: () => number): Rarity {
  const total = Object.values(RARITY_WEIGHTS).reduce((a, b) => a + b, 0);
  let roll = rand() * total;
  for (const [rarity, weight] of Object.entries(RARITY_WEIGHTS)) {
    roll -= weight;
    if (roll < 0) return rarity as Rarity;
  }
  return "N";
}

function pickItem(illustratorId: string, rand: () => number): Item {
  const rarity = pickRarity(rand);
  const pool = items.filter(
    (it) => it.illustratorId === illustratorId && it.rarity === rarity,
  );
  return pool[Math.floor(rand() * pool.length)];
}

const RARITY_ORDER: Record<Rarity, number> = { N: 0, R: 1, SR: 2, SSR: 3 };

/** ガチャを実行して注文+発送レコードを作成する。10連はSR以上1枚確定。 */
function executeGacha(
  store: Store,
  userId: string,
  illustratorId: string,
  kind: GachaKind,
  rand: () => number,
  at: Date,
): Order {
  const count = kind === "single" ? 1 : 10;
  const pulled: Item[] = [];
  for (let i = 0; i < count; i++) pulled.push(pickItem(illustratorId, rand));

  // 10連保証: SR以上が1枚もなければ最後の1枚をSR以上に差し替え
  if (kind === "multi10" && pulled.every((it) => RARITY_ORDER[it.rarity] < 2)) {
    const srPool = items.filter(
      (it) => it.illustratorId === illustratorId && RARITY_ORDER[it.rarity] >= 2,
    );
    pulled[pulled.length - 1] = srPool[Math.floor(rand() * srPool.length)];
  }

  const order: Order = {
    id: nextId(store, "ord"),
    userId,
    illustratorId,
    kind,
    price: kind === "single" ? GACHA_PRICE_SINGLE : GACHA_PRICE_MULTI10,
    itemIds: pulled.map((it) => it.id),
    createdAt: at.toISOString(),
  };
  store.orders.push(order);
  store.shipments.push({
    id: nextId(store, "shp"),
    orderId: order.id,
    userId,
    illustratorId,
    itemIds: order.itemIds,
    status: "pending",
    createdAt: order.createdAt,
    shippedAt: null,
  });
  return order;
}

function logEvent(
  store: Store,
  userId: string,
  type: ClickEventType,
  illustratorId: string | null,
  at: Date,
): void {
  store.events.push({
    id: nextId(store, "evt"),
    userId,
    type,
    illustratorId,
    at: at.toISOString(),
  });
}

/** 固定シードの乱数(mulberry32)。シードデータをビルド間で安定させる。 */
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

/** 直近14日分のデモ用注文・イベント履歴を生成 */
function seedHistory(store: Store): void {
  const rand = mulberry32(20260703);
  const now = new Date();
  const fakeUsers = users.filter((u) => u.id !== DEMO_USER_ID);
  // イラストレーターごとの人気度(閲覧数・購入率の重み)
  const popularity: Record<string, number> = {
    yumeno: 1.0,
    mochico: 0.85,
    kurogane: 0.55,
    aoi: 0.4,
  };

  for (let day = 13; day >= 0; day--) {
    const base = new Date(now);
    base.setDate(base.getDate() - day);

    for (const ill of illustrators) {
      const pop = popularity[ill.id] ?? 0.5;
      const homeViews = Math.round((14 + rand() * 10) * pop);
      for (let i = 0; i < homeViews; i++) {
        const user = fakeUsers[Math.floor(rand() * fakeUsers.length)];
        const at = new Date(base);
        at.setHours(9 + Math.floor(rand() * 13), Math.floor(rand() * 60), 0, 0);
        logEvent(store, user.id, "view_home", null, at);

        // ホーム → イラストレーターページ遷移 約65%
        if (rand() > 0.65) continue;
        logEvent(store, user.id, "view_illustrator", ill.id, at);

        // コレクション確認 約40%
        if (rand() < 0.4) logEvent(store, user.id, "view_collection", ill.id, at);

        // ガチャ実行 約45%(うち10連が4割)
        if (rand() > 0.45) continue;
        const kind: GachaKind = rand() < 0.4 ? "multi10" : "single";
        logEvent(
          store,
          user.id,
          kind === "single" ? "click_gacha_single" : "click_gacha_multi10",
          ill.id,
          at,
        );
        executeGacha(store, user.id, ill.id, kind, rand, at);
      }
    }
  }

  // 2日以上前の発送は出荷済みにしておく
  const cutoff = new Date(now);
  cutoff.setDate(cutoff.getDate() - 2);
  for (const shp of store.shipments) {
    if (new Date(shp.createdAt) < cutoff) {
      shp.status = "shipped";
      const shippedAt = new Date(shp.createdAt);
      shippedAt.setDate(shippedAt.getDate() + 1);
      shp.shippedAt = shippedAt.toISOString();
    }
  }
}

function hashPassword(password: string, salt: string): string {
  return scryptSync(password, salt, 32).toString("hex");
}

/** シードユーザーにアカウントを付与する。デモアカウントのみ既知のパスワード。 */
function seedAccounts(store: Store): void {
  for (const user of users) {
    const salt = randomBytes(8).toString("hex");
    const password =
      user.id === DEMO_USER_ID ? "demo1234" : randomBytes(12).toString("hex");
    store.accounts.push({
      userId: user.id,
      email:
        user.id === DEMO_USER_ID ? "demo@example.com" : `${user.id}@example.com`,
      passwordHash: hashPassword(password, salt),
      salt,
    });
  }
}

function getStore(): Store {
  if (!g.__gachaStore) {
    const store: Store = {
      orders: [],
      shipments: [],
      events: [],
      users: users.map((u) => ({ ...u })),
      accounts: [],
      sessions: {},
      seq: 0,
    };
    seedAccounts(store);
    seedHistory(store);
    g.__gachaStore = store;
  }
  return g.__gachaStore;
}

// ---- 公開API: 認証 ----

export function getUser(userId: string): User | null {
  return getStore().users.find((u) => u.id === userId) ?? null;
}

export function findAccountByEmail(email: string): Account | null {
  return (
    getStore().accounts.find(
      (a) => a.email.toLowerCase() === email.toLowerCase(),
    ) ?? null
  );
}

export function registerUser(input: {
  name: string;
  email: string;
  password: string;
  postalCode: string;
  address: string;
  phone: string;
}): { user: User } | { error: string } {
  const store = getStore();
  if (findAccountByEmail(input.email)) {
    return { error: "このメールアドレスは既に登録されています" };
  }
  const user: User = {
    id: nextId(store, "usr"),
    name: input.name,
    postalCode: input.postalCode,
    address: input.address,
    phone: input.phone,
  };
  store.users.push(user);
  const salt = randomBytes(8).toString("hex");
  store.accounts.push({
    userId: user.id,
    email: input.email,
    passwordHash: hashPassword(input.password, salt),
    salt,
  });
  return { user };
}

export function verifyLogin(email: string, password: string): User | null {
  const account = findAccountByEmail(email);
  if (!account) return null;
  const hash = Buffer.from(hashPassword(password, account.salt), "hex");
  const expected = Buffer.from(account.passwordHash, "hex");
  if (hash.length !== expected.length || !timingSafeEqual(hash, expected)) {
    return null;
  }
  return getUser(account.userId);
}

export function createSession(userId: string): string {
  const token = randomBytes(24).toString("hex");
  getStore().sessions[token] = userId;
  return token;
}

export function getSessionUserId(token: string): string | null {
  return getStore().sessions[token] ?? null;
}

export function destroySession(token: string): void {
  delete getStore().sessions[token];
}

// ---- 公開API: ガチャ・発送・分析 ----

export function pullGacha(
  userId: string,
  illustratorId: string,
  kind: GachaKind,
): Order {
  const store = getStore();
  logEvent(
    store,
    userId,
    kind === "single" ? "click_gacha_single" : "click_gacha_multi10",
    illustratorId,
    new Date(),
  );
  return executeGacha(store, userId, illustratorId, kind, Math.random, new Date());
}

export function trackEvent(
  userId: string,
  type: ClickEventType,
  illustratorId: string | null,
): void {
  logEvent(getStore(), userId, type, illustratorId, new Date());
}

/** ユーザーが所持しているアイテムID一覧(重複なし) */
export function getOwnedItemIds(userId: string, illustratorId: string): string[] {
  const store = getStore();
  const owned = new Set<string>();
  for (const order of store.orders) {
    if (order.userId !== userId || order.illustratorId !== illustratorId) continue;
    for (const id of order.itemIds) owned.add(id);
  }
  return [...owned];
}

export function getShipments(): Shipment[] {
  return [...getStore().shipments].sort((a, b) =>
    a.createdAt < b.createdAt ? 1 : -1,
  );
}

export function markShipped(shipmentId: string): Shipment | null {
  const shp = getStore().shipments.find((s) => s.id === shipmentId);
  if (!shp) return null;
  shp.status = "shipped";
  shp.shippedAt = new Date().toISOString();
  return shp;
}

export function getOrders(): Order[] {
  return getStore().orders;
}

export function getEvents(): ClickEvent[] {
  return getStore().events;
}
