import "server-only";

import type { Prisma } from "@prisma/client";
import type { AdminDashboardData, AdminDashboardFilters } from "@/lib/admin/types";
import { getPrismaClient } from "./db";
import { serializeStoredQuote } from "./quotes";

function normalizeFilter(value: string | undefined) {
  return value?.trim() ?? "";
}

export function parseAdminFilters(value: Record<string, string | string[] | undefined>): AdminDashboardFilters {
  const pick = (key: keyof AdminDashboardFilters) => {
    const input = value[key];
    return normalizeFilter(Array.isArray(input) ? input[0] : input);
  };

  return {
    search: pick("search"),
    game: pick("game"),
    contactStatus: pick("contactStatus"),
    service: pick("service"),
    orderStatus: pick("orderStatus"),
    paymentStatus: pick("paymentStatus"),
  };
}

export async function getAdminDashboardData(rawFilters?: Partial<AdminDashboardFilters>): Promise<AdminDashboardData> {
  const prisma = getPrismaClient();
  const filters: AdminDashboardFilters = {
    search: normalizeFilter(rawFilters?.search),
    game: normalizeFilter(rawFilters?.game),
    contactStatus: normalizeFilter(rawFilters?.contactStatus),
    service: normalizeFilter(rawFilters?.service),
    orderStatus: normalizeFilter(rawFilters?.orderStatus),
    paymentStatus: normalizeFilter(rawFilters?.paymentStatus),
  };

  const contactWhere: Prisma.ContactLeadWhereInput = {
    ...(filters.game ? { game: { equals: filters.game, mode: "insensitive" } } : {}),
    ...(filters.contactStatus ? { status: { equals: filters.contactStatus, mode: "insensitive" } } : {}),
    ...(filters.service ? { service: { equals: filters.service, mode: "insensitive" } } : {}),
    ...(filters.search
      ? {
          OR: [
            { name: { contains: filters.search, mode: "insensitive" } },
            { whatsapp: { contains: filters.search, mode: "insensitive" } },
            { message: { contains: filters.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const quoteWhere: Prisma.QuoteWhereInput = {
    ...(filters.game ? { game: { equals: filters.game, mode: "insensitive" } } : {}),
    ...(filters.search
      ? {
          OR: [
            { currentLabel: { contains: filters.search, mode: "insensitive" } },
            { targetLabel: { contains: filters.search, mode: "insensitive" } },
            { serviceKey: { contains: filters.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const orderWhere: Prisma.OrderWhereInput = {
    ...(filters.game ? { game: { equals: filters.game, mode: "insensitive" } } : {}),
    ...(filters.orderStatus ? { status: { equals: filters.orderStatus, mode: "insensitive" } } : {}),
    ...(filters.search
      ? {
          OR: [
            { customerName: { contains: filters.search, mode: "insensitive" } },
            { customerEmail: { contains: filters.search, mode: "insensitive" } },
            { user: { email: { contains: filters.search, mode: "insensitive" } } },
            { user: { name: { contains: filters.search, mode: "insensitive" } } },
          ],
        }
      : {}),
  };

  const paymentWhere: Prisma.PaymentWhereInput = {
    ...(filters.paymentStatus ? { status: { equals: filters.paymentStatus, mode: "insensitive" } } : {}),
    ...(filters.game ? { order: { game: { equals: filters.game, mode: "insensitive" } } } : {}),
    ...(filters.search
      ? {
          OR: [
            { payerName: { contains: filters.search, mode: "insensitive" } },
            { payerEmail: { contains: filters.search, mode: "insensitive" } },
            { providerPaymentId: { contains: filters.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [contacts, quotes, orders, payments, counts] = await Promise.all([
    prisma.contactLead.findMany({
      where: contactWhere,
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.quote.findMany({
      where: quoteWhere,
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.order.findMany({
      where: orderWhere,
      orderBy: { createdAt: "desc" },
      take: 20,
      include: {
        quote: true,
        payments: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    }),
    prisma.payment.findMany({
      where: paymentWhere,
      orderBy: { createdAt: "desc" },
      take: 20,
      include: {
        order: {
          select: {
            id: true,
            game: true,
          },
        },
      },
    }),
    Promise.all([
      prisma.contactLead.count({ where: contactWhere }),
      prisma.quote.count({ where: quoteWhere }),
      prisma.order.count({ where: orderWhere }),
      prisma.payment.count({ where: paymentWhere }),
    ]),
  ]);

  return {
    stats: {
      contacts: counts[0],
      quotes: counts[1],
      orders: counts[2],
      payments: counts[3],
    },
    filters,
    contacts: contacts.map((contact) => ({
      id: contact.id,
      name: contact.name,
      whatsapp: contact.whatsapp,
      game: contact.game,
      service: contact.service,
      status: contact.status,
      createdAt: contact.createdAt.toISOString(),
    })),
    quotes: quotes.map(serializeStoredQuote),
    orders: orders.map((order) => ({
      id: order.id,
      game: order.game,
      status: order.status,
      total: Number(order.quote.total),
      currentLabel: order.quote.currentLabel,
      targetLabel: order.quote.targetLabel,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      createdAt: order.createdAt.toISOString(),
      userName: order.user?.name ?? null,
      userEmail: order.user?.email ?? null,
      paymentStatus: order.payments[0]?.status ?? null,
    })),
    payments: payments.map((payment) => ({
      id: payment.id,
      orderId: payment.orderId,
      game: payment.order.game,
      status: payment.status,
      provider: payment.provider,
      amount: Number(payment.amount),
      payerName: payment.payerName,
      payerEmail: payment.payerEmail,
      createdAt: payment.createdAt.toISOString(),
      paidAt: payment.paidAt?.toISOString() ?? null,
    })),
  };
}
