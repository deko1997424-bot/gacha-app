import {
  FunnelChart,
  RevenueBarChart,
  RevenueLineChart,
  StatTile,
} from "@/components/AdminCharts";
import {
  getDailyRevenue,
  getFunnel,
  getIllustratorStats,
  getKpis,
} from "@/lib/analytics";

export const dynamic = "force-dynamic";

const yen = (v: number) => `¥${v.toLocaleString()}`;

export default function AdminDashboardPage() {
  const kpis = getKpis();
  const daily = getDailyRevenue(14);
  const stats = getIllustratorStats();
  const funnel = getFunnel();

  return (
    <div className="space-y-8">
      {/* KPI */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="本日の売上" value={yen(kpis.todayRevenue)} />
        <StatTile
          label="本日のガチャ回数"
          value={`${kpis.todayOrders.toLocaleString()}回`}
        />
        <StatTile
          label="発送待ち"
          value={`${kpis.pendingShipments.toLocaleString()}件`}
          note="発送管理から処理できます"
        />
        <StatTile
          label="直近14日の売上"
          value={yen(kpis.totalRevenue14d)}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* 日別売上 */}
        <section className="rounded-xl border border-hairline bg-surface p-5 lg:col-span-2">
          <h2 className="text-sm font-bold">日別売上(直近14日)</h2>
          <div className="mt-4">
            <RevenueLineChart points={daily} />
          </div>
        </section>

        {/* イラストレーター別売上 */}
        <section className="rounded-xl border border-hairline bg-surface p-5">
          <h2 className="text-sm font-bold">イラストレーター別売上(直近14日)</h2>
          <div className="mt-4">
            <RevenueBarChart
              rows={stats.map((s) => ({
                name: s.name,
                revenue: s.revenue,
                orders: s.orders,
              }))}
            />
          </div>
        </section>

        {/* クリック経路ファネル */}
        <section className="rounded-xl border border-hairline bg-surface p-5">
          <h2 className="text-sm font-bold">クリック経路(直近14日)</h2>
          <div className="mt-4">
            <FunnelChart stages={funnel} />
          </div>
        </section>
      </div>

      {/* 詳細テーブル */}
      <section className="rounded-xl border border-hairline bg-surface p-5">
        <h2 className="text-sm font-bold">イラストレーター別の詳細</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-hairline text-left text-xs text-ink-muted">
                <th className="px-3 py-2 font-medium">イラストレーター</th>
                <th className="px-3 py-2 text-right font-medium">ページ閲覧</th>
                <th className="px-3 py-2 text-right font-medium">ガチャ購入</th>
                <th className="px-3 py-2 text-right font-medium">単発</th>
                <th className="px-3 py-2 text-right font-medium">10連</th>
                <th className="px-3 py-2 text-right font-medium">購入率</th>
                <th className="px-3 py-2 text-right font-medium">売上</th>
              </tr>
            </thead>
            <tbody style={{ fontVariantNumeric: "tabular-nums" }}>
              {stats.map((s) => (
                <tr key={s.id} className="border-b border-hairline last:border-0">
                  <td className="px-3 py-2 font-medium">{s.name}</td>
                  <td className="px-3 py-2 text-right">
                    {s.pageViews.toLocaleString()}
                  </td>
                  <td className="px-3 py-2 text-right">{s.orders.toLocaleString()}</td>
                  <td className="px-3 py-2 text-right">{s.singles.toLocaleString()}</td>
                  <td className="px-3 py-2 text-right">
                    {s.multi10s.toLocaleString()}
                  </td>
                  <td className="px-3 py-2 text-right">{s.cvr}%</td>
                  <td className="px-3 py-2 text-right font-semibold">
                    {yen(s.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
