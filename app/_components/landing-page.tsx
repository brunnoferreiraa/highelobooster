"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import SiteFooter from "./site-footer";
import SiteHeader from "./site-header";

const stats = [
  ["+3.200", "pedidos finalizados"],
  ["92%", "taxa media de vitorias"],
  ["24/7", "atendimento especializado"],
  ["15 min", "tempo medio de retorno"],
] as const;

const services = [
  {
    name: "League of Legends",
    badge: "Mais pedido",
    tone: "text-sky-300",
    glow: "from-sky-400/20 to-indigo-500/20",
    href: "/elojob-lol",
    secondaryHref: "/duojob-lol",
    primaryLabel: "Ver Elojob",
    secondaryLabel: "Ver Duojob",
    copy: "Suba de divisao com uma pagina feita para vender mais: Elojob, Duojob, simulacao rapida e atendimento direto para fechar o pedido.",
    bullets: ["Preco por divisao", "Simulacao imediata", "Atendimento especializado"],
  },
  {
    name: "Valorant",
    badge: "Destaque tatico",
    tone: "text-rose-300",
    glow: "from-rose-500/20 to-orange-400/20",
    href: "/elojob-valorant",
    secondaryHref: "/duojob-valorant",
    primaryLabel: "Ver Elojob",
    secondaryLabel: "Ver Duojob",
    copy: "Rank up com mais clareza e seguranca em uma estrutura pensada para converter: Elojob, Duojob e suporte rapido em um unico fluxo.",
    bullets: ["Fila competitiva", "Resumo de pedido", "Contato rapido"],
  },
  {
    name: "Wild Rift",
    badge: "Expansao pronta",
    tone: "text-emerald-300",
    glow: "from-emerald-400/20 to-cyan-400/20",
    href: "/contato",
    secondaryHref: "/login",
    primaryLabel: "Abrir contato",
    secondaryLabel: "Criar conta",
    copy: "Base preparada para abrir uma nova frente mobile com a mesma proposta comercial, visual premium e navegacao pronta para vender.",
    bullets: ["Base mobile first", "Entrada comercial pronta", "Expansao sem retrabalho"],
  },
] as const;

const benefits = [
  ["Conversao mais direta", "O visitante encontra jogo, servico, simulacao e contato sem perder tempo procurando informacoes."],
  ["Mais confianca", "Paginas dedicadas, resumo comercial e suporte visivel ajudam a reduzir objecoes antes do atendimento."],
  ["Base pronta para escalar", "Checkout, formulario real, painel do cliente e novas ofertas podem ser conectados sem refazer a estrutura."],
  ["Melhor no mobile", "A jornada continua clara no celular, com leitura forte, CTA visivel e navegacao simples."],
] as const;

const testimonials = [
  ["Cliente Diamante", "A jornada ficou muito mais objetiva. Entrei na pagina, simulei o pedido e ja sabia exatamente como seguir."],
  ["Cliente Imortal", "Separar os servicos por jogo passa muito mais confianca e deixa a oferta mais profissional."],
  ["Cliente Mestre", "Contato e acesso no mesmo ecossistema deixam o processo mais premium do primeiro clique ao suporte."],
] as const;

const faqs = [
  [
    "Como funciona o atendimento pelo site?",
    "O cliente escolhe o jogo, entra na pagina do servico, simula o pedido e segue para o canal de atendimento com muito mais clareza sobre valor, prazo e modalidade.",
  ],
  [
    "Posso contratar Elojob e Duojob no mesmo sistema?",
    "Sim. A estrutura foi organizada para apresentar cada oferta em sua rota correta, facilitando a venda de diferentes servicos sem confundir o visitante.",
  ],
  [
    "Essa estrutura permite crescer depois?",
    "Sim. O sistema ja esta preparado para receber checkout, automacoes, painel do cliente, cupons reais e novas paginas sem perder consistencia.",
  ],
] as const;

const journey = [
  ["01", "Escolha o jogo", "A home direciona o visitante para a oferta certa de forma rapida e sem friccao."],
  ["02", "Simule o pedido", "Cada pagina apresenta modalidade, valor estimado, prazo e pontos de confianca antes do contato."],
  ["03", "Fale com a equipe", "O atendimento aparece no momento certo para transformar interesse em pedido com mais rapidez."],
] as const;

function ArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-5-5 5 5-5 5" />
    </svg>
  );
}

export default function LandingPage() {
  const [promoDismissed, setPromoDismissed] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const storedPromoDismissed = useSyncExternalStore(
    () => () => {},
    () => window.localStorage.getItem("highelo-promo-dismissed") === "true",
    () => false,
  );
  const promoVisible = !promoDismissed && !storedPromoDismissed;

  const closePromo = () => {
    setPromoDismissed(true);
    window.localStorage.setItem("highelo-promo-dismissed", "true");
  };

  return (
    <div className="page-backdrop relative min-h-screen overflow-x-clip pb-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-20 h-[40rem] bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),_transparent_30%),radial-gradient(circle_at_85%_18%,_rgba(244,63,94,0.12),_transparent_20%),linear-gradient(180deg,_rgba(2,6,23,1),_rgba(2,6,23,1))]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:96px_96px] opacity-20 [mask-image:linear-gradient(180deg,black,transparent_85%)]" />

      {promoVisible ? (
        <div className="border-b border-sky-400/20 bg-sky-500/10 backdrop-blur-xl">
          <div className="page-shell flex flex-col gap-3 px-4 py-3 text-sm text-slate-100 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <div>
              <p className="eyebrow text-sky-300">Atendimento premium</p>
              <p>Escolha seu jogo, simule o pedido e fale com a equipe para iniciar seu servico com mais rapidez e clareza.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a href="#servicos" className="action-primary px-4 py-2 text-[11px] text-slate-950">
                Simular agora
              </a>
              <button type="button" onClick={closePromo} className="action-secondary px-4 py-2 text-[11px]">
                Fechar
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <SiteHeader />

      <main>
        <section id="inicio" className="section-shell page-shell px-4 pb-24 pt-8 sm:px-6 lg:px-8 lg:pb-28 lg:pt-12">
          <div className="grid items-center gap-10 xl:grid-cols-[1.02fr_0.98fr] xl:gap-12">
            <div className="max-w-3xl">
              <div className="hero-badge">
                Elojob e Duojob com atendimento profissional
              </div>
              <h1 className="headline-display mt-7 text-4xl font-semibold sm:text-6xl lg:text-7xl">
                SUBA DE ELO COM MAIS RAPIDEZ, SEGURANCA E ATENDIMENTO PREMIUM.
              </h1>
              <p className="copy-muted mt-6 max-w-2xl text-base sm:text-lg">
                Escolha o servico ideal para o seu jogo, simule o pedido em poucos passos e
                fale com nossa equipe para iniciar um atendimento rapido, discreto e orientado
                a resultado do primeiro contato ate a conclusao do servico.
              </p>
              <div className="mt-8 flex flex-wrap gap-3 text-sm text-slate-200">
                <span className="helper-chip">Pedido em poucos passos</span>
                <span className="helper-chip">Paginas dedicadas por jogo</span>
                <span className="helper-chip">Suporte especializado</span>
              </div>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Link href="/elojob-lol" className="action-primary text-slate-950">
                  Simular pedido LoL
                  <ArrowIcon />
                </Link>
                <Link href="/contato" className="action-secondary">
                  Falar com suporte
                </Link>
              </div>
              <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map(([value, label]) => (
                  <article key={label} className="metric-tile">
                    <p className="eyebrow text-slate-400">{label}</p>
                    <p className="metric-value mt-3">{value}</p>
                  </article>
                ))}
              </div>
            </div>

            <div className="panel-surface floating-orb relative overflow-hidden rounded-[2rem] p-6 sm:p-8">
              <div aria-hidden="true" className="absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/60 to-transparent" />
              <p className="eyebrow text-sky-300">Jornada de compra</p>
              <h2 className="headline-display mt-4 text-3xl font-semibold sm:text-5xl">
                DO PRIMEIRO CLIQUE AO PEDIDO, CADA ETAPA FOI PENSADA PARA CONVERTER.
              </h2>
              <p className="copy-muted mt-5 text-sm sm:text-base">
                Em vez de paginas soltas, o visitante encontra um caminho objetivo:
                escolhe o jogo, compara a oferta, visualiza o valor estimado e segue para o
                atendimento com muito mais confianca para fechar.
              </p>
              <div className="mt-8 space-y-4">
                {journey.map(([step, title, description]) => (
                  <div key={step} className="surface-soft rounded-[1.5rem] p-5">
                    <div className="flex items-start gap-4">
                      <span className="brand-gradient font-mono text-2xl font-semibold">{step}</span>
                      <div>
                        <p className="font-mono text-lg font-semibold uppercase text-white">{title}</p>
                        <p className="mt-2 text-sm leading-7 text-slate-300">{description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="servicos" className="page-shell px-4 py-24 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="eyebrow text-sky-300">Servicos em destaque</p>
            <h2 className="headline-display mt-5 text-3xl font-semibold sm:text-5xl">
              ESCOLHA O JOGO E ENTRE NA OFERTA CERTA PARA O SEU PERFIL.
            </h2>
            <p className="copy-muted mt-5 max-w-2xl text-base">
              Cada rota foi desenhada para destacar a oferta principal, apresentar o diferencial do servico
              e acelerar a entrada do cliente no atendimento.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {services.map((service) => (
              <article key={service.name} className="card-hover panel-surface relative overflow-hidden rounded-[2rem] p-7">
                <div aria-hidden="true" className={`absolute inset-x-0 top-0 h-40 bg-gradient-to-b ${service.glow}`} />
                <div className="relative">
                  <span className={`eyebrow ${service.tone}`}>{service.badge}</span>
                  <h3 className="mt-4 font-mono text-3xl font-semibold uppercase text-white">{service.name}</h3>
                  <p className="mt-4 text-sm leading-7 text-slate-300">{service.copy}</p>
                  <div className="mt-6 space-y-3 text-sm text-slate-200">
                    {service.bullets.map((bullet) => (
                      <div key={bullet} className="flex items-start gap-3">
                        <span className={`mt-1 h-2.5 w-2.5 rounded-full bg-current ${service.tone}`} />
                        <p>{bullet}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-8 flex flex-col gap-3">
                    <Link href={service.href} className="action-primary text-slate-950">
                      {service.primaryLabel}
                      <ArrowIcon />
                    </Link>
                    <Link href={service.secondaryHref} className="action-secondary">
                      {service.secondaryLabel}
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="vantagens" className="page-shell grid gap-10 px-4 py-24 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <div className="max-w-xl">
            <p className="eyebrow text-sky-300">Por que converte melhor</p>
            <h2 className="headline-display mt-5 text-3xl font-semibold sm:text-5xl">
              UMA ESTRUTURA MAIS FORTE PARA VENDER E PASSAR CONFIANCA.
            </h2>
            <p className="copy-muted mt-5 text-base">
              O foco foi reduzir atrito, deixar a oferta mais clara e levar o cliente ao contato
              com mais seguranca em qualquer jogo ou pagina do sistema.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {benefits.map(([title, copy]) => (
              <article key={title} className="card-hover panel-surface rounded-[1.75rem] p-6">
                <h3 className="font-mono text-2xl font-semibold uppercase text-white">{title}</h3>
                <p className="mt-4 text-sm leading-7 text-slate-300">{copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="depoimentos" className="page-shell px-4 py-24 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="eyebrow text-sky-300">Prova social</p>
            <h2 className="headline-display mt-5 text-3xl font-semibold sm:text-5xl">
              MAIS CLAREZA, MAIS CONFIANCA E UMA EXPERIENCIA QUE PARECE OPERACAO DE VERDADE.
            </h2>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {testimonials.map(([name, quote]) => (
              <article key={name} className="card-hover panel-surface rounded-[1.75rem] p-7">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-mono text-2xl font-semibold uppercase text-white">{name}</h3>
                  <span className="text-sm uppercase tracking-[0.22em] text-amber-300">5.0</span>
                </div>
                <p className="mt-5 text-sm leading-7 text-slate-300">{quote}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="faq" className="page-shell max-w-4xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="eyebrow text-sky-300">FAQ</p>
            <h2 className="headline-display mt-5 text-3xl font-semibold sm:text-5xl">
              AS PRINCIPAIS DUVIDAS DO CLIENTE JA FICAM RESPONDIDAS AQUI.
            </h2>
          </div>
          <div className="mt-12 space-y-4">
            {faqs.map(([question, answer], index) => {
              const isOpen = openFaq === index;

              return (
                <article key={question} className="panel-surface overflow-hidden rounded-[1.75rem]">
                  <button
                    type="button"
                    onClick={() => setOpenFaq((current) => (current === index ? -1 : index))}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left sm:px-8"
                    aria-expanded={isOpen}
                  >
                    <span className="font-mono text-xl font-semibold uppercase text-white">{question}</span>
                    <span className="text-2xl text-sky-300">{isOpen ? "-" : "+"}</span>
                  </button>
                  {isOpen ? (
                    <div className="border-t border-white/5 px-6 pb-6 pt-5 text-sm leading-7 text-slate-300 sm:px-8">
                      {answer}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        </section>

        <section id="cta" className="page-shell px-4 py-24 sm:px-6 lg:px-8">
          <div className="panel-surface relative overflow-hidden rounded-[2rem] p-8 sm:p-10 lg:p-12">
            <div aria-hidden="true" className="absolute -right-16 top-1/2 h-56 w-56 -translate-y-1/2 rounded-full bg-sky-400/15 blur-3xl" />
            <div className="relative max-w-3xl">
              <p className="eyebrow text-sky-300">Pronto para pedir?</p>
              <h2 className="headline-display mt-5 text-3xl font-semibold sm:text-5xl">
                ESCOLHA O JOGO, SIMULE O PEDIDO E AVANCE PARA O ATENDIMENTO.
              </h2>
              <p className="copy-muted mt-5 text-base">
                A estrutura ja apresenta os servicos com mais forca comercial e deixa o visitante
                pronto para falar com a equipe, criar conta ou evoluir para checkout e automacoes depois.
              </p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Link href="/contato" className="action-primary text-slate-950">
                  Abrir atendimento
                  <ArrowIcon />
                </Link>
                <Link href="/login" className="action-secondary">
                  Criar minha conta
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />

      <Link href="/contato" className="action-primary fixed bottom-4 left-4 right-4 z-40 justify-center bg-emerald-400 px-5 py-3 text-sm text-slate-950 shadow-[0_20px_45px_rgba(34,197,94,0.28)] hover:bg-emerald-300 sm:bottom-5 sm:left-auto sm:right-5 sm:w-auto">
        Falar com a equipe
        <ArrowIcon />
      </Link>
    </div>
  );
}
