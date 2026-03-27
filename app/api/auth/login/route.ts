import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { authenticateUser, createSession, getSessionCookieOptions, SESSION_COOKIE_NAME } from "@/lib/server/auth";
import { isDatabaseConfigurationError } from "@/lib/server/db";
import { readString, validateEmail, validateLoginPassword } from "@/lib/server/validation";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const email = validateEmail(readString(body.email));
    const password = validateLoginPassword(readString(body.password));

    const user = await authenticateUser(email, password);
    const token = await createSession(user.id);
    const cookieStore = await cookies();

    cookieStore.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());

    return NextResponse.json({
      ok: true,
      user,
      message: `Bem-vindo de volta, ${user.name}.`,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Nao foi possivel entrar.";
    const status = isDatabaseConfigurationError(error) ? 503 : 400;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
