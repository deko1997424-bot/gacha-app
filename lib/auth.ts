import { cookies } from "next/headers";
import { getSessionUserId, getUser } from "./store";
import type { User } from "./types";

export const SESSION_COOKIE = "gacha_session";

/** サーバーコンポーネント/Route Handlerから現在のログインユーザーを取得する */
export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const userId = getSessionUserId(token);
  return userId ? getUser(userId) : null;
}
