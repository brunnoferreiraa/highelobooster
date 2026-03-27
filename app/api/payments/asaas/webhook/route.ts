import { NextResponse } from "next/server";
import { isDatabaseConfigurationError } from "@/lib/server/db";
import { processAsaasWebhook } from "@/lib/server/payments";

function isWebhookAuthorized(request: Request) {
  const expected = process.env.ASAAS_WEBHOOK_TOKEN?.trim();

  if (!expected) {
    return true;
  }

  const headerToken =
    request.headers.get("asaas-access-token") ??
    request.headers.get("x-asaas-webhook-token") ??
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ??
    new URL(request.url).searchParams.get("token");

  return headerToken === expected;
}

export async function POST(request: Request) {
  try {
    if (!isWebhookAuthorized(request)) {
      return NextResponse.json({ ok: false, error: "Webhook nao autorizado." }, { status: 401 });
    }

    const body = (await request.json()) as {
      event?: string;
      payment?: { id?: string };
    };

    const payment = await processAsaasWebhook(body);
    return NextResponse.json({ ok: true, payment });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Nao foi possivel processar o webhook.";
    const status = isDatabaseConfigurationError(error) ? 503 : 400;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
