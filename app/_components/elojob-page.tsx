"use client";

import { useDeferredValue, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SiteHeader from "./site-header";
import SiteFooter from "./site-footer";
import { calculateQuote, type QuoteResult } from "@/lib/services/quote";
import type { ServiceConfig } from "@/lib/services/catalog";

type EloJobPageProps = ServiceConfig;
type StatusState = { type: "idle" | "success" | "error"; message: string };
type SavedOrder = {
  id: string;
  quoteId: string;
  serviceKey: string;
  game: string;
  status: string;
  createdAt: string;
  total: number;
  currentLabel: string;
  targetLabel: string;
};

const money = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function ArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-5-5 5 5-5 5" />
    </svg>
  );
}

export default function EloJobPage(props: EloJobPageProps) {
  const router = useRouter();
  const { serviceKey, game, heroTitle, heroDescription, eyebrow, accentText, accentSurface, accentButton, heroBullets, tiers, queueOptions, defaultCurrent, defaultTarget, benefits, trustCards, faqs } = props;
  const [openFaq, setOpenFaq] = useState(0);
  const [currentTier, setCurrentTier] = useState(defaultCurrent.tier);
  const [currentDivision, setCurrentDivision] = useState(defaultCurrent.division);
  const [targetTier, setTargetTier] = useState(defaultTarget.tier);
  const [targetDivision, setTargetDivision] = useState(defaultTarget.division);
  const [queue, setQueue] = useState(queueOptions[0]?.value ?? "padrao");
  const [coupon, setCoupon] = useState("");
  const [quoteStatus, setQuoteStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [quoteError, setQuoteError] = useState("");
  const [quoteActionStatus, setQuoteActionStatus] = useState<StatusState>({ type: "idle", message: "" });
  const [orderActionStatus, setOrderActionStatus] = useState<StatusState>({ type: "idle", message: "" });
  const [isSavingQuote, setIsSavingQuote] = useState(false);
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const deferredCoupon = useDeferredValue(coupon);

  const currentTierConfig = tiers.find((tier) => tier.name === currentTier) ?? tiers[0];
  const targetTierConfig = tiers.find((tier) => tier.name === targetTier) ?? tiers[0];
  const [quote, setQuote] = useState<QuoteResult>(() =>
    calculateQuote({
      serviceKey,
      currentTier: defaultCurrent.tier,
      currentDivision: defaultCurrent.division,
      targetTier: defaultTarget.tier,
      targetDivision: defaultTarget.division,
      queue: queueOptions[0]?.value,
      coupon: "",
    }),
  );

  useEffect(() => {
    setQuoteActionStatus({ type: "idle", message: "" });
    setOrderActionStatus({ type: "idle", message: "" });
  }, [serviceKey, currentTier, currentDivision, targetTier, targetDivision, queue, coupon]);

  useEffect(() => {
    const controller = new AbortController();

    const loadQuote = async () => {
      setQuoteStatus("loading");
      setQuoteError("");

      try {
        const response = await fetch("/api/quote", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          signal: controller.signal,
          body: JSON.stringify({
            serviceKey,
            currentTier,
            currentDivision,
            targetTier,
            targetDivision,
            queue,
            coupon: deferredCoupon,
          }),
        });

        const payload = (await response.json()) as {
          ok: boolean;
          error?: string;
          quote?: QuoteResult;
        };

        if (!response.ok || !payload.ok || !payload.quote) {
          throw new Error(payload.error ?? "Nao foi possivel calcular o pedido.");
        }

        setQuote(payload.quote);
        setQuoteStatus("ready");
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setQuoteStatus("error");
        setQuoteError(error instanceof Error ? error.message : "Nao foi possivel calcular o pedido.");
      }
    };

    loadQuote();

    return () => controller.abort();
  }, [serviceKey, currentTier, currentDivision, targetTier, targetDivision, queue, deferredCoupon]);

  const invalidSelection = quote.invalidSelection;
  const steps = quote.steps;
  const subtotal = quote.subtotal;
  const discount = quote.discount;
  const total = quote.total;
  const actionDisabled = invalidSelection || quoteStatus === "loading" || quoteStatus === "error";

  const getPayload = () => ({
    serviceKey,
    currentTier,
    currentDivision,
    targetTier,
    targetDivision,
    queue,
    coupon,
    sourcePath: `/${serviceKey}`,
  });

  const changeTier = (type: "current" | "target", nextTier: string) => {
    const tier = tiers.find((item) => item.name === nextTier) ?? tiers[0];
    const nextDivision = tier.divisions[0]?.value ?? "";

    if (type === "current") {
      setCurrentTier(nextTier);
      setCurrentDivision(nextDivision);
      return;
    }

    setTargetTier(nextTier);
    setTargetDivision(nextDivision);
  };

  const handleSaveQuote = async () => {
    if (actionDisabled) {
      setQuoteActionStatus({
        type: "error",
        message: "Defina uma meta valida para salvar seu orcamento.",
      });
      return;
    }

    setIsSavingQuote(true);
    setQuoteActionStatus({
      type: "idle",
      message: "Salvando seu orcamento no banco...",
    });

    try {
      const response = await fetch("/api/quote", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...getPayload(),
          persist: true,
        }),
      });

      const payload = (await response.json()) as {
        ok: boolean;
        error?: string;
        quoteId?: string;
      };

      if (!response.ok || !payload.ok || !payload.quoteId) {
        throw new Error(payload.error ?? "Nao foi possivel salvar o orcamento.");
      }

      setQuoteActionStatus({
        type: "success",
        message: `Orcamento salvo com o codigo ${payload.quoteId.slice(0, 8).toUpperCase()}.`,
      });
    } catch (error) {
      setQuoteActionStatus({
        type: "error",
        message: error instanceof Error ? error.message : "Nao foi possivel salvar o orcamento.",
      });
    } finally {
      setIsSavingQuote(false);
    }
  };

  const handleCreateOrder = async () => {
    if (actionDisabled) {
      setOrderActionStatus({
        type: "error",
        message: "Defina uma meta valida para fechar seu pedido.",
      });
      return;
    }

    setIsCreatingOrder(true);
    setOrderActionStatus({
      type: "idle",
      message: "Salvando seu pedido no banco...",
    });

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(getPayload()),
      });

      const payload = (await response.json()) as {
        ok: boolean;
        error?: string;
        order?: SavedOrder;
        checkoutUrl?: string;
      };

      if (!response.ok || !payload.ok || !payload.order) {
        throw new Error(payload.error ?? "Nao foi possivel salvar o pedido.");
      }

      setOrderActionStatus({
        type: "success",
        message: `Pedido ${payload.order.id.slice(0, 8).toUpperCase()} salvo com sucesso. Agora voce pode seguir para contato ou acompanhar pela conta.`,
      });

      if (payload.checkoutUrl) {
        router.push(payload.checkoutUrl);
      }
    } catch (error) {
      setOrderActionStatus({
        type: "error",
        message: error instanceof Error ? error.message : "Nao foi possivel salvar o pedido.",
      });
    } finally {
      setIsCreatingOrder(false);
    }
  };

  return (
    <div className="page-backdrop relative min-h-screen overflow-x-clip pb-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-20 h-[38rem] bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.16),_transparent_30%),linear-gradient(180deg,_rgba(2,6,23,1),_rgba(2,6,23,1))]" />
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 -z-20 h-[32rem] ${accentSurface}`} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:96px_96px] opacity-20 [mask-image:linear-gradient(180deg,black,transparent_85%)]" />

      <SiteHeader />

      <main className="page-shell px-4 pb-24 pt-6 sm:px-6 lg:px-8">
        <section className="grid items-start gap-10 py-10 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] xl:gap-14">
          <div className="max-w-2xl">
            <p className={`eyebrow ${accentText}`}>{eyebrow}</p>
            <h1 className="headline-display mt-5 text-4xl font-semibold sm:text-6xl">{heroTitle}</h1>
            <p className="copy-muted mt-6 text-base sm:text-lg">{heroDescription}</p>
            <div className="mt-8 flex flex-wrap gap-3 text-sm text-slate-200">
              {heroBullets.map((item) => (
                <span key={item} className="helper-chip">{item}</span>
              ))}
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="metric-tile">
                <p className="eyebrow text-slate-400">Oferta base</p>
                <p className="metric-value mt-3">30%</p>
              </div>
              <div className="metric-tile">
                <p className="eyebrow text-slate-400">Cupom extra</p>
                <p className="metric-value mt-3">+5%</p>
              </div>
              <div className="metric-tile">
                <p className="eyebrow text-slate-400">Suporte</p>
                <p className="metric-value mt-3">24/7</p>
              </div>
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#resumo" className={`action-primary text-slate-950 ${accentButton}`}>
                Simular valor
                <ArrowIcon />
              </a>
              <Link href="/contato" className="action-secondary">
                Chamar no suporte
              </Link>
            </div>
          </div>

          <section className="panel-surface rounded-[2rem] p-6 sm:p-8">
            <div className="grid gap-8 xl:grid-cols-[minmax(0,1.18fr)_18rem] xl:items-start">
              <div className="min-w-0 space-y-6">
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1">
                  <div className="field-shell min-w-0">
                    <label className="field-label">Elo atual</label>
                    <select value={currentTier} onChange={(event) => changeTier("current", event.target.value)} className="field-control">
                      {tiers.map((tier) => <option key={tier.name} value={tier.name}>{tier.name}</option>)}
                    </select>
                  </div>
                  <div className="field-shell min-w-0">
                    <label className="field-label">Divisao</label>
                    <select value={currentDivision} onChange={(event) => setCurrentDivision(event.target.value)} disabled={currentTierConfig.divisions.length === 1} className="field-control disabled:opacity-60">
                      {currentTierConfig.divisions.map((division) => <option key={division.value} value={division.value}>{division.label || "Unica"}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1">
                  <div className="field-shell min-w-0">
                    <label className="field-label">Elo desejado</label>
                    <select value={targetTier} onChange={(event) => changeTier("target", event.target.value)} className="field-control">
                      {tiers.map((tier) => <option key={tier.name} value={tier.name}>{tier.name}</option>)}
                    </select>
                  </div>
                  <div className="field-shell min-w-0">
                    <label className="field-label">Divisao</label>
                    <select value={targetDivision} onChange={(event) => setTargetDivision(event.target.value)} disabled={targetTierConfig.divisions.length === 1} className="field-control disabled:opacity-60">
                      {targetTierConfig.divisions.map((division) => <option key={division.value} value={division.value}>{division.label || "Unica"}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1">
                  <div className="field-shell min-w-0">
                    <label className="field-label">Fila</label>
                    <select value={queue} onChange={(event) => setQueue(event.target.value)} disabled={queueOptions.length === 1} className="field-control disabled:opacity-60">
                      {queueOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                    </select>
                  </div>
                  <div className="field-shell min-w-0">
                    <label className="field-label">Cupom</label>
                    <input value={coupon} onChange={(event) => setCoupon(event.target.value)} placeholder="HIGH5" className="field-control placeholder:text-slate-500" />
                    <p className="text-xs text-slate-500">Use `HIGH5` para ver o desconto promocional aplicado no pedido.</p>
                  </div>
                </div>

                {invalidSelection ? (
                  <div className="status-note text-sm leading-7">
                    Selecione uma meta acima do elo atual para liberar o valor estimado,
                    o prazo da entrega e o desconto do pedido.
                  </div>
                ) : null}

                {quoteStatus === "error" ? (
                  <div className="status-note text-sm leading-7">
                    {quoteError}
                  </div>
                ) : null}

                <div className="surface-soft rounded-[1.75rem] p-5 text-sm leading-7 text-slate-300">
                  Preencha sua subida para visualizar valor estimado, prazo e desconto antes de falar com a equipe.
                  Isso reduz duvidas e acelera a decisao do cliente.
                </div>
              </div>

              <aside id="resumo" className="sticky-card min-w-0 rounded-[1.75rem] border border-white/10 bg-slate-950/75 p-6">
                <p className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${accentText}`}>Resumo do pedido</p>
                <h2 className="mt-4 font-mono text-3xl font-semibold uppercase text-white">{game}</h2>
                <p className="mt-3 text-sm leading-6 text-slate-300">{invalidSelection ? "Escolha um elo desejado acima do atual para ver o valor." : `De ${quote.currentLabel} para ${quote.targetLabel}.`}</p>
                <div className="mt-5 flex flex-wrap gap-2 text-xs text-slate-200">
                  <span className="helper-chip">Atual: {quote.currentLabel}</span>
                  <span className="helper-chip">Meta: {quote.targetLabel}</span>
                </div>
                <div className="mt-6 space-y-3 text-sm text-slate-300">
                  <div className="flex items-center justify-between"><span>Fila</span><span>{quote.queueLabel}</span></div>
                  <div className="flex items-center justify-between"><span>Prazo estimado</span><span>{steps} dia{steps === 1 ? "" : "s"}</span></div>
                  <div className="flex items-center justify-between"><span>Subtotal</span><span>{money.format(subtotal)}</span></div>
                  <div className="flex items-center justify-between"><span>Desconto</span><span>- {money.format(discount)}</span></div>
                </div>
                <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 px-5 py-6 text-center">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">Valor final</p>
                  <p className="mt-3 font-mono text-4xl font-semibold uppercase text-white">{money.format(total)}</p>
                </div>
                {quoteStatus === "loading" ? (
                  <p className="mt-4 text-xs uppercase tracking-[0.18em] text-slate-500">Atualizando simulacao...</p>
                ) : null}
                <div className="mt-6 flex flex-col gap-3">
                  <button type="button" onClick={handleCreateOrder} disabled={actionDisabled || isCreatingOrder} className={`action-primary text-slate-950 disabled:cursor-not-allowed disabled:opacity-60 ${accentButton}`}>
                    {isCreatingOrder ? "Salvando pedido..." : "Quero fechar meu pedido"}
                    <ArrowIcon />
                  </button>
                  <button type="button" onClick={handleSaveQuote} disabled={actionDisabled || isSavingQuote} className="action-secondary disabled:cursor-not-allowed disabled:opacity-60">
                    {isSavingQuote ? "Salvando orcamento..." : "Salvar orcamento"}
                  </button>
                  <Link href="/" className="action-secondary">Ver outros servicos</Link>
                </div>
                {quoteActionStatus.message ? (
                  <div className={quoteActionStatus.type === "error" ? "status-note mt-4 text-sm leading-7" : "surface-soft mt-4 rounded-[1.5rem] p-4 text-sm leading-7 text-slate-300"}>
                    {quoteActionStatus.message}
                  </div>
                ) : null}
                {orderActionStatus.message ? (
                  <div className={orderActionStatus.type === "error" ? "status-note mt-4 text-sm leading-7" : "surface-soft mt-4 rounded-[1.5rem] p-4 text-sm leading-7 text-slate-300"}>
                    {orderActionStatus.message}
                  </div>
                ) : null}
              </aside>
            </div>
          </section>
        </section>

        <section className="grid gap-6 py-8 md:grid-cols-2 xl:grid-cols-3">
          {trustCards.map((card) => (
            <article key={card.title} className="card-hover panel-surface rounded-[1.75rem] p-6">
              <h3 className="font-mono text-2xl font-semibold uppercase text-white">{card.title}</h3>
              <p className="mt-4 text-sm leading-7 text-slate-300">{card.description}</p>
            </article>
          ))}
        </section>

        <section className="grid gap-6 py-16 md:grid-cols-2 xl:grid-cols-4">
          {benefits.map((card) => (
            <article key={card.title} className="card-hover panel-surface rounded-[1.75rem] p-6">
              <h3 className="font-mono text-2xl font-semibold uppercase text-white">{card.title}</h3>
              <p className="mt-4 text-sm leading-7 text-slate-300">{card.description}</p>
            </article>
          ))}
        </section>

        <section id="faq" className="mx-auto max-w-4xl py-12">
          <div className="text-center">
            <p className={`text-[11px] font-semibold uppercase tracking-[0.3em] ${accentText}`}>FAQ do servico</p>
            <h2 className="mt-5 font-mono text-3xl font-semibold uppercase text-white sm:text-5xl">AS PRINCIPAIS DUVIDAS DO PEDIDO JA FICAM RESPONDIDAS AQUI.</h2>
          </div>
          <div className="mt-12 space-y-4">
            {faqs.map((item, index) => {
              const isOpen = openFaq === index;
              return (
                <article key={item.question} className="panel-surface overflow-hidden rounded-[1.75rem]">
                  <button type="button" onClick={() => setOpenFaq((current) => (current === index ? -1 : index))} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left sm:px-8">
                    <span className="font-mono text-xl font-semibold uppercase text-white">{item.question}</span>
                    <span className={`text-2xl ${accentText}`}>{isOpen ? "-" : "+"}</span>
                  </button>
                  {isOpen ? <div className="border-t border-white/5 px-6 pb-6 pt-5 text-sm leading-7 text-slate-300 sm:px-8">{item.answer}</div> : null}
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
