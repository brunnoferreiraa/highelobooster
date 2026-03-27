import "server-only";

import {
  ADMIN_CONTACT_STATUS_OPTIONS,
  ADMIN_ORDER_STATUS_OPTIONS,
  ADMIN_PAYMENT_STATUS_OPTIONS,
} from "@/lib/admin/types";
import { getPrismaClient } from "./db";

export type AdminResource = "contacts" | "quotes" | "orders" | "payments";

function isAllowed<T extends readonly string[]>(value: string, options: T): value is T[number] {
  return options.includes(value);
}

function normalizeOrderStatusFromPayment(status: string) {
  if (status === "paid") {
    return "paid";
  }

  if (status === "refunded") {
    return "refunded";
  }

  if (status === "expired" || status === "cancelled") {
    return "cancelled";
  }

  return "awaiting_payment";
}

export async function updateAdminRecordStatus(resource: AdminResource, id: string, status: string) {
  const prisma = getPrismaClient();

  if (resource === "contacts") {
    if (!isAllowed(status, ADMIN_CONTACT_STATUS_OPTIONS)) {
      throw new Error("Status de lead invalido.");
    }

    return prisma.contactLead.update({
      where: { id },
      data: { status },
    });
  }

  if (resource === "orders") {
    if (!isAllowed(status, ADMIN_ORDER_STATUS_OPTIONS)) {
      throw new Error("Status de pedido invalido.");
    }

    return prisma.order.update({
      where: { id },
      data: { status },
    });
  }

  if (resource === "payments") {
    if (!isAllowed(status, ADMIN_PAYMENT_STATUS_OPTIONS)) {
      throw new Error("Status de pagamento invalido.");
    }

    return prisma.$transaction(async (tx) => {
      const payment = await tx.payment.update({
        where: { id },
        data: {
          status,
          paidAt: status === "paid" ? new Date() : null,
        },
      });

      await tx.order.update({
        where: { id: payment.orderId },
        data: { status: normalizeOrderStatusFromPayment(status) },
      });

      return payment;
    });
  }

  throw new Error("Este registro nao aceita atualizacao de status.");
}

export async function deleteAdminRecord(resource: AdminResource, id: string) {
  const prisma = getPrismaClient();

  if (resource === "contacts") {
    await prisma.contactLead.delete({
      where: { id },
    });
    return;
  }

  if (resource === "payments") {
    await prisma.payment.delete({
      where: { id },
    });
    return;
  }

  if (resource === "orders") {
    await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id },
        select: { quoteId: true },
      });

      if (!order) {
        throw new Error("Pedido nao encontrado.");
      }

      await tx.payment.deleteMany({
        where: { orderId: id },
      });

      await tx.order.delete({
        where: { id },
      });

      await tx.quote.delete({
        where: { id: order.quoteId },
      });
    });
    return;
  }

  if (resource === "quotes") {
    await prisma.$transaction(async (tx) => {
      const relatedOrder = await tx.order.findUnique({
        where: { quoteId: id },
        select: { id: true },
      });

      if (relatedOrder) {
        await tx.payment.deleteMany({
          where: { orderId: relatedOrder.id },
        });

        await tx.order.delete({
          where: { id: relatedOrder.id },
        });
      }

      await tx.quote.delete({
        where: { id },
      });
    });
    return;
  }

  throw new Error("Recurso admin invalido.");
}
