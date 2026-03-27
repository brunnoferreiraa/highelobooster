import { randomUUID } from "node:crypto";
import { getPrismaClient } from "./db";

export type ContactLead = {
  id: string;
  name: string;
  whatsapp: string;
  game: string;
  service: string;
  message: string;
  createdAt: string;
  status: "new";
};

export type CreateContactLeadInput = Omit<ContactLead, "id" | "createdAt" | "status">;

export async function createContactLead(input: CreateContactLeadInput) {
  const lead = await getPrismaClient().contactLead.create({
    data: {
      id: randomUUID(),
      name: input.name,
      whatsapp: input.whatsapp,
      game: input.game,
      service: input.service,
      message: input.message,
      status: "new",
    },
  });

  return {
    id: lead.id,
    name: lead.name,
    whatsapp: lead.whatsapp,
    game: lead.game,
    service: lead.service,
    message: lead.message,
    status: "new" as const,
    createdAt: lead.createdAt.toISOString(),
  };
}
