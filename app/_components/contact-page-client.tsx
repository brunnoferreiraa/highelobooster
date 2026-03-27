"use client";

import { useState } from "react";
import Link from "next/link";
import SiteFooter from "./site-footer";
import SiteHeader from "./site-header";

const metrics = [
  ["24/7", "atendimento online"],
  ["15 min", "primeira resposta media"],
  ["100%", "orcamento direcionado"],
] as const;

const channels = [
  {
    title: "WhatsApp prioritario",
    copy: "Canal ideal para receber seu orcamento, negociar prazo e iniciar o atendimento com mais rapidez.",
    href: "https://wa.me/5500000000000",
    label: "Abrir WhatsApp",
  },
  {
    title: "E-mail de suporte",
    copy: "Perfeito para pagamento, comprovantes, suporte pos-pedido e centralizacao das conversas com a equipe.",
    href: "mailto:contato@highelo.local",
    label: "Enviar e-mail",
  },
  {
    title: "Area do cliente",
    copy: "Se voce ja tem cadastro, entre para acompanhar pedidos, cupons, historico e atualizacoes do atendimento.",
    href: "/login",
    label: "Entrar na conta",
  },
] as const;

type ContactFormState = {
  name: string;
  whatsapp: string;
  game: string;
  service: string;
  message: string;
};

const initialFormState: ContactFormState = {
  name: "",
  whatsapp: "",
  game: "League of Legends",
  service: "Elojob",
  message: "",
};

export default function ContactPageClient() {
  const [form, setForm] = useState<ContactFormState>(initialFormState);
  const [status, setStatus] = useState<{ type: "idle" | "success" | "error"; message: string }>({
    type: "idle",
    message: "Envie os dados do pedido para salvar o lead diretamente no backend.",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = <K extends keyof ContactFormState>(key: K, value: ContactFormState[K]) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus({
      type: "idle",
      message: "Enviando sua solicitacao para o backend...",
    });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const payload = (await response.json()) as {
        ok: boolean;
        error?: string;
        message?: string;
      };

      if (!response.ok || !payload.ok) {
        throw new Error(payload.error ?? "Nao foi possivel enviar sua solicitacao.");
      }

      setForm(initialFormState);
      setStatus({
        type: "success",
        message: payload.message ?? "Solicitacao enviada com sucesso.",
      });
    } catch (error) {
      setStatus({
        type: "error",
        message: error instanceof Error ? error.message : "Nao foi possivel enviar sua solicitacao.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-backdrop relative min-h-screen overflow-x-clip pb-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-20 h-[34rem] bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.16),_transparent_28%),radial-gradient(circle_at_82%_20%,_rgba(34,197,94,0.12),_transparent_18%),linear-gradient(180deg,_rgba(2,6,23,1),_rgba(2,6,23,1))]" />
      <SiteHeader />

      <main className="page-shell px-4 pb-24 pt-6 sm:px-6 lg:px-8">
        <section className="grid items-start gap-10 py-10 xl:grid-cols-[0.9fr_1.1fr] xl:gap-12">
          <div className="max-w-2xl">
            <p className="eyebrow text-sky-300">Contato e atendimento</p>
            <h1 className="headline-display mt-5 text-4xl font-semibold sm:text-6xl">
              FALE COM NOSSA EQUIPE E RECEBA SEU ORCAMENTO COM MAIS RAPIDEZ.
            </h1>
            <p className="copy-muted mt-6 text-base sm:text-lg">
              Tire duvidas, envie seu elo atual e receba orientacao para Elojob, Duojob e demais servicos.
              A pagina foi pensada para transformar interesse em atendimento sem friccao.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 text-sm text-slate-200">
              <span className="helper-chip">Orcamento rapido</span>
              <span className="helper-chip">WhatsApp e suporte</span>
              <span className="helper-chip">Atendimento comercial</span>
            </div>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {metrics.map(([value, label]) => (
                <article key={label} className="metric-tile">
                  <p className="eyebrow text-slate-400">{label}</p>
                  <p className="metric-value mt-3">{value}</p>
                </article>
              ))}
            </div>
            <div className="surface-soft mt-8 rounded-[1.75rem] p-5 text-sm leading-7 text-slate-300">
              Formulario conectado ao backend em Next.js com PostgreSQL, pronto para armazenar leads com mais consistencia e evoluir para WhatsApp, e-mail ou CRM.
            </div>
          </div>

          <section className="panel-surface rounded-[2rem] p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="field-shell">
                  <label className="field-label" htmlFor="nome">Nome</label>
                  <input id="nome" value={form.name} onChange={(event) => updateField("name", event.target.value)} className="field-control" placeholder="Seu nome" />
                </div>
                <div className="field-shell">
                  <label className="field-label" htmlFor="whatsapp">WhatsApp</label>
                  <input id="whatsapp" value={form.whatsapp} onChange={(event) => updateField("whatsapp", event.target.value)} className="field-control" placeholder="(11) 90000-0000" />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="field-shell">
                  <label className="field-label" htmlFor="jogo">Jogo</label>
                  <select id="jogo" value={form.game} onChange={(event) => updateField("game", event.target.value)} className="field-control">
                    <option>League of Legends</option>
                    <option>Valorant</option>
                    <option>Wild Rift</option>
                  </select>
                </div>
                <div className="field-shell">
                  <label className="field-label" htmlFor="servico">Servico</label>
                  <select id="servico" value={form.service} onChange={(event) => updateField("service", event.target.value)} className="field-control">
                    <option>Elojob</option>
                    <option>Duojob</option>
                    <option>Suporte</option>
                    <option>Conta</option>
                  </select>
                </div>
              </div>

              <div className="field-shell">
                <label className="field-label" htmlFor="mensagem">Mensagem</label>
                <textarea
                  id="mensagem"
                  value={form.message}
                  onChange={(event) => updateField("message", event.target.value)}
                  className="field-control min-h-36 resize-none"
                  placeholder="Descreva o elo atual, meta desejada, horario e qualquer detalhe importante."
                />
              </div>

              <div className={status.type === "error" ? "status-note text-sm leading-7" : "surface-soft rounded-[1.75rem] p-5 text-sm leading-7 text-slate-300"}>
                {status.message}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button type="submit" disabled={isSubmitting} className="action-primary text-slate-950 disabled:opacity-60">
                  {isSubmitting ? "Enviando..." : "Quero ser atendido"}
                </button>
                <Link href="/login" className="action-secondary">
                  Acessar minha conta
                </Link>
              </div>
            </form>
          </section>
        </section>

        <section className="grid gap-6 py-6 md:grid-cols-2 xl:grid-cols-3">
          {channels.map((channel) => (
            <article key={channel.title} className="card-hover panel-surface rounded-[1.75rem] p-6">
              <h2 className="font-mono text-2xl font-semibold uppercase text-white">{channel.title}</h2>
              <p className="mt-4 text-sm leading-7 text-slate-300">{channel.copy}</p>
              <a href={channel.href} className="action-secondary mt-6">
                {channel.label}
              </a>
            </article>
          ))}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
