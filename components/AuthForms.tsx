"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

async function submitJson(url: string, body: unknown): Promise<string | null> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (res.ok) return null;
  const data = await res.json().catch(() => ({}));
  return data.error ?? "エラーが発生しました";
}

const inputClass =
  "w-full border border-hairline bg-surface px-3 py-2.5 text-sm outline-none focus:border-foreground";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs tracking-wider text-ink-secondary">
        {label}
      </span>
      {children}
    </label>
  );
}

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const err = await submitJson("/api/auth/login", { email, password });
    if (err) {
      setError(err);
      setBusy(false);
      return;
    }
    router.push(next);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <Field label="メールアドレス">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
          autoComplete="email"
          required
        />
      </Field>
      <Field label="パスワード">
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
          autoComplete="current-password"
          required
        />
      </Field>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="w-full bg-foreground py-3 text-sm tracking-[0.2em] text-background hover:opacity-85 disabled:opacity-40"
      >
        {busy ? "ログイン中……" : "ログイン"}
      </button>
      <p className="border border-hairline bg-surface p-3 text-xs leading-5 text-ink-muted">
        お試し用アカウント: demo@example.com / demo1234
      </p>
      <p className="text-center text-sm text-ink-secondary">
        はじめての方は
        <Link
          href={`/register?next=${encodeURIComponent(next)}`}
          className="mx-1 underline underline-offset-4 hover:text-foreground"
        >
          会員登録
        </Link>
        へ
      </p>
    </form>
  );
}

export function RegisterForm({ next }: { next: string }) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    postalCode: "",
    address: "",
    phone: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const err = await submitJson("/api/auth/register", form);
    if (err) {
      setError(err);
      setBusy(false);
      return;
    }
    router.push(next);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <Field label="お名前">
        <input value={form.name} onChange={set("name")} className={inputClass} autoComplete="name" required />
      </Field>
      <Field label="メールアドレス">
        <input type="email" value={form.email} onChange={set("email")} className={inputClass} autoComplete="email" required />
      </Field>
      <Field label="パスワード(8文字以上)">
        <input type="password" value={form.password} onChange={set("password")} className={inputClass} autoComplete="new-password" minLength={8} required />
      </Field>
      <div className="border-t border-hairline pt-5">
        <p className="mb-4 text-xs tracking-wider text-ink-muted">
          お届け先(当選グッズの発送に使用します)
        </p>
        <div className="space-y-4">
          <Field label="郵便番号">
            <input value={form.postalCode} onChange={set("postalCode")} className={inputClass} placeholder="150-0001" autoComplete="postal-code" required />
          </Field>
          <Field label="住所">
            <input value={form.address} onChange={set("address")} className={inputClass} autoComplete="street-address" required />
          </Field>
          <Field label="電話番号">
            <input value={form.phone} onChange={set("phone")} className={inputClass} placeholder="090-0000-0000" autoComplete="tel" required />
          </Field>
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="w-full bg-foreground py-3 text-sm tracking-[0.2em] text-background hover:opacity-85 disabled:opacity-40"
      >
        {busy ? "登録中……" : "登録してはじめる"}
      </button>
      <p className="text-center text-sm text-ink-secondary">
        アカウントをお持ちの方は
        <Link
          href={`/login?next=${encodeURIComponent(next)}`}
          className="mx-1 underline underline-offset-4 hover:text-foreground"
        >
          ログイン
        </Link>
        へ
      </p>
    </form>
  );
}

export function LogoutButton() {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/");
        router.refresh();
      }}
      className="text-xs tracking-widest text-ink-muted hover:text-foreground"
    >
      ログアウト
    </button>
  );
}
