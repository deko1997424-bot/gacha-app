import type { Metadata } from "next";
import Link from "next/link";
import { LogoutButton } from "@/components/AuthForms";
import { getCurrentUser } from "@/lib/auth";
import "./globals.css";

export const metadata: Metadata = {
  title: "コラボガチャ | イラストレーターグッズガチャ",
  description:
    "好きなイラストレーターを選んでガチャを回すと、シールやアクリルキーホルダーなどのオリジナルグッズが当たる。",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();
  return (
    <html lang="ja" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <header className="border-b border-hairline bg-surface/80 backdrop-blur-sm">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
            <Link href="/" className="font-serif text-xl tracking-[0.2em]">
              コラボガチャ
              <span className="ml-3 hidden text-[10px] tracking-[0.3em] text-ink-muted sm:inline">
                ILLUSTRATOR GOODS GACHA
              </span>
            </Link>
            <nav className="flex items-center gap-6 text-sm text-ink-secondary">
              <Link href="/" className="hover:text-foreground">
                作家一覧
              </Link>
              <Link href="/mypage" className="hover:text-foreground">
                マイページ
              </Link>
              {user ? (
                <span className="flex items-center gap-3">
                  <span className="hidden text-xs text-ink-muted sm:inline">
                    {user.name} さん
                  </span>
                  <LogoutButton />
                </span>
              ) : (
                <Link
                  href="/login"
                  className="border border-hairline px-3 py-1 text-xs tracking-widest hover:border-foreground"
                >
                  ログイン
                </Link>
              )}
              <Link
                href="/admin"
                className="border-b border-transparent text-xs tracking-widest text-ink-muted hover:border-hairline hover:text-foreground"
              >
                管理画面
              </Link>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-hairline py-8 text-center">
          <p className="font-serif text-sm tracking-[0.25em] text-ink-secondary">
            コラボガチャ
          </p>
          <p className="mt-2 text-xs text-ink-muted">
            当選グッズは後日、ご登録の住所へお届けします(プロトタイプ)
          </p>
        </footer>
      </body>
    </html>
  );
}
