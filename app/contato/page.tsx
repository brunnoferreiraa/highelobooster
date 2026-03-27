import type { Metadata } from "next";
import ContactPageClient from "../_components/contact-page-client";

export const metadata: Metadata = {
  title: "HighElo Booster | Contato",
  description: "Pagina de contato para atendimento comercial do HighElo Booster.",
};

export default function ContatoPage() {
  return <ContactPageClient />;
}
