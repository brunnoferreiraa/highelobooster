import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { deleteSession, SESSION_COOKIE_NAME } from "@/lib/server/auth";
import { isDatabaseConfigurationError } from "@/lib/server/db";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (token) {
      await deleteSession(token);
      cookieStore.delete(SESSION_COOKIE_NAME);
    }

    return NextResponse.json({ ok: true, message: "Sessao encerrada." });
  } catch (error) {
    if (isDatabaseConfigurationError(error)) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 503 });
    }

    return NextResponse.json({ ok: false, error: "Nao foi possivel encerrar a sessao." }, { status: 500 });
  }
}
