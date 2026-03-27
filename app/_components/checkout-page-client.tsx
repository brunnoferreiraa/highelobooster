"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import SiteFooter from "./site-footer";
import SiteHeader from "./site-header";

type PaymentSnapshot = {
  id: string;
  provider: string;
  status: string;
  amount: number;
  pixCode: string | null;
  pixQrCodeBase64: string | null;
  pixExpiresAt: string | null;
  paidAt: string | null;
  providerPaymentId?: string | null;
  payerName?: string;
  payerEmail?: string;
  payerPhone?: string | null;
  payerCpfCnpj?: string;
};

type CheckoutOrder = {
  id: string;
  game: string;
  status: string;
  total: number;
  currentLabel: string;
  targetLabel: string;
  customerName?: string | null;
  customerEmail?: string | null;
  customerPhone?: string | null;
  userName?: string | null;
  userEmail?: string | null;
  payments: PaymentSnapshot[];
};

type CheckoutPageClientProps = {
  orderId: string;
};

type PixForm = {
  payerName: string;
  payerEmail: string;
  payerCpfCnpj: string;
  payerPhone: string;
};

const money = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export default function CheckoutPageClient({ orderId }: CheckoutPageClientProps) {
  const [order, setOrder] = useState<CheckoutOrder | null>(null);
  const [status, setStatus] = useState("Carregando seu checkout...");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState<PixForm>({
    payerName: "",
    payerEmail: "",
    payerCpfCnpj: "",
    payerPhone: "",
  });

  useEffect(() => {
    let active = true;

    const loadOrder = async () => {
      try {
        const response = await fetch(`/api/orders/${orderId}`, { cache: "no-store" });
        const payload = (await response.json()) as {
          ok: boolean;
          error?: string;
          order?: CheckoutOrder;
        };

        if (!response.ok || !payload.ok || !payload.order) {
          throw new Error(payload.error ?? "Nao foi possivel carregar o checkout.");
        }

        if (!active) {
          return;
        }

        const nextOrder = payload.order;

        setOrder(nextOrder);
        setForm((current) => ({
          payerName: current.payerName || nextOrder.customerName || nextOrder.userName || "",
          payerEmail: current.payerEmail || nextOrder.customerEmail || nextOrder.userEmail || "",
          payerCpfCnpj: current.payerCpfCnpj,
          payerPhone: current.payerPhone || nextOrder.customerPhone || "",
        }));
        setStatus("Preencha os dados para gerar o PIX.");
      } catch (error) {
        if (!active) {
          return;
        }

        setStatus(error instanceof Error ? error.message : "Nao foi possivel carregar o checkout.");
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    loadOrder();

    return () => {
      active = false;
    };
  }, [orderId]);

  useEffect(() => {
    const payment = order?.payments[0];

    if (!payment || payment.status === "paid") {
      return;
    }

    const timer = window.setInterval(async () => {
      const response = await fetch(`/api/orders/${orderId}`, { cache: "no-store" });
      const payload = (await response.json()) as {
        ok: boolean;
        order?: CheckoutOrder;
      };

      if (response.ok && payload.ok && payload.order) {
        setOrder(payload.order);
      }
    }, 15000);

    return () => window.clearInterval(timer);
  }, [order, orderId]);

  const payment = order?.payments[0] ?? null;
  const paymentPaid = payment?.status === "paid";

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || paymentPaid) return;
    setIsSubmitting(true);
    setStatus("Gerando sua cobranca PIX...");

    try {
      const response = await fetch(`/api/orders/${orderId}/pix`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const payload = (await response.json()) as {
        ok: boolean;
        error?: string;
        order?: CheckoutOrder;
      };

      if (!response.ok || !payload.ok || !payload.order) {
        throw new Error(payload.error ?? "Nao foi possivel gerar o PIX.");
      }

      setOrder(payload.order);
      setStatus("PIX gerado com sucesso. Copie o codigo ou escaneie o QR Code.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Nao foi possivel gerar o PIX.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-backdrop relative min-h-screen overflow-x-clip pb-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-20 h-[34rem] bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.16),_transparent_28%),radial-gradient(circle_at_82%_20%,_rgba(34,197,94,0.12),_transparent_18%),linear-gradient(180deg,_rgba(2,6,23,1),_rgba(2,6,23,1))]" />
      <SiteHeader />

      <main className="page-shell px-4 pb-24 pt-6 sm:px-6 lg:px-8">
        <section className="grid items-start gap-10 py-10 xl:grid-cols-[0.92fr_1.08fr] xl:gap-12">
          <div className="max-w-2xl">
            <p className="eyebrow text-sky-300">Checkout PIX</p>
            <h1 className="headline-display mt-5 text-4xl font-semibold sm:text-6xl">
              FINALIZE SEU PEDIDO COM PIX E ACOMPANHE O STATUS EM TEMPO REAL.
            </h1>
            <p className="copy-muted mt-6 text-base sm:text-lg">
              Gere a cobranca PIX do seu pedido, copie o codigo ou escaneie o QR Code e acompanhe a confirmacao do pagamento sem sair do sistema.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 text-sm text-slate-200">
              <span className="helper-chip">Checkout dedicado</span>
              <span className="helper-chip">PIX com QR Code</span>
              <span className="helper-chip">Status atualizado</span>
            </div>
            <div className="surface-soft mt-8 rounded-[1.75rem] p-5 text-sm leading-7 text-slate-300">
              {status}
            </div>
          </div>

          <section className="panel-surface rounded-[2rem] p-6 sm:p-8">
            {isLoading || !order ? (
              <div className="surface-soft rounded-[1.75rem] p-6 text-sm leading-7 text-slate-300">
                Carregando dados do pedido...
              </div>
            ) : (
              <div className="grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                <article className="surface-soft rounded-[1.75rem] p-6">
                  <p className="eyebrow text-slate-400">Resumo do pedido</p>
                  <h2 className="mt-3 font-mono text-2xl font-semibold uppercase text-white">{order.game}</h2>
                  <p className="mt-3 text-sm leading-7 text-slate-300">
                    {order.currentLabel} para {order.targetLabel}
                  </p>
                  <div className="mt-4 flex items-center justify-between text-sm text-slate-300">
                    <span>Status do pedido</span>
                    <span>{order.status}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-sm text-slate-300">
                    <span>Valor total</span>
                    <span>{money.format(order.total)}</span>
                  </div>
                  <div className="mt-6 flex flex-col gap-3">
                    <Link href="/contato" className="action-secondary">
                      Falar com a equipe
                    </Link>
                    <Link href="/login" className="action-ghost">
                      Ver meus pedidos
                    </Link>
                  </div>
                </article>

                <div className="space-y-6">
                  <form onSubmit={handleSubmit} className="surface-soft rounded-[1.75rem] p-6">
                    <p className="eyebrow text-slate-400">Dados do pagador</p>
                    <div className="mt-5 grid gap-4">
                      <div className="field-shell">
                        <label className="field-label" htmlFor="payer-name">Nome completo</label>
                        <input id="payer-name" value={form.payerName} onChange={(event) => setForm((current) => ({ ...current, payerName: event.target.value }))} className="field-control" />
                      </div>
                      <div className="field-shell">
                        <label className="field-label" htmlFor="payer-email">E-mail</label>
                        <input id="payer-email" value={form.payerEmail} onChange={(event) => setForm((current) => ({ ...current, payerEmail: event.target.value }))} className="field-control" />
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="field-shell">
                          <label className="field-label" htmlFor="payer-cpf">CPF / CNPJ</label>
                          <input id="payer-cpf" value={form.payerCpfCnpj} onChange={(event) => setForm((current) => ({ ...current, payerCpfCnpj: event.target.value }))} className="field-control" />
                        </div>
                        <div className="field-shell">
                          <label className="field-label" htmlFor="payer-phone">Telefone</label>
                          <input id="payer-phone" value={form.payerPhone} onChange={(event) => setForm((current) => ({ ...current, payerPhone: event.target.value }))} className="field-control" />
                        </div>
                      </div>
                    </div>
                    <button type="submit" disabled={isSubmitting || paymentPaid} className="action-primary mt-6 text-slate-950 disabled:opacity-60">
                      {paymentPaid ? "Pagamento confirmado" : isSubmitting ? "Gerando PIX..." : "Gerar PIX"}
                    </button>
                  </form>

                  <article className="surface-soft rounded-[1.75rem] p-6">
                    <p className="eyebrow text-slate-400">Pagamento</p>
                    {payment ? (
                      <>
                        <div className="mt-4 flex items-center justify-between text-sm text-slate-300">
                          <span>Status</span>
                          <span>{payment.status}</span>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-sm text-slate-300">
                          <span>Valor</span>
                          <span>{money.format(payment.amount)}</span>
                        </div>
                        {payment.pixExpiresAt ? (
                          <div className="mt-3 flex items-center justify-between text-sm text-slate-300">
                            <span>Expira em</span>
                            <span>{new Date(payment.pixExpiresAt).toLocaleString("pt-BR")}</span>
                          </div>
                        ) : null}
                        {payment.pixQrCodeBase64 ? (
                          <div className="mt-6 rounded-[1.5rem] border border-white/10 bg-white p-4">
                            <Image
                              src={`data:image/png;base64,${payment.pixQrCodeBase64}`}
                              alt="QR Code PIX"
                              width={224}
                              height={224}
                              unoptimized
                              className="mx-auto h-56 w-56 rounded-2xl object-contain"
                            />
                          </div>
                        ) : null}
                        {payment.pixCode ? (
                          <div className="mt-6">
                            <label className="field-label" htmlFor="pix-code">Codigo PIX copia e cola</label>
                            <textarea id="pix-code" readOnly value={payment.pixCode} className="field-control mt-2 min-h-32 resize-none" />
                          </div>
                        ) : (
                          <p className="mt-4 text-sm leading-7 text-slate-300">Gere a cobranca para visualizar o QR Code e o codigo PIX.</p>
                        )}
                        {paymentPaid ? (
                          <div className="surface-soft mt-6 rounded-[1.5rem] p-4 text-sm leading-7 text-slate-300">
                            Pagamento confirmado. Nossa equipe ja pode seguir com o pedido.
                          </div>
                        ) : null}
                      </>
                    ) : (
                      <p className="mt-4 text-sm leading-7 text-slate-300">Nenhuma cobranca PIX gerada ainda para este pedido.</p>
                    )}
                  </article>
                </div>
              </div>
            )}
          </section>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
