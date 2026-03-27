import { NextResponse } from "next/server";
import { getCurrentAdminUser } from "@/lib/server/admin";
import { isDatabaseConfigurationError } from "@/lib/server/db";
import { isPaymentConfigurationError, syncAsaasWebhook } from "@/lib/server/payments";

export async function POST() {
  try {
    const admin = await getCurrentAdminUser();

    if (!admin) {
      return NextResponse.json({ ok: false, error: "Acesso negado." }, { status: 403 });
    }

    const webhook = await syncAsaasWebhook();

    return NextResponse.json({
      ok: true,
      webhook,
      message: "Webhook do Asaas sincronizado com sucesso.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Nao foi possivel sincronizar o webhook.";
    const status = isDatabaseConfigurationError(error) || isPaymentConfigurationError(error) ? 503 : 400;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
