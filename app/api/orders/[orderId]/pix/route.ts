import { NextResponse } from "next/server";
import { getCurrentUserFromCookies } from "@/lib/server/admin";
import { isDatabaseConfigurationError } from "@/lib/server/db";
import {
  createPixPayment,
  isPaymentConfigurationError,
  parsePixCheckoutInput,
} from "@/lib/server/payments";

type RouteContext = {
  params: Promise<{
    orderId: string;
  }>;
};

export async function POST(request: Request, context: RouteContext) {
  try {
    const { orderId } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;
    const checkout = parsePixCheckoutInput(body);
    const user = await getCurrentUserFromCookies();

    const saved = await createPixPayment({
      orderId,
      userId: user?.id ?? null,
      requesterIsAdmin: user?.isAdmin ?? false,
      payerName: checkout.payerName,
      payerEmail: checkout.payerEmail,
      payerCpfCnpj: checkout.payerCpfCnpj,
      payerPhone: checkout.payerPhone,
    });

    return NextResponse.json({
      ok: true,
      order: saved.order,
      payment: saved.payment,
      message: "Cobranca PIX gerada com sucesso.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Nao foi possivel gerar o PIX.";
    const status = isDatabaseConfigurationError(error) || isPaymentConfigurationError(error) ? 503 : 400;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
