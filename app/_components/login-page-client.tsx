"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import SiteFooter from "./site-footer";
import SiteHeader from "./site-header";

const accountBenefits = [
  ["Acompanhe seus pedidos", "Consulte status, prazo e atualizacoes do atendimento em um unico lugar."],
  ["Recupere beneficios", "A area pode exibir cupons, ofertas ativas e vantagens exclusivas por jogo."],
  ["Suporte em um so lugar", "Login e contato trabalham juntos para manter o cliente dentro da operacao."],
] as const;

type SessionUser = {
  id: string;
  name: string;
  email: string;
  game: string;
  createdAt: string;
  isAdmin: boolean;
};

type AccountOrder = {
  id: string;
  quoteId: string;
  serviceKey: string;
  game: string;
  status: string;
  createdAt: string;
  total: number;
  currentLabel: string;
  targetLabel: string;
  checkoutReady: boolean;
};

type LoginFormState = {
  email: string;
  password: string;
};

type RegisterFormState = {
  name: string;
  email: string;
  game: string;
  password: string;
};

const initialLoginState: LoginFormState = {
  email: "",
  password: "",
};

const initialRegisterState: RegisterFormState = {
  name: "",
  email: "",
  game: "League of Legends",
  password: "",
};

export default function LoginPageClient() {
  const [session, setSession] = useState<SessionUser | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [orders, setOrders] = useState<AccountOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [loginForm, setLoginForm] = useState(initialLoginState);
  const [registerForm, setRegisterForm] = useState(initialRegisterState);
  const [loginStatus, setLoginStatus] = useState("Entre com seu e-mail e senha para acessar a area do cliente.");
  const [registerStatus, setRegisterStatus] = useState("Crie sua conta para salvar historico, beneficios e futuras automacoes.");
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [registerSubmitting, setRegisterSubmitting] = useState(false);

  useEffect(() => {
    const loadSession = async () => {
      try {
        const response = await fetch("/api/auth/session", { cache: "no-store" });

        if (!response.ok) {
          setSession(null);
          return;
        }

        const payload = (await response.json()) as { ok: boolean; user?: SessionUser | null };
        setSession(payload.user ?? null);
      } finally {
        setSessionLoading(false);
      }
    };

    loadSession();
  }, []);

  useEffect(() => {
    if (!session) {
      setOrders([]);
      setOrdersError("");
      setOrdersLoading(false);
      return;
    }

    const loadOrders = async () => {
      setOrdersLoading(true);
      setOrdersError("");

      try {
        const response = await fetch("/api/orders", { cache: "no-store" });
        const payload = (await response.json()) as {
          ok: boolean;
          error?: string;
          orders?: AccountOrder[];
        };

        if (!response.ok || !payload.ok) {
          throw new Error(payload.error ?? "Nao foi possivel carregar seus pedidos.");
        }

        setOrders(payload.orders ?? []);
      } catch (error) {
        setOrdersError(error instanceof Error ? error.message : "Nao foi possivel carregar seus pedidos.");
      } finally {
        setOrdersLoading(false);
      }
    };

    loadOrders();
  }, [session]);

  const handleLoginSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!loginForm.email || !/\S+@\S+\.\S+/.test(loginForm.email)) {
      setLoginStatus("Por favor, insira um email valido.");
      return;
    }

    if (!loginForm.password || loginForm.password.length < 8) {
      setLoginStatus("A senha deve ter pelo menos 8 caracteres.");
      return;
    }

    if (!/[A-Z]/.test(loginForm.password)) {
      setLoginStatus("A senha deve conter pelo menos uma letra maiúscula.");
      return;
    }

    if (!/[a-z]/.test(loginForm.password)) {
      setLoginStatus("A senha deve conter pelo menos uma letra minúscula.");
      return;
    }

    if (!/[0-9]/.test(loginForm.password)) {
      setLoginStatus("A senha deve conter pelo menos um número.");
      return;
    }

    setLoginSubmitting(true);
    setLoginStatus("Validando seus dados...");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(loginForm),
      });

      const payload = (await response.json()) as {
        ok: boolean;
        user?: SessionUser;
        message?: string;
        error?: string;
      };

      if (!response.ok || !payload.ok || !payload.user) {
        throw new Error(payload.error ?? "Nao foi possivel entrar.");
      }

      setSession(payload.user);
      setLoginForm(initialLoginState);
      setLoginStatus(payload.message ?? "Login realizado com sucesso.");
    } catch (error) {
      setLoginStatus(error instanceof Error ? error.message : "Nao foi possivel entrar.");
    } finally {
      setLoginSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!registerForm.password || registerForm.password.length < 8) {
      setRegisterStatus("A senha deve ter pelo menos 8 caracteres.");
    }

    if (!/[A-Z]/.test(registerForm.password)) {
      setRegisterStatus("A senha deve conter pelo menos uma letra maiúscula.");
      return;
    }
    
    if (!/[a-z]/.test(registerForm.password)) {
    setRegisterStatus("A senha deve conter pelo menos uma letra minúscula.");
    return;
  }

  if (!/[0-9]/.test(registerForm.password)) {
    setRegisterStatus("A senha deve conter pelo menos um número.");
    return;
  }
    setRegisterSubmitting(true);
    setRegisterStatus("Criando sua conta...");

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(registerForm),
      });

      const payload = (await response.json()) as {
        ok: boolean;
        user?: SessionUser;
        message?: string;
        error?: string;
      };

      if (!response.ok || !payload.ok || !payload.user) {
        throw new Error(payload.error ?? "Nao foi possivel criar a conta.");
      }

      setSession(payload.user);
      setRegisterForm(initialRegisterState);
      setRegisterStatus(payload.message ?? "Conta criada com sucesso.");
    } catch (error) {
      setRegisterStatus(error instanceof Error ? error.message : "Nao foi possivel criar a conta.");
    } finally {
      setRegisterSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setSession(null);
    setLoginStatus("Sessao encerrada.");
  };

  return (
    <div className="page-backdrop relative min-h-screen overflow-x-clip pb-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-20 h-[34rem] bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.16),_transparent_28%),radial-gradient(circle_at_82%_20%,_rgba(244,63,94,0.12),_transparent_18%),linear-gradient(180deg,_rgba(2,6,23,1),_rgba(2,6,23,1))]" />
      <SiteHeader />

      <main className="page-shell px-4 pb-24 pt-6 sm:px-6 lg:px-8">
        <section className="grid items-start gap-10 py-10 xl:grid-cols-[0.86fr_1.14fr] xl:gap-12">
          <div className="max-w-2xl">
            <p className="eyebrow text-sky-300">Area de acesso</p>
            <h1 className="headline-display mt-5 text-4xl font-semibold sm:text-6xl">
              ENTRE NA SUA CONTA E ACOMPANHE SEUS PEDIDOS COM MAIS PRATICIDADE.
            </h1>
            <p className="copy-muted mt-6 text-base sm:text-lg">
              Use a area de acesso para acompanhar pedidos, recuperar cupons e seguir para o suporte sempre que precisar.
              A experiencia foi desenhada para manter o cliente dentro da operacao com mais confianca.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 text-sm text-slate-200">
              <span className="helper-chip">Login rapido</span>
              <span className="helper-chip">Historico de pedidos</span>
              <span className="helper-chip">Suporte integrado</span>
            </div>
            <div className="mt-10 grid gap-4">
              {accountBenefits.map(([title, copy]) => (
                <article key={title} className="surface-soft rounded-[1.5rem] p-5">
                  <h2 className="font-mono text-xl font-semibold uppercase text-white">{title}</h2>
                  <p className="mt-3 text-sm leading-7 text-slate-300">{copy}</p>
                </article>
              ))}
            </div>
          </div>

          <section className="panel-surface rounded-[2rem] p-6 sm:p-8">
            <div className="flex flex-wrap gap-3">
              <span className="helper-chip">Acesso imediato</span>
              <span className="helper-chip">Conta do cliente</span>
            </div>

            <div className="mt-6 rounded-[1.75rem] border border-white/10 bg-white/5 p-5 text-sm leading-7 text-slate-300">
              {sessionLoading ? (
                "Verificando sessao..."
              ) : session ? (
                <>
                  <strong className="block font-mono text-lg uppercase text-white">Conta ativa</strong>
                  {session.name} entrou com {session.email} e esta com o jogo principal em {session.game}.
                </>
              ) : (
                "Nenhuma sessao ativa no momento. Entre ou crie sua conta para testar o backend com PostgreSQL."
              )}
            </div>

            <div className="mt-5 rounded-[1.75rem] border border-white/10 bg-slate-950/60 p-5">
              <p className="eyebrow text-slate-400">Historico de pedidos</p>
              {session ? (
                ordersLoading ? (
                  <p className="mt-3 text-sm leading-7 text-slate-300">Carregando seus pedidos salvos...</p>
                ) : ordersError ? (
                  <p className="status-note mt-3 text-sm leading-7">{ordersError}</p>
                ) : orders.length === 0 ? (
                  <p className="mt-3 text-sm leading-7 text-slate-300">Nenhum pedido salvo na conta ainda.</p>
                ) : (
                  <div className="mt-4 grid gap-3">
                    {orders.map((order) => (
                      <article key={order.id} className="surface-soft rounded-[1.5rem] p-4">
                        <div className="flex items-center justify-between gap-4 text-sm text-slate-300">
                          <span>{order.game}</span>
                          <span className="helper-chip">#{order.id.slice(0, 8).toUpperCase()}</span>
                        </div>
                        <p className="mt-3 font-mono text-lg font-semibold uppercase text-white">
                          {order.currentLabel} para {order.targetLabel}
                        </p>
                        <div className="mt-3 flex items-center justify-between gap-4 text-sm text-slate-300">
                          <span>Status: {order.status}</span>
                          <span>Valor: {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(order.total)}</span>
                        </div>
                        {order.checkoutReady ? (
                          <Link href={`/checkout/${order.id}`} className="action-secondary mt-4">
                            Ir para checkout PIX
                          </Link>
                        ) : null}
                      </article>
                    ))}
                  </div>
                )
              ) : (
                <p className="mt-3 text-sm leading-7 text-slate-300">Entre na sua conta para visualizar os pedidos salvos no banco.</p>
              )}
            </div>

            {session ? (
              <div className="mt-4 flex flex-wrap gap-3">
                {session.isAdmin ? (
                  <Link href="/admin" className="action-secondary">
                    Abrir painel admin
                  </Link>
                ) : null}
                <button type="button" onClick={handleLogout} className="action-ghost">
                  Encerrar sessao
                </button>
              </div>
            ) : null}

            <div className="mt-8 grid gap-6 xl:grid-cols-2">
              <article className="surface-soft rounded-[1.75rem] p-6">
                <p className="eyebrow text-sky-300">Entrar</p>
                <h2 className="mt-3 font-mono text-2xl font-semibold uppercase text-white">Acesse sua conta</h2>
                <form onSubmit={handleLoginSubmit} className="mt-5 grid gap-4">
                  <div className="field-shell">
                    <label className="field-label" htmlFor="login-email">E-mail</label>
                    <input id="login-email" value={loginForm.email} onChange={(event) => setLoginForm((current) => ({ ...current, email: event.target.value }))} className="field-control" placeholder="voce@exemplo.com" />
                  </div>
                  <div className="field-shell">
                    <label className="field-label" htmlFor="login-password">Senha</label>
                    <input id="login-password" type="password" value={loginForm.password} onChange={(event) => setLoginForm((current) => ({ ...current, password: event.target.value }))} className="field-control" placeholder="********" />
                  </div>
                  <p className="text-sm leading-7 text-slate-300">{loginStatus}</p>
                  <div className="flex flex-col gap-3">
                    <button type="submit" disabled={loginSubmitting} className="action-primary text-slate-950 disabled:opacity-60">
                      {loginSubmitting ? "Entrando..." : "Entrar agora"}
                    </button>
                    <Link href="/contato" className="action-secondary">
                      Falar com suporte
                    </Link>
                  </div>
                </form>
              </article>

              <article className="surface-soft rounded-[1.75rem] p-6">
                <p className="eyebrow text-rose-300">Criar conta</p>
                <h2 className="mt-3 font-mono text-2xl font-semibold uppercase text-white">Abra seu cadastro</h2>
                <form onSubmit={handleRegisterSubmit} className="mt-5 grid gap-4">
                  <div className="field-shell">
                    <label className="field-label" htmlFor="signup-name">Nome</label>
                    <input id="signup-name" value={registerForm.name} onChange={(event) => setRegisterForm((current) => ({ ...current, name: event.target.value }))} className="field-control" placeholder="Seu nome" />
                  </div>
                  <div className="field-shell">
                    <label className="field-label" htmlFor="signup-email">E-mail</label>
                    <input id="signup-email" value={registerForm.email} onChange={(event) => setRegisterForm((current) => ({ ...current, email: event.target.value }))} className="field-control" placeholder="voce@exemplo.com" />
                  </div>
                  <div className="field-shell">
                    <label className="field-label" htmlFor="signup-game">Jogo principal</label>
                    <select id="signup-game" value={registerForm.game} onChange={(event) => setRegisterForm((current) => ({ ...current, game: event.target.value }))} className="field-control">
                      <option>League of Legends</option>
                      <option>Valorant</option>
                      <option>Wild Rift</option>
                    </select>
                  </div>
                  <div className="field-shell">
                    <label className="field-label" htmlFor="signup-password">Senha</label>
                    <input id="signup-password" type="password" value={registerForm.password} onChange={(event) => setRegisterForm((current) => ({ ...current, password: event.target.value }))} className="field-control" placeholder="Minimo de 8 caracteres" />
                  </div>
                  <p className="text-sm leading-7 text-slate-300">{registerStatus}</p>
                  <div className="flex flex-col gap-3">
                    <button type="submit" disabled={registerSubmitting} className="action-secondary disabled:opacity-60">
                      {registerSubmitting ? "Criando..." : "Criar minha conta"}
                    </button>
                    <Link href="/" className="action-ghost">
                      Ver servicos
                    </Link>
                  </div>
                </form>
              </article>
            </div>
          </section>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
