import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/AuthForms";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

function safeNext(next: string | undefined): string {
  return next && next.startsWith("/") ? next : "/";
}

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const dest = safeNext(next);
  if (await getCurrentUser()) redirect(dest);

  return (
    <div className="mx-auto max-w-sm px-5 py-16">
      <p className="text-center text-[10px] tracking-[0.35em] text-ink-muted">
        SIGN UP
      </p>
      <h1 className="mt-2 text-center font-serif text-2xl tracking-[0.2em]">
        会員登録
      </h1>
      <div className="mt-10">
        <RegisterForm next={dest} />
      </div>
    </div>
  );
}
