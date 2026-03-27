import { NextResponse } from "next/server";
import { serviceCatalog } from "@/lib/services/catalog";
import { isDatabaseConfigurationError } from "@/lib/server/db";
import { createQuoteRecord, parseQuoteInput } from "@/lib/server/quotes";
import { calculateQuote } from "@/lib/services/quote";

export async function GET() {
  return NextResponse.json({
    ok: true,
    services: Object.keys(serviceCatalog),
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const input = parseQuoteInput(body);
    const persist = body.persist === true;

    if (!persist) {
      const quote = calculateQuote(input);
      return NextResponse.json({ ok: true, quote });
    }

    const saved = await createQuoteRecord(input);

    return NextResponse.json({
      ok: true,
      quote: saved.quote,
      quoteId: saved.id,
      createdAt: saved.createdAt,
      message: "Orcamento salvo com sucesso.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Nao foi possivel calcular o pedido.";
    const status = isDatabaseConfigurationError(error) ? 503 : 400;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
