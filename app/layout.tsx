import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const brandSans = localFont({
  src: "../public/fonts/inter.woff2",
  variable: "--font-brand-sans",
  display: "swap",
});

const brandDisplay = localFont({
  src: "../public/fonts/rajdhani.woff2",
  variable: "--font-brand-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "HighElo Booster | Elojob, Duoboost e Landing Gamer Premium",
  description:
    "Landing page gamer premium para HighElo Booster, inspirada em referencias de elojob com foco em conversao, mobile e SEO.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${brandSans.variable} ${brandDisplay.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full bg-background text-foreground">{children}</body>
    </html>
  );
}
