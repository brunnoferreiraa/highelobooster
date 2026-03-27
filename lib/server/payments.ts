import "server-only";

import { Prisma } from "@prisma/client";
import { randomUUID } from "node:crypto";
import { getPrismaClient } from "./db";
import { getOrderForCheckout } from "./orders";
import {
  readString,
  validateCpfCnpj,
  validateEmail,
  validateName,
  validateOptionalPhone,
} from "./validation";

export class PaymentConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PaymentConfigurationError";
  }
}

type CreatePixPaymentInput = {
  orderId: string;
  userId?: string | null;
  requesterIsAdmin?: boolean;
  payerName: string;
  payerEmail: string;
  payerCpfCnpj: string;
  payerPhone?: string;
};

type AsaasCustomerResponse = {
  id: string;
};

type AsaasPaymentResponse = {
  id: string;
  status: string;
};

type AsaasPixQrCodeResponse = {
  encodedImage?: string;
  payload?: string;
  expirationDate?: string;
};

type SerializablePayment = {
  id: string;
  status: string;
  provider: string;
  amount: number;
  pixCode: string | null;
  pixQrCodeBase64: string | null;
  pixExpiresAt: string | null;
  paidAt: string | null;
};

type AsaasWebhookRecord = {
  id: string;
  name?: string;
  url: string;
  enabled?: boolean;
  interrupted?: boolean;
};

type AsaasWebhookListResponse = {
  data?: AsaasWebhookRecord[];
};

function getAsaasApiKey() {
  const value = process.env.ASAAS_API_KEY?.trim();

  if (!value) {
    throw new PaymentConfigurationError(
      "Configure ASAAS_API_KEY para habilitar o checkout PIX. Veja frontend/.env.example.",
    );
  }

  return value;
}

function getAsaasWebhookToken() {
  const value = process.env.ASAAS_WEBHOOK_TOKEN?.trim();

  if (!value) {
    throw new PaymentConfigurationError(
      "Configure ASAAS_WEBHOOK_TOKEN com um token forte para validar chamadas do webhook.",
    );
  }

  if (value.length < 32 || /\s/.test(value)) {
    throw new PaymentConfigurationError(
      "ASAAS_WEBHOOK_TOKEN precisa ter pelo menos 32 caracteres e nao pode conter espacos.",
    );
  }

  return value;
}

function getAsaasWebhookUrl() {
  const explicit = process.env.ASAAS_WEBHOOK_URL?.trim();

  if (explicit) {
    return explicit;
  }

  const baseUrl = process.env.APP_BASE_URL?.trim();

  if (!baseUrl) {
    throw new PaymentConfigurationError(
      "Configure APP_BASE_URL ou ASAAS_WEBHOOK_URL para registrar o webhook em producao.",
    );
  }

  return `${baseUrl.replace(/\/$/, "")}/api/payments/asaas/webhook`;
}

function getAsaasWebhookEmail() {
  const value = process.env.ASAAS_WEBHOOK_EMAIL?.trim();

  if (!value) {
    throw new PaymentConfigurationError(
      "Configure ASAAS_WEBHOOK_EMAIL para receber alertas de falha do webhook.",
    );
  }

  return value;
}

function getAsaasWebhookName() {
  return process.env.ASAAS_WEBHOOK_NAME?.trim() || "HighElo Booster Webhook";
}

function getAsaasBaseUrl() {
  const env = process.env.ASAAS_ENV?.trim().toLowerCase();
  return env === "production" ? "https://api.asaas.com/v3" : "https://api-sandbox.asaas.com/v3";
}

function canReusePaymentStatus(status: string | null | undefined) {
  return status === "paid" || status === "awaiting_payment" || status === "pending";
}

async function asaasFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${getAsaasBaseUrl()}${path}`, {
    ...init,
    headers: {
      accept: "application/json",
      "Content-Type": "application/json",
      access_token: getAsaasApiKey(),
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Asaas retornou erro ao processar o PIX. ${message.slice(0, 180)}`);
  }

  return (await response.json()) as T;
}

function serializePayment(payment: {
  id: string;
  status: string;
  provider: string;
  amount: Prisma.Decimal;
  pixCode: string | null;
  pixQrCodeBase64: string | null;
  pixExpiresAt: Date | null;
  paidAt: Date | null;
}): SerializablePayment {
  return {
    id: payment.id,
    status: payment.status,
    provider: payment.provider,
    amount: Number(payment.amount),
    pixCode: payment.pixCode,
    pixQrCodeBase64: payment.pixQrCodeBase64,
    pixExpiresAt: payment.pixExpiresAt?.toISOString() ?? null,
    paidAt: payment.paidAt?.toISOString() ?? null,
  };
}

async function createAsaasCustomer(input: CreatePixPaymentInput) {
  return asaasFetch<AsaasCustomerResponse>("/customers", {
    method: "POST",
    body: JSON.stringify({
      name: input.payerName,
      cpfCnpj: input.payerCpfCnpj,
      email: input.payerEmail,
      mobilePhone: input.payerPhone || undefined,
      externalReference: input.orderId,
    }),
  });
}

async function createAsaasPixCharge(customerId: string, input: CreatePixPaymentInput, amount: number) {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dueDate = tomorrow.toISOString().slice(0, 10);

  return asaasFetch<AsaasPaymentResponse>("/payments", {
    method: "POST",
    body: JSON.stringify({
      customer: customerId,
      billingType: "PIX",
      value: amount,
      dueDate,
      description: `Pedido ${input.orderId} - High Elo Booster`,
      externalReference: input.orderId,
    }),
  });
}

async function getAsaasPixQrCode(paymentId: string) {
  return asaasFetch<AsaasPixQrCodeResponse>(`/payments/${paymentId}/pixQrCode`, {
    method: "GET",
  });
}

export function parsePixCheckoutInput(value: Record<string, unknown>) {
  return {
    payerName: validateName(readString(value.payerName)),
    payerEmail: validateEmail(readString(value.payerEmail)),
    payerCpfCnpj: validateCpfCnpj(readString(value.payerCpfCnpj)),
    payerPhone: validateOptionalPhone(readString(value.payerPhone)),
  };
}

export async function createPixPayment(input: CreatePixPaymentInput) {
  const order = await getOrderForCheckout(input.orderId);

  if (!order) {
    throw new Error("Pedido nao encontrado.");
  }

  if (order.userId && !input.requesterIsAdmin && order.userId !== input.userId) {
    throw new Error("Este pedido pertence a outro usuario.");
  }

  const latestPayment = order.payments[0];

  if (latestPayment && canReusePaymentStatus(latestPayment.status) && latestPayment.pixCode) {
    return {
      order,
      payment: {
        id: latestPayment.id,
        status: latestPayment.status,
        provider: latestPayment.provider,
        amount: latestPayment.amount,
        pixCode: latestPayment.pixCode,
        pixQrCodeBase64: latestPayment.pixQrCodeBase64,
        pixExpiresAt: latestPayment.pixExpiresAt,
        paidAt: latestPayment.paidAt,
      },
    };
  }

  const customer = await createAsaasCustomer(input);
  const charge = await createAsaasPixCharge(customer.id, input, order.total);
  const qrCode = await getAsaasPixQrCode(charge.id);

  await getPrismaClient().order.update({
    where: {
      id: input.orderId,
    },
    data: {
      status: "awaiting_payment",
      customerName: input.payerName,
      customerEmail: input.payerEmail,
      customerPhone: input.payerPhone || null,
    },
  });

  const payment = await getPrismaClient().payment.create({
    data: {
      id: randomUUID(),
      orderId: input.orderId,
      userId: input.userId ?? null,
      provider: "asaas",
      billingType: "PIX",
      status: charge.status.toLowerCase(),
      amount: new Prisma.Decimal(order.total.toFixed(2)),
      payerName: input.payerName,
      payerEmail: input.payerEmail,
      payerCpfCnpj: input.payerCpfCnpj,
      payerPhone: input.payerPhone || null,
      providerCustomerId: customer.id,
      providerPaymentId: charge.id,
      pixCode: qrCode.payload ?? null,
      pixQrCodeBase64: qrCode.encodedImage ?? null,
      pixExpiresAt: qrCode.expirationDate ? new Date(qrCode.expirationDate) : null,
      lastWebhookEvent: "PIX_CREATED",
    },
    select: {
      id: true,
      status: true,
      provider: true,
      amount: true,
      pixCode: true,
      pixQrCodeBase64: true,
      pixExpiresAt: true,
      paidAt: true,
    },
  });

  return {
    order: await getOrderForCheckout(input.orderId),
    payment: serializePayment(payment),
  };
}

function normalizeWebhookStatus(event: string) {
  switch (event) {
    case "PAYMENT_RECEIVED":
    case "PAYMENT_CONFIRMED":
      return "paid";
    case "PAYMENT_OVERDUE":
    case "PAYMENT_DELETED":
      return "expired";
    case "PAYMENT_REFUNDED":
    case "PAYMENT_PARTIALLY_REFUNDED":
      return "refunded";
    default:
      return "awaiting_payment";
  }
}

function normalizeOrderStatus(paymentStatus: string) {
  if (paymentStatus === "paid") {
    return "paid";
  }

  if (paymentStatus === "refunded") {
    return "refunded";
  }

  return "awaiting_payment";
}

export function isPaymentConfigurationError(error: unknown): error is PaymentConfigurationError {
  return error instanceof PaymentConfigurationError;
}

export async function syncAsaasWebhook() {
  const url = getAsaasWebhookUrl();
  const token = getAsaasWebhookToken();
  const email = getAsaasWebhookEmail();
  const name = getAsaasWebhookName();
  const events = [
    "PAYMENT_CREATED",
    "PAYMENT_UPDATED",
    "PAYMENT_CONFIRMED",
    "PAYMENT_RECEIVED",
    "PAYMENT_OVERDUE",
    "PAYMENT_DELETED",
    "PAYMENT_REFUNDED",
    "PAYMENT_PARTIALLY_REFUNDED",
  ];

  const payload = {
    name,
    url,
    email,
    enabled: true,
    interrupted: false,
    apiVersion: 3,
    authToken: token,
    sendType: "SEQUENTIALLY",
    events,
  };

  const existing = await asaasFetch<AsaasWebhookListResponse>("/webhooks", {
    method: "GET",
  });

  const current = existing.data?.find((item) => item.url === url);

  const webhook = current
    ? await asaasFetch<AsaasWebhookRecord>(`/webhooks/${current.id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      })
    : await asaasFetch<AsaasWebhookRecord>("/webhooks", {
        method: "POST",
        body: JSON.stringify(payload),
      });

  if (current?.interrupted) {
    await asaasFetch(`/webhooks/${current.id}/removeBackoff`, {
      method: "POST",
    });
  }

  return {
    id: webhook.id,
    url,
    events,
  };
}

export async function processAsaasWebhook(event: {
  event?: string;
  payment?: { id?: string };
}) {
  const providerPaymentId = event.payment?.id?.trim();
  const webhookEvent = event.event?.trim();

  if (!providerPaymentId || !webhookEvent) {
    throw new Error("Webhook de pagamento invalido.");
  }

  const payment = await getPrismaClient().payment.findUnique({
    where: {
      providerPaymentId,
    },
  });

  if (!payment) {
    return null;
  }

  const paymentStatus = normalizeWebhookStatus(webhookEvent);
  const paidAt = paymentStatus === "paid" ? new Date() : payment.paidAt;

  const updatedPayment = await getPrismaClient().payment.update({
    where: {
      id: payment.id,
    },
    data: {
      status: paymentStatus,
      paidAt,
      lastWebhookEvent: webhookEvent,
    },
    select: {
      id: true,
      status: true,
      provider: true,
      amount: true,
      pixCode: true,
      pixQrCodeBase64: true,
      pixExpiresAt: true,
      paidAt: true,
    },
  });

  await getPrismaClient().order.update({
    where: {
      id: payment.orderId,
    },
    data: {
      status: normalizeOrderStatus(paymentStatus),
    },
  });

  return serializePayment(updatedPayment);
}
