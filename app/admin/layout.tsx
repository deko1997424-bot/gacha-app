import Link from "next/link";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">🛠️ 管理画面</h1>
        <nav className="flex gap-2 text-sm">
          <Link
            href="/admin"
            className="rounded-lg border border-hairline bg-surface px-3 py-1.5 hover:border-accent"
          >
            📊 分析ダッシュボード
          </Link>
          <Link
            href="/admin/shipments"
            className="rounded-lg border border-hairline bg-surface px-3 py-1.5 hover:border-accent"
          >
            📦 発送管理
          </Link>
        </nav>
      </div>
      {children}
    </div>
  );
}
