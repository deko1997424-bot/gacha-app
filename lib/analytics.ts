import { illustrators } from "./seed";
import { getEvents, getOrders, getShipments } from "./store";

function dayKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

export interface DailyPoint {
  label: string; // "7/3"
  revenue: number;
  orders: number;
}

/** 直近days日の日別売上 */
export function getDailyRevenue(days = 14): DailyPoint[] {
  const orders = getOrders();
  const byDay = new Map<string, { revenue: number; orders: number }>();
  for (const o of orders) {
    const key = dayKey(o.createdAt);
    const cur = byDay.get(key) ?? { revenue: 0, orders: 0 };
    cur.revenue += o.price;
    cur.orders += 1;
    byDay.set(key, cur);
  }
  const out: DailyPoint[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = dayKey(d.toISOString());
    const cur = byDay.get(key) ?? { revenue: 0, orders: 0 };
    out.push({
      label: `${d.getMonth() + 1}/${d.getDate()}`,
      revenue: cur.revenue,
      orders: cur.orders,
    });
  }
  return out;
}

export interface IllustratorStats {
  id: string;
  name: string;
  revenue: number;
  orders: number;
  singles: number;
  multi10s: number;
  pageViews: number;
  /** イラストレーターページ閲覧 → ガチャ実行の転換率(%) */
  cvr: number;
}

export function getIllustratorStats(): IllustratorStats[] {
  const orders = getOrders();
  const events = getEvents();
  return illustrators
    .map((ill) => {
      const mine = orders.filter((o) => o.illustratorId === ill.id);
      const revenue = mine.reduce((sum, o) => sum + o.price, 0);
      const pageViews = events.filter(
        (e) => e.type === "view_illustrator" && e.illustratorId === ill.id,
      ).length;
      const pulls = events.filter(
        (e) =>
          (e.type === "click_gacha_single" || e.type === "click_gacha_multi10") &&
          e.illustratorId === ill.id,
      ).length;
      return {
        id: ill.id,
        name: ill.name,
        revenue,
        orders: mine.length,
        singles: mine.filter((o) => o.kind === "single").length,
        multi10s: mine.filter((o) => o.kind === "multi10").length,
        pageViews,
        cvr: pageViews > 0 ? Math.round((pulls / pageViews) * 100) : 0,
      };
    })
    .sort((a, b) => b.revenue - a.revenue);
}

export interface FunnelStage {
  label: string;
  count: number;
}

/** クリック経路: トップ閲覧 → イラストレーターページ → ガチャ実行 → 10連 */
export function getFunnel(): FunnelStage[] {
  const events = getEvents();
  const count = (pred: (t: string) => boolean) =>
    events.filter((e) => pred(e.type)).length;
  return [
    { label: "トップページ閲覧", count: count((t) => t === "view_home") },
    {
      label: "イラストレーターページ閲覧",
      count: count((t) => t === "view_illustrator"),
    },
    {
      label: "ガチャ実行",
      count: count((t) => t === "click_gacha_single" || t === "click_gacha_multi10"),
    },
    { label: "10連ガチャ実行", count: count((t) => t === "click_gacha_multi10") },
  ];
}

export interface KpiSummary {
  todayRevenue: number;
  todayOrders: number;
  pendingShipments: number;
  totalRevenue14d: number;
}

export function getKpis(): KpiSummary {
  const orders = getOrders();
  const todayKey = dayKey(new Date().toISOString());
  const today = orders.filter((o) => dayKey(o.createdAt) === todayKey);
  return {
    todayRevenue: today.reduce((s, o) => s + o.price, 0),
    todayOrders: today.length,
    pendingShipments: getShipments().filter((s) => s.status === "pending").length,
    totalRevenue14d: orders.reduce((s, o) => s + o.price, 0),
  };
}
