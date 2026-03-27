import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createSession, getSessionCookieOptions, registerUser, SESSION_COOKIE_NAME } from "@/lib/server/auth";
import { isDatabaseConfigurationError } from "@/lib/server/db";
import { readString, validateEmail, validateGame, validateName, validateRegisterPassword } from "@/lib/server/validation";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const name = validateName(readString(body.name));
    const email = validateEmail(readString(body.email));
    const game = validateGame(readString(body.game));
    const password = validateRegisterPassword(readString(body.password));

    const user = await registerUser({ name, email, game, password });
    const token = await createSession(user.id);
    const cookieStore = await cookies();

    cookieStore.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());

    return NextResponse.json({
      ok: true,
      user,
      message: "Conta criada com sucesso.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Nao foi possivel criar a conta.";
    const status = isDatabaseConfigurationError(error) ? 503 : 400;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
