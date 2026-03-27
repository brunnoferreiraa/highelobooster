import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getUserBySessionToken, SESSION_COOKIE_NAME } from "@/lib/server/auth";
import { isDatabaseConfigurationError } from "@/lib/server/db";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (!token) {
      return NextResponse.json({ ok: false, user: null }, { status: 401 });
    }

    const user = await getUserBySessionToken(token);

    if (!user) {
      return NextResponse.json({ ok: false, user: null }, { status: 401 });
    }

    return NextResponse.json({ ok: true, user });
  } catch (error) {
    if (isDatabaseConfigurationError(error)) {
      return NextResponse.json({ ok: false, user: null, error: error.message }, { status: 503 });
    }

    return NextResponse.json({ ok: false, user: null, error: "Nao foi possivel validar a sessao." }, { status: 500 });
  }
}
