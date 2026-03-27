import "server-only";

import { cookies } from "next/headers";
import { getUserBySessionToken, SESSION_COOKIE_NAME, type PublicUser } from "./auth";
import { isAdminEmail } from "./access";

export async function getCurrentUserFromCookies() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  return getUserBySessionToken(token);
}

export async function getCurrentAdminUser(): Promise<PublicUser | null> {
  const user = await getCurrentUserFromCookies();

  if (!user || !isAdminEmail(user.email)) {
    return null;
  }

  return user;
}
