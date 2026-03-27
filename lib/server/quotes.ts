import { Prisma, type Quote as QuoteRecord } from "@prisma/client";
import { randomUUID } from "node:crypto";
import { getServiceConfig, serviceCatalog, type ServiceKey } from "@/lib/services/catalog";
import { calculateQuote, type QuoteRequest, type QuoteResult } from "@/lib/services/quote";
import { getPrismaClient } from "./db";
import { readString } from "./validation";

export type PersistedQuoteInput = QuoteRequest & {
  sourcePath?: string;
};

export type SavedQuote = {
  id: string;
  createdAt: string;
  serviceKey: ServiceKey;
  game: string;
  quote: QuoteResult;
};

type QuoteShape = {
  id: string;
  createdAt: Date;
};

function normalizeOptionalString(value: string | undefined) {
  const normalized = value?.trim();
  return normalized ? normalized : undefined;
}

function toMoneyDecimal(value: number) {
  return new Prisma.Decimal(value.toFixed(2));
}

function toRateDecimal(value: number) {
  return new Prisma.Decimal(value.toFixed(4));
}

export function parseQuoteInput(value: Record<string, unknown>): PersistedQuoteInput {
  const serviceKeyValue = readString(value.serviceKey);

  if (!serviceKeyValue || !(serviceKeyValue in serviceCatalog)) {
    throw new Error("Servico invalido.");
  }

  const currentTier = readString(value.currentTier).trim();
  const currentDivision = readString(value.currentDivision).trim();
  const targetTier = readString(value.targetTier).trim();
  const targetDivision = readString(value.targetDivision).trim();

  if (!currentTier || !currentDivision || !targetTier || !targetDivision) {
    throw new Error("Informe elo atual e meta desejada.");
  }

  return {
    serviceKey: serviceKeyValue as ServiceKey,
    currentTier,
    currentDivision,
    targetTier,
    targetDivision,
    queue: normalizeOptionalString(readString(value.queue)),
    coupon: normalizeOptionalString(readString(value.coupon)),
    sourcePath: normalizeOptionalString(readString(value.sourcePath)),
  };
}

export function prepareQuoteRecord(input: PersistedQuoteInput, id = randomUUID()) {
  const config = getServiceConfig(input.serviceKey);

  if (!config) {
    throw new Error("Servico invalido.");
  }

  const quote = calculateQuote(input);
  const resolvedQueue =
    config.queueOptions.find((item) => item.value === input.queue) ?? config.queueOptions[0];

  return {
    config,
    quote,
    data: {
      id,
      serviceKey: input.serviceKey,
      game: config.game,
      currentTier: input.currentTier,
      currentDivision: input.currentDivision,
      currentLabel: quote.currentLabel,
      targetTier: input.targetTier,
      targetDivision: input.targetDivision,
      targetLabel: quote.targetLabel,
      queueValue: resolvedQueue?.value ?? "padrao",
      queueLabel: quote.queueLabel,
      couponCode: normalizeOptionalString(input.coupon?.toUpperCase()) ?? null,
      couponApplied: quote.couponApplied,
      invalidSelection: quote.invalidSelection,
      steps: quote.steps,
      subtotal: toMoneyDecimal(quote.subtotal),
      discount: toMoneyDecimal(quote.discount),
      discountRate: toRateDecimal(quote.discountRate),
      total: toMoneyDecimal(quote.total),
      sourcePath: normalizeOptionalString(input.sourcePath) ?? null,
    } satisfies Prisma.QuoteUncheckedCreateInput,
  };
}

function serializeQuote(saved: QuoteShape, input: PersistedQuoteInput, quote: QuoteResult): SavedQuote {
  const config = getServiceConfig(input.serviceKey);

  if (!config) {
    throw new Error("Servico invalido.");
  }

  return {
    id: saved.id,
    createdAt: saved.createdAt.toISOString(),
    serviceKey: input.serviceKey,
    game: config.game,
    quote,
  };
}

export async function createQuoteRecord(input: PersistedQuoteInput) {
  const prepared = prepareQuoteRecord(input);
  const saved = await getPrismaClient().quote.create({
    data: prepared.data,
    select: {
      id: true,
      createdAt: true,
    },
  });

  return serializeQuote(saved, input, prepared.quote);
}

export function serializeStoredQuote(record: QuoteRecord) {
  return {
    id: record.id,
    createdAt: record.createdAt.toISOString(),
    serviceKey: record.serviceKey as ServiceKey,
    game: record.game,
    quote: {
      invalidSelection: record.invalidSelection,
      steps: record.steps,
      subtotal: Number(record.subtotal),
      discount: Number(record.discount),
      discountRate: Number(record.discountRate),
      total: Number(record.total),
      queueLabel: record.queueLabel,
      currentLabel: record.currentLabel,
      targetLabel: record.targetLabel,
      couponApplied: record.couponApplied,
    } satisfies QuoteResult,
  } satisfies SavedQuote;
}
