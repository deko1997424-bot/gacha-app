import Link from "next/link";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
        <div>
          <p className="text-[10px] tracking-[0.35em] text-ink-muted">ADMIN</p>
          <h1 className="mt-1 font-serif text-xl tracking-[0.2em]">管理画面</h1>
        </div>
        <nav className="flex gap-2 text-sm">
          <Link
            href="/admin"
            className="border border-hairline bg-surface px-4 py-1.5 tracking-wider hover:border-accent"
          >
            分析ダッシュボード
          </Link>
          <Link
            href="/admin/shipments"
            className="border border-hairline bg-surface px-4 py-1.5 tracking-wider hover:border-accent"
          >
            発送管理
          </Link>
        </nav>
      </div>
      {children}
    </div>
  );
}
