import Link from "next/link";

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/5 bg-slate-950/80">
      <div className="page-shell grid gap-10 px-4 py-10 text-center sm:px-6 md:grid-cols-2 md:text-left xl:grid-cols-[1.1fr_0.9fr_0.9fr_1fr] lg:px-8">
        <section className="space-y-4">
          <p className="brand-gradient font-mono text-2xl font-semibold uppercase text-glow">
            HighElo Booster
          </p>
          <p className="copy-muted max-w-md text-sm">
            Elojob e Duojob com visual premium, simulacao rapida e atendimento pensado
            para transformar visitas em pedidos com mais confianca.
          </p>
          <div className="flex flex-wrap gap-2">
            <span className="helper-chip">Simule seu pedido</span>
            <span className="helper-chip">Atendimento especializado</span>
            <span className="helper-chip">Estrutura pronta para vender</span>
          </div>
        </section>

        <section>
          <p className="eyebrow text-white">Navegacao</p>
          <div className="mt-4 flex flex-col gap-3 text-sm text-slate-400">
            <Link href="/" className="transition hover:text-sky-300">Inicio</Link>
            <Link href="/elojob-lol" className="transition hover:text-sky-300">Elojob LoL</Link>
            <Link href="/elojob-valorant" className="transition hover:text-sky-300">Elojob Valorant</Link>
            <Link href="/contato" className="transition hover:text-sky-300">Contato</Link>
          </div>
        </section>

        <section>
          <p className="eyebrow text-white">Servicos</p>
          <div className="mt-4 flex flex-col gap-3 text-sm text-slate-400">
            <Link href="/duojob-lol" className="transition hover:text-sky-300">Duojob LoL</Link>
            <Link href="/duojob-valorant" className="transition hover:text-sky-300">Duojob Valorant</Link>
            <Link href="/login" className="transition hover:text-sky-300">Entrar / Criar conta</Link>
          </div>
        </section>

        <section className="space-y-4">
          <p className="eyebrow text-white">Atendimento</p>
          <p className="copy-muted text-sm">
            Fale com a equipe para tirar duvidas, receber seu orcamento e iniciar o
            atendimento do seu pedido com mais rapidez.
          </p>
          <a href="https://wa.me/5500000000000" className="action-secondary w-full md:w-fit">
            Falar no WhatsApp
          </a>
        </section>
      </div>

      <div className="border-t border-white/5">
        <div className="page-shell flex flex-col gap-3 px-4 py-6 text-center text-xs leading-6 text-slate-500 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:text-left">
          <p>(c) {year} HighElo Booster.</p>
          <p>Estrutura comercial pronta para crescer com suporte, login e novas ofertas.</p>
        </div>
      </div>
    </footer>
  );
}
