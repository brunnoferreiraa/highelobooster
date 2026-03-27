import { NextResponse } from "next/server";
import { getCurrentAdminUser } from "@/lib/server/admin";
import { deleteAdminRecord, type AdminResource, updateAdminRecordStatus } from "@/lib/server/admin-records";
import { isDatabaseConfigurationError } from "@/lib/server/db";

type RouteContext = {
  params: Promise<{
    resource: string;
    id: string;
  }>;
};

function isValidResource(value: string): value is AdminResource {
  return value === "contacts" || value === "quotes" || value === "orders" || value === "payments";
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const admin = await getCurrentAdminUser();

    if (!admin) {
      return NextResponse.json({ ok: false, error: "Acesso negado." }, { status: 403 });
    }

    const { resource, id } = await context.params;

    if (!isValidResource(resource)) {
      return NextResponse.json({ ok: false, error: "Recurso admin invalido." }, { status: 400 });
    }

    const body = (await request.json()) as { status?: string };
    const status = body.status?.trim() ?? "";

    if (!status) {
      return NextResponse.json({ ok: false, error: "Informe o status desejado." }, { status: 400 });
    }

    await updateAdminRecordStatus(resource, id, status);
    return NextResponse.json({ ok: true, message: "Status atualizado com sucesso." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Nao foi possivel atualizar o status.";
    const status = isDatabaseConfigurationError(error) ? 503 : 400;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}

export async function DELETE(_: Request, context: RouteContext) {
  try {
    const admin = await getCurrentAdminUser();

    if (!admin) {
      return NextResponse.json({ ok: false, error: "Acesso negado." }, { status: 403 });
    }

    const { resource, id } = await context.params;

    if (!isValidResource(resource)) {
      return NextResponse.json({ ok: false, error: "Recurso admin invalido." }, { status: 400 });
    }

    await deleteAdminRecord(resource, id);
    return NextResponse.json({ ok: true, message: "Registro removido com sucesso." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Nao foi possivel remover o registro.";
    const status = isDatabaseConfigurationError(error) ? 503 : 400;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
