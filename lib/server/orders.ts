import { type Order, type Payment, type Quote } from "@prisma/client";
import { randomUUID } from "node:crypto";
import { getPrismaClient } from "./db";
import { prepareQuoteRecord, type PersistedQuoteInput } from "./quotes";

type OrderWithQuote = Order & {
  quote: Quote;
  payments?: Payment[];
};

export type SavedOrder = {
  id: string;
  quoteId: string;
  serviceKey: string;
  game: string;
  status: string;
  createdAt: string;
  total: number;
  currentLabel: string;
  targetLabel: string;
  customerName?: string | null;
  customerEmail?: string | null;
  customerPhone?: string | null;
  paymentStatus?: string | null;
  checkoutReady: boolean;
};

function serializeOrder(order: OrderWithQuote): SavedOrder {
  const latestPayment = order.payments?.[0] ?? null;

  return {
    id: order.id,
    quoteId: order.quoteId,
    serviceKey: order.serviceKey,
    game: order.game,
    status: order.status,
    createdAt: order.createdAt.toISOString(),
    total: Number(order.quote.total),
    currentLabel: order.quote.currentLabel,
    targetLabel: order.quote.targetLabel,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    customerPhone: order.customerPhone,
    paymentStatus: latestPayment?.status ?? null,
    checkoutReady: order.status !== "paid",
  };
}

export async function createOrderFromQuote(input: PersistedQuoteInput, userId?: string | null) {
  const prepared = prepareQuoteRecord(input);

  if (prepared.quote.invalidSelection) {
    throw new Error("Selecione uma meta acima do elo atual para fechar o pedido.");
  }

  const quoteId = prepared.data.id;
  const order = await getPrismaClient().$transaction(async (tx) => {
    await tx.quote.create({
      data: prepared.data,
    });

    return tx.order.create({
      data: {
        id: randomUUID(),
        quoteId,
        userId: userId ?? null,
        serviceKey: prepared.config.serviceKey,
        game: prepared.config.game,
        status: "pending",
        customerName: userId ? undefined : null,
        customerEmail: userId ? undefined : null,
        customerPhone: userId ? undefined : null,
        sourcePath: prepared.data.sourcePath,
      },
      include: {
        quote: true,
        payments: {
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
        },
      },
    });
  });

  return {
    order: serializeOrder(order),
    quote: prepared.quote,
  };
}

export async function listOrdersByUserId(userId: string) {
  const orders = await getPrismaClient().order.findMany({
    where: {
      userId,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 8,
    include: {
      quote: true,
      payments: {
        orderBy: {
          createdAt: "desc",
        },
        take: 1,
      },
    },
  });

  return orders.map(serializeOrder);
}

export async function getOrderForCheckout(orderId: string) {
  const order = await getPrismaClient().order.findUnique({
    where: {
      id: orderId,
    },
    include: {
      quote: true,
      payments: {
        orderBy: {
          createdAt: "desc",
        },
      },
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  if (!order) {
    return null;
  }

  return {
    ...serializeOrder(order),
    sourcePath: order.sourcePath,
    userId: order.userId,
    userName: order.user?.name ?? null,
    userEmail: order.user?.email ?? null,
    payments: order.payments.map((payment) => ({
      id: payment.id,
      provider: payment.provider,
      status: payment.status,
      amount: Number(payment.amount),
      pixCode: payment.pixCode,
      pixQrCodeBase64: payment.pixQrCodeBase64,
      pixExpiresAt: payment.pixExpiresAt?.toISOString() ?? null,
      paidAt: payment.paidAt?.toISOString() ?? null,
      providerPaymentId: payment.providerPaymentId,
      payerName: payment.payerName,
      payerEmail: payment.payerEmail,
      payerPhone: payment.payerPhone,
      payerCpfCnpj: payment.payerCpfCnpj,
    })),
  };
}
