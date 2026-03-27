import type { Metadata } from "next";
import LoginPageClient from "../_components/login-page-client";

export const metadata: Metadata = {
  title: "HighElo Booster | Entrar ou Criar Conta",
  description: "Pagina de acesso do HighElo Booster para login e criacao de conta.",
};

export default function LoginPage() {
  return <LoginPageClient />;
}
