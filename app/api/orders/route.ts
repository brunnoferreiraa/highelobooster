import { NextResponse } from "next/server";
import { getCurrentUserFromCookies } from "@/lib/server/admin";
import { isDatabaseConfigurationError } from "@/lib/server/db";
import { createOrderFromQuote, listOrdersByUserId } from "@/lib/server/orders";
import { parseQuoteInput } from "@/lib/server/quotes";

export async function GET() {
  try {
    const user = await getCurrentUserFromCookies();

    if (!user) {
      return NextResponse.json({ ok: false, error: "Sessao nao encontrada." }, { status: 401 });
    }

    const orders = await listOrdersByUserId(user.id);
    return NextResponse.json({ ok: true, orders });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Nao foi possivel carregar os pedidos.";
    const status = isDatabaseConfigurationError(error) ? 503 : 500;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const input = parseQuoteInput(body);
    const user = await getCurrentUserFromCookies();
    const saved = await createOrderFromQuote(input, user?.id ?? null);

    return NextResponse.json({
      ok: true,
      order: saved.order,
      quote: saved.quote,
      checkoutUrl: `/checkout/${saved.order.id}`,
      message: "Pedido salvo com sucesso.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Nao foi possivel salvar o pedido.";
    const status = isDatabaseConfigurationError(error) ? 503 : 400;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
