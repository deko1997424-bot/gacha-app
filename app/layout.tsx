import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "コラボガチャ | イラストレーターグッズガチャ",
  description:
    "好きなイラストレーターを選んでガチャを回すと、シールやアクリルキーホルダーなどのオリジナルグッズが当たる。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <header className="border-b border-hairline bg-surface">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
            <Link href="/" className="text-lg font-bold tracking-tight">
              🎁 コラボガチャ
            </Link>
            <nav className="flex items-center gap-4 text-sm text-ink-secondary">
              <Link href="/" className="hover:text-foreground">
                イラストレーター
              </Link>
              <Link href="/mypage" className="hover:text-foreground">
                マイページ
              </Link>
              <Link
                href="/admin"
                className="rounded-md border border-hairline px-2.5 py-1 hover:text-foreground"
              >
                管理画面
              </Link>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-hairline py-6 text-center text-xs text-ink-muted">
          コラボガチャ(プロトタイプ) — 当選グッズは後日発送されます
        </footer>
      </body>
    </html>
  );
}
