import type { Metadata } from "next";
import CheckoutPageClient from "@/app/_components/checkout-page-client";

type CheckoutPageProps = {
  params: Promise<{
    orderId: string;
  }>;
};

export const metadata: Metadata = {
  title: "HighElo Booster | Checkout PIX",
  description: "Finalize seu pedido com checkout PIX integrado ao sistema.",
};

export default async function CheckoutPage({ params }: CheckoutPageProps) {
  const { orderId } = await params;
  return <CheckoutPageClient orderId={orderId} />;
}
