"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type MenuGroup = {
  key: "lol" | "valorant";
  label: string;
  items: readonly { label: string; href: string }[];
};

const menuGroups: readonly MenuGroup[] = [
  {
    key: "lol",
    label: "League of Legends",
    items: [
      { label: "Elojob", href: "/elojob-lol" },
      { label: "Duojob", href: "/duojob-lol" },
    ],
  },
  {
    key: "valorant",
    label: "Valorant",
    items: [
      { label: "Elojob", href: "/elojob-valorant" },
      { label: "Duojob", href: "/duojob-valorant" },
    ],
  },
];

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
    </svg>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return open ? (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" d="m6 6 12 12M18 6 6 18" />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function isGroupActive(pathname: string, key: MenuGroup["key"]) {
  if (key === "lol") {
    return pathname.startsWith("/elojob-lol") || pathname.startsWith("/duojob-lol");
  }

  return pathname.startsWith("/elojob-valorant") || pathname.startsWith("/duojob-valorant");
}

export default function SiteHeader() {
  const pathname = usePathname();
  const [openDropdown, setOpenDropdown] = useState<MenuGroup["key"] | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileDropdown, setMobileDropdown] = useState<MenuGroup["key"] | null>(null);
  const desktopRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (!desktopRef.current?.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  const closeAllMenus = () => {
    setOpenDropdown(null);
    setMobileOpen(false);
    setMobileDropdown(null);
  };

  return (
    <header className="sticky top-0 z-50">
      <div className="border-b border-white/5 bg-slate-950/70 backdrop-blur-2xl">
        <div className="page-shell flex items-center justify-between gap-3 px-4 py-4 sm:gap-4 sm:px-6 lg:px-8">
          <Link href="/" className="inline-flex min-w-0 items-center gap-3 text-sm font-semibold uppercase tracking-[0.24em] text-white">
            <span className="brand-gradient text-xl font-black tracking-[0.3em] text-glow sm:text-2xl">HIGH</span>
            <span className="hidden text-slate-300 sm:inline">ELO BOOSTER</span>
          </Link>

          <div ref={desktopRef} className="hidden min-w-0 items-center gap-5 xl:flex">
            <Link
              href="/"
              onClick={closeAllMenus}
              className={`text-xs font-semibold uppercase tracking-[0.22em] transition ${pathname === "/" ? "text-sky-300" : "text-slate-300 hover:text-sky-300"}`}
            >
              Inicio
            </Link>

            {menuGroups.map((group) => {
              const active = isGroupActive(pathname, group.key);
              const open = openDropdown === group.key;

              return (
                <div key={group.key} className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenDropdown((current) => (current === group.key ? null : group.key))}
                    className={`inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] transition ${active || open ? "text-sky-300" : "text-slate-300 hover:text-sky-300"}`}
                    aria-expanded={open}
                  >
                    {group.label}
                    <Chevron open={open} />
                  </button>

                  {open ? (
                    <div className="absolute left-0 top-full z-40 mt-3 w-52 rounded-3xl border border-white/10 bg-slate-950/95 p-2 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
                      {group.items.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={closeAllMenus}
                          className="block rounded-2xl px-4 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-slate-200 transition hover:bg-white/5 hover:text-sky-200"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}

            <Link href="/contato" onClick={closeAllMenus} className={`text-xs font-semibold uppercase tracking-[0.22em] transition ${pathname.startsWith("/contato") ? "text-sky-300" : "text-slate-300 hover:text-sky-300"}`}>
              Contato
            </Link>
            <Link href="/login" onClick={closeAllMenus} className="rounded-full border border-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-200 transition hover:border-white/20 hover:bg-white/5">
              Entrar / Criar conta
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((current) => !current)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-slate-100 xl:hidden"
            aria-expanded={mobileOpen}
            aria-label="Abrir menu"
          >
            <MenuIcon open={mobileOpen} />
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="page-shell mt-3 px-4 sm:px-6 lg:px-8 xl:hidden">
          <div className="rounded-3xl border border-white/10 bg-slate-950/95 p-4 shadow-2xl shadow-slate-950/40 backdrop-blur-xl sm:p-5">
            <div className="flex flex-col gap-4">
              <Link href="/" onClick={closeAllMenus} className="rounded-2xl border border-white/5 px-4 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-slate-200">
                Inicio
              </Link>

              {menuGroups.map((group) => {
                const open = mobileDropdown === group.key;

                return (
                  <div key={group.key} className="rounded-[1.5rem] border border-white/5 bg-white/[0.02]">
                    <button
                      type="button"
                      onClick={() => setMobileDropdown((current) => (current === group.key ? null : group.key))}
                      className="flex w-full items-center justify-between px-4 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-slate-200"
                    >
                      {group.label}
                      <Chevron open={open} />
                    </button>
                    {open ? (
                      <div className="flex flex-col gap-2 border-t border-white/5 px-3 py-3">
                        {group.items.map((item) => (
                          <Link key={item.href} href={item.href} onClick={closeAllMenus} className="rounded-2xl px-3 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-slate-300 transition hover:bg-white/5 hover:text-sky-200">
                            {item.label}
                          </Link>
                        ))}
                      </div>
                    ) : null}
                  </div>
                );
              })}

              <Link href="/contato" onClick={closeAllMenus} className="rounded-2xl border border-white/5 px-4 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-slate-200">
                Contato
              </Link>
              <Link href="/login" onClick={closeAllMenus} className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-slate-950">
                Entrar / Criar conta
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
