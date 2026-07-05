import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth";
import { createSession, registerUser } from "@/lib/store";

export async function POST(req: Request) {
  const body = (await req.json()) as Partial<{
    name: string;
    email: string;
    password: string;
    postalCode: string;
    address: string;
    phone: string;
  }>;

  const required = ["name", "email", "password", "postalCode", "address", "phone"] as const;
  for (const key of required) {
    if (!body[key]?.trim()) {
      return NextResponse.json(
        { error: "未入力の項目があります" },
        { status: 400 },
      );
    }
  }
  if (body.password!.length < 8) {
    return NextResponse.json(
      { error: "パスワードは8文字以上にしてください" },
      { status: 400 },
    );
  }

  const result = registerUser({
    name: body.name!.trim(),
    email: body.email!.trim(),
    password: body.password!,
    postalCode: body.postalCode!.trim(),
    address: body.address!.trim(),
    phone: body.phone!.trim(),
  });
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 409 });
  }

  const token = createSession(result.user.id);
  const res = NextResponse.json({ ok: true, name: result.user.name });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
