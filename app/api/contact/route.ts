import { NextResponse } from "next/server";
import { createContactLead } from "@/lib/server/contacts";
import { isDatabaseConfigurationError } from "@/lib/server/db";
import {
  readString,
  validateGame,
  validateMessage,
  validateName,
  validateService,
  validateWhatsapp,
} from "@/lib/server/validation";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const name = validateName(readString(body.name));
    const whatsapp = validateWhatsapp(readString(body.whatsapp));
    const game = validateGame(readString(body.game));
    const service = validateService(readString(body.service));
    const message = validateMessage(readString(body.message));

    const lead = await createContactLead({
      name,
      whatsapp,
      game,
      service,
      message,
    });

    return NextResponse.json({
      ok: true,
      leadId: lead.id,
      message: "Solicitacao enviada com sucesso. Nossa equipe deve retornar em breve.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Nao foi possivel enviar sua solicitacao.";
    const status = isDatabaseConfigurationError(error) ? 503 : 400;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
