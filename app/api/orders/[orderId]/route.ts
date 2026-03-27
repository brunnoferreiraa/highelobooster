import { NextResponse } from "next/server";
import { getCurrentUserFromCookies } from "@/lib/server/admin";
import { isDatabaseConfigurationError } from "@/lib/server/db";
import { getOrderForCheckout } from "@/lib/server/orders";

type RouteContext = {
  params: Promise<{
    orderId: string;
  }>;
};

export async function GET(_: Request, context: RouteContext) {
  try {
    const { orderId } = await context.params;
    const order = await getOrderForCheckout(orderId);

    if (!order) {
      return NextResponse.json({ ok: false, error: "Pedido nao encontrado." }, { status: 404 });
    }

    const user = await getCurrentUserFromCookies();

    if (order.userId && (!user || (order.userId !== user.id && !user.isAdmin))) {
      return NextResponse.json({ ok: false, error: "Voce nao tem acesso a este pedido." }, { status: 403 });
    }

    return NextResponse.json({ ok: true, order });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Nao foi possivel carregar o pedido.";
    const status = isDatabaseConfigurationError(error) ? 503 : 500;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
