"use client";

import { useState } from "react";
import Link from "next/link";
import SiteFooter from "./site-footer";
import SiteHeader from "./site-header";
import {
  ADMIN_CONTACT_STATUS_OPTIONS,
  ADMIN_GAME_OPTIONS,
  ADMIN_ORDER_STATUS_OPTIONS,
  ADMIN_PAYMENT_STATUS_OPTIONS,
  ADMIN_SERVICE_OPTIONS,
  type AdminDashboardData,
  type AdminDashboardFilters,
} from "@/lib/admin/types";

type AdminDashboardClientProps = {
  initialData: AdminDashboardData;
};

const money = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const initialMessage = "Use os filtros para navegar entre leads, orcamentos, pedidos e pagamentos.";

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
}) {
  return (
    <div className="field-shell">
      <label className="field-label">{label}</label>
      <select value={value} onChange={(event) => onChange(event.target.value)} className="field-control">
        <option value="">Todos</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function AdminDashboardClient({ initialData }: AdminDashboardClientProps) {
  const [data, setData] = useState(initialData);
  const [filters, setFilters] = useState<AdminDashboardFilters>(initialData.filters);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(initialMessage);
  const [busyKey, setBusyKey] = useState("");

  const loadData = async (nextFilters: AdminDashboardFilters) => {
    setLoading(true);
    setMessage("Atualizando painel...");

    try {
      const params = new URLSearchParams();

      Object.entries(nextFilters).forEach(([key, value]) => {
        if (value) {
          params.set(key, value);
        }
      });

      const response = await fetch(`/api/admin/dashboard?${params.toString()}`, {
        cache: "no-store",
      });

      const payload = (await response.json()) as {
        ok: boolean;
        error?: string;
        data?: AdminDashboardData;
      };

      if (!response.ok || !payload.ok || !payload.data) {
        throw new Error(payload.error ?? "Nao foi possivel atualizar o painel.");
      }

      setData(payload.data);
      setFilters(payload.data.filters);
      setMessage("Painel atualizado.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Nao foi possivel atualizar o painel.");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await loadData(filters);
  };

  const handleClear = async () => {
    const reset: AdminDashboardFilters = {
      search: "",
      game: "",
      contactStatus: "",
      service: "",
      orderStatus: "",
      paymentStatus: "",
    };

    setFilters(reset);
    await loadData(reset);
  };

  const mutateRecord = async (
    resource: "contacts" | "quotes" | "orders" | "payments",
    id: string,
    method: "PATCH" | "DELETE",
    status?: string,
  ) => {
    const isAdmin = localStorage.getItem('admin') === 'true';
    if (!isAdmin) {
      setMessage('Acesso negado: apenas administradores podem modificar registros. ')
      return;
    }

    setBusyKey(`${resource}:${id}:${method}`);
    setMessage(method === "DELETE" ? "Removendo registro..." : "Atualizando status...");

    try {
      const response = await fetch(`/api/admin/records/${resource}/${id}`, {
        method,
        headers: method === "PATCH" ? { "Content-Type": "application/json" } : undefined,
        body: method === "PATCH" ? JSON.stringify({ status }) : undefined,
      });

      const payload = (await response.json()) as {
        ok: boolean;
        error?: string;
        message?: string;
      };

      if (!response.ok || !payload.ok) {
        throw new Error(payload.error ?? "Nao foi possivel concluir a operacao.");
      }

      setMessage(payload.message ?? "Operacao concluida.");
      await loadData(filters);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Nao foi possivel concluir a operacao.");
    } finally {
      setBusyKey("");
    }
  };

  const syncWebhook = async () => {
    setBusyKey("sync-webhook");
    setMessage("Sincronizando webhook do Asaas...");

    try {
      const response = await fetch("/api/admin/payments/asaas/webhook-sync", {
        method: "POST",
      });

      const payload = (await response.json()) as {
        ok: boolean;
        error?: string;
        message?: string;
      };

      if (!response.ok || !payload.ok) {
        throw new Error(payload.error ?? "Nao foi possivel sincronizar o webhook.");
      }

      setMessage(payload.message ?? "Webhook sincronizado.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Nao foi possivel sincronizar o webhook.");
    } finally {
      setBusyKey("");
    }
  };

  return (
    <div className="page-backdrop relative min-h-screen overflow-x-clip pb-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-20 h-[34rem] bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.16),_transparent_28%),radial-gradient(circle_at_82%_20%,_rgba(244,63,94,0.12),_transparent_18%),linear-gradient(180deg,_rgba(2,6,23,1),_rgba(2,6,23,1))]" />
      <SiteHeader />

      <main className="page-shell px-4 pb-24 pt-6 sm:px-6 lg:px-8">
        <section className="py-10">
          <p className="eyebrow text-sky-300">Painel admin</p>
          <h1 className="headline-display mt-5 text-4xl font-semibold sm:text-6xl">
            VISUALIZE O FLUXO COMERCIAL E OPERACIONAL EM UM SO LUGAR.
          </h1>
          <p className="copy-muted mt-6 max-w-3xl text-base sm:text-lg">
            Filtre registros, ajuste status, remova itens e sincronize o webhook do Asaas sem sair do sistema.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <article className="metric-tile"><p className="eyebrow text-slate-400">Leads</p><p className="metric-value mt-3">{data.stats.contacts}</p></article>
            <article className="metric-tile"><p className="eyebrow text-slate-400">Orcamentos</p><p className="metric-value mt-3">{data.stats.quotes}</p></article>
            <article className="metric-tile"><p className="eyebrow text-slate-400">Pedidos</p><p className="metric-value mt-3">{data.stats.orders}</p></article>
            <article className="metric-tile"><p className="eyebrow text-slate-400">Pagamentos</p><p className="metric-value mt-3">{data.stats.payments}</p></article>
          </div>
        </section>

        <section className="panel-surface rounded-[2rem] p-6 sm:p-8">
          <form onSubmit={handleFilterSubmit} className="grid gap-4 lg:grid-cols-3 xl:grid-cols-6">
            <div className="field-shell xl:col-span-2">
              <label className="field-label">Busca</label>
              <input
                value={filters.search}
                onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))}
                className="field-control"
                placeholder="Nome, e-mail, pedido ou pagamento"
              />
            </div>
            <FilterSelect label="Jogo" value={filters.game} onChange={(value) => setFilters((current) => ({ ...current, game: value }))} options={ADMIN_GAME_OPTIONS} />
            <FilterSelect label="Lead" value={filters.contactStatus} onChange={(value) => setFilters((current) => ({ ...current, contactStatus: value }))} options={ADMIN_CONTACT_STATUS_OPTIONS} />
            <FilterSelect label="Servico" value={filters.service} onChange={(value) => setFilters((current) => ({ ...current, service: value }))} options={ADMIN_SERVICE_OPTIONS} />
            <FilterSelect label="Pedido" value={filters.orderStatus} onChange={(value) => setFilters((current) => ({ ...current, orderStatus: value }))} options={ADMIN_ORDER_STATUS_OPTIONS} />
            <FilterSelect label="Pagamento" value={filters.paymentStatus} onChange={(value) => setFilters((current) => ({ ...current, paymentStatus: value }))} options={ADMIN_PAYMENT_STATUS_OPTIONS} />
            <div className="flex flex-wrap gap-3 xl:col-span-6">
              <button type="submit" disabled={loading} className="action-primary text-slate-950 disabled:opacity-60">
                {loading ? "Filtrando..." : "Aplicar filtros"}
              </button>
              <button type="button" onClick={handleClear} className="action-secondary">
                Limpar filtros
              </button>
              <button type="button" onClick={syncWebhook} disabled={busyKey === "sync-webhook"} className="action-secondary disabled:opacity-60">
                {busyKey === "sync-webhook" ? "Sincronizando webhook..." : "Sincronizar webhook Asaas"}
              </button>
              <span className="surface-soft rounded-full px-4 py-3 text-sm text-slate-300">{message}</span>
            </div>
          </form>
        </section>

        <section className="mt-8 grid gap-6 xl:grid-cols-2">
          <article className="panel-surface rounded-[1.75rem] p-6">
            <h2 className="font-mono text-2xl font-semibold uppercase text-white">Leads</h2>
            <div className="mt-6 grid gap-3">
              {data.contacts.map((contact) => (
                <div key={contact.id} className="surface-soft rounded-[1.5rem] p-4 text-sm leading-7 text-slate-300">
                  <div className="flex items-center justify-between gap-4">
                    <p className="font-semibold text-white">{contact.name}</p>
                    <span className="helper-chip">{contact.status}</span>
                  </div>
                  <p>{contact.game} / {contact.service}</p>
                  <p>{contact.whatsapp}</p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    {ADMIN_CONTACT_STATUS_OPTIONS.map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => mutateRecord("contacts", contact.id, "PATCH", status)}
                        disabled={busyKey === `contacts:${contact.id}:PATCH`}
                        className="action-ghost text-xs"
                      >
                        {status}
                      </button>
                    ))}
                    <button type="button" onClick={() => mutateRecord("contacts", contact.id, "DELETE")} disabled={busyKey === `contacts:${contact.id}:DELETE`} className="action-secondary text-xs">
                      Excluir
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="panel-surface rounded-[1.75rem] p-6">
            <h2 className="font-mono text-2xl font-semibold uppercase text-white">Orcamentos</h2>
            <div className="mt-6 grid gap-3">
              {data.quotes.map((quote) => (
                <div key={quote.id} className="surface-soft rounded-[1.5rem] p-4 text-sm leading-7 text-slate-300">
                  <p className="font-semibold text-white">{quote.game}</p>
                  <p>{quote.quote.currentLabel} para {quote.quote.targetLabel}</p>
                  <p>Total: {money.format(quote.quote.total)}</p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button type="button" onClick={() => mutateRecord("quotes", quote.id, "DELETE")} disabled={busyKey === `quotes:${quote.id}:DELETE`} className="action-secondary text-xs">
                      Excluir orcamento
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="panel-surface rounded-[1.75rem] p-6">
            <h2 className="font-mono text-2xl font-semibold uppercase text-white">Pedidos</h2>
            <div className="mt-6 grid gap-3">
              {data.orders.map((order) => (
                <div key={order.id} className="surface-soft rounded-[1.5rem] p-4 text-sm leading-7 text-slate-300">
                  <div className="flex items-center justify-between gap-4">
                    <p className="font-semibold text-white">{order.game}</p>
                    <span className="helper-chip">{order.status}</span>
                  </div>
                  <p>{order.currentLabel} para {order.targetLabel}</p>
                  <p>{order.customerName || order.userName || "Sem nome"} / {order.customerEmail || order.userEmail || "Sem e-mail"}</p>
                  <p>Pagamento: {order.paymentStatus || "sem cobranca"}</p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Link href={`/checkout/${order.id}`} className="action-secondary text-xs">
                      Abrir checkout
                    </Link>
                    {ADMIN_ORDER_STATUS_OPTIONS.map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => mutateRecord("orders", order.id, "PATCH", status)}
                        disabled={busyKey === `orders:${order.id}:PATCH`}
                        className="action-ghost text-xs"
                      >
                        {status}
                      </button>
                    ))}
                    <button type="button" onClick={() => mutateRecord("orders", order.id, "DELETE")} disabled={busyKey === `orders:${order.id}:DELETE`} className="action-secondary text-xs">
                      Excluir
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="panel-surface rounded-[1.75rem] p-6">
            <h2 className="font-mono text-2xl font-semibold uppercase text-white">Pagamentos</h2>
            <div className="mt-6 grid gap-3">
              {data.payments.map((payment) => (
                <div key={payment.id} className="surface-soft rounded-[1.5rem] p-4 text-sm leading-7 text-slate-300">
                  <div className="flex items-center justify-between gap-4">
                    <p className="font-semibold text-white">{payment.game}</p>
                    <span className="helper-chip">{payment.status}</span>
                  </div>
                  <p>{payment.payerName}</p>
                  <p>{payment.payerEmail}</p>
                  <p>{money.format(payment.amount)}</p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Link href={`/checkout/${payment.orderId}`} className="action-secondary text-xs">
                      Ver checkout
                    </Link>
                    {ADMIN_PAYMENT_STATUS_OPTIONS.map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => mutateRecord("payments", payment.id, "PATCH", status)}
                        disabled={busyKey === `payments:${payment.id}:PATCH`}
                        className="action-ghost text-xs"
                      >
                        {status}
                      </button>
                    ))}
                    <button type="button" onClick={() => mutateRecord("payments", payment.id, "DELETE")} disabled={busyKey === `payments:${payment.id}:DELETE`} className="action-secondary text-xs">
                      Excluir
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </article>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
