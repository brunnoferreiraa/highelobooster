import { NextResponse } from "next/server";
import { getCurrentAdminUser } from "@/lib/server/admin";
import { isDatabaseConfigurationError } from "@/lib/server/db";
import { getAdminDashboardData, parseAdminFilters } from "@/lib/server/dashboard";

export async function GET(request: Request) {
  try {
    const admin = await getCurrentAdminUser();

    if (!admin) {
      return NextResponse.json({ ok: false, error: "Acesso negado." }, { status: 403 });
    }

    const url = new URL(request.url);
    const filters = parseAdminFilters(Object.fromEntries(url.searchParams.entries()));
    const data = await getAdminDashboardData(filters);

    return NextResponse.json({ ok: true, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Nao foi possivel carregar o painel.";
    const status = isDatabaseConfigurationError(error) ? 503 : 500;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
