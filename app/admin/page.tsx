import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminDashboardClient from "@/app/_components/admin-dashboard-client";
import { getCurrentAdminUser } from "@/lib/server/admin";
import { getAdminDashboardData, parseAdminFilters } from "@/lib/server/dashboard";

type AdminPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata: Metadata = {
  title: "HighElo Booster | Painel Admin",
  description: "Painel administrativo para acompanhar leads, orcamentos, pedidos e pagamentos.",
};

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const adminUser = await getCurrentAdminUser();

  if (!adminUser) {
    redirect("/login");
  }

  const params = searchParams ? await searchParams : {};
  const filters = parseAdminFilters(params);
  const data = await getAdminDashboardData(filters);

  return <AdminDashboardClient initialData={data} />;
}
