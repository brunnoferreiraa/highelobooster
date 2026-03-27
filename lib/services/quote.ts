import { getServiceConfig, type ServiceKey } from "./catalog";

export type QuoteRequest = {
  serviceKey: ServiceKey;
  currentTier: string;
  currentDivision: string;
  targetTier: string;
  targetDivision: string;
  queue?: string;
  coupon?: string;
};

export type QuoteResult = {
  invalidSelection: boolean;
  steps: number;
  subtotal: number;
  discount: number;
  discountRate: number;
  total: number;
  queueLabel: string;
  currentLabel: string;
  targetLabel: string;
  couponApplied: boolean;
};

export function calculateQuote(input: QuoteRequest): QuoteResult {
  const config = getServiceConfig(input.serviceKey);

  if (!config) {
    throw new Error("Servico invalido.");
  }

  const queueConfig =
    config.queueOptions.find((item) => item.value === input.queue) ?? config.queueOptions[0];

  const levels = config.tiers.flatMap((tier) =>
    tier.divisions.map((division) => ({
      key: `${tier.name}:${division.value}`,
      price: tier.price,
      label: division.label ? `${tier.name} ${division.label}` : tier.name,
    })),
  );

  const currentKey = `${input.currentTier}:${input.currentDivision}`;
  const targetKey = `${input.targetTier}:${input.targetDivision}`;
  const currentIndex = levels.findIndex((level) => level.key === currentKey);
  const targetIndex = levels.findIndex((level) => level.key === targetKey);

  if (currentIndex === -1 || targetIndex === -1) {
    throw new Error("Selecao de elo invalida.");
  }

  const invalidSelection = targetIndex <= currentIndex;
  const steps = invalidSelection ? 0 : targetIndex - currentIndex;
  const subtotalBase = invalidSelection
    ? 0
    : levels.slice(currentIndex + 1, targetIndex + 1).reduce((sum, level) => sum + level.price, 0);
  const subtotal = subtotalBase * queueConfig.modifier;
  const couponApplied = input.coupon?.trim().toUpperCase() === "HIGH5";
  const discountRate = 0.3 + (couponApplied ? 0.05 : 0);
  const discount = subtotal * discountRate;
  const total = Math.max(0, subtotal - discount);

  return {
    invalidSelection,
    steps,
    subtotal,
    discount,
    discountRate,
    total,
    queueLabel: queueConfig.label,
    currentLabel: levels[currentIndex].label,
    targetLabel: levels[targetIndex].label,
    couponApplied,
  };
}

