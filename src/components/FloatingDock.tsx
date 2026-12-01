"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ComponentType } from "react";
import { Activity, ArrowUp, Gamepad, Home, Layout, LogIn, User, Wallet } from "lucide-react";

import { ModeToggle } from "./ModeToggle";

const DOCK_ITEMS = [
  { href: "/", label: "Início", icon: Home },
  { href: "/treinos", label: "Treinos", icon: Activity },
  { href: "/games", label: "Jogos", icon: Gamepad },
  { href: "/sobre", label: "Sobre", icon: User },
] as const;

const POPOVER_ITEMS: {
  href: string;
  label: string;
  icon?: ComponentType<{ className?: string }>;
}[] = [
  { href: "/viagens", label: "Viagens" },
  { href: "/fotos", label: "Fotos" },
] as const;

const AUTH_ITEMS: {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
}[] = [
  { href: "/login", label: "Login", icon: LogIn },
];

const ADMIN_ITEMS: {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
}[] = [
  { href: "/admin", label: "Admin", icon: Layout },
  { href: "/admin/carteira", label: "Carteira", icon: Wallet },
];

interface FloatingDockProps {
  isAuthenticated?: boolean;
}

export function FloatingDock({ isAuthenticated = false }: FloatingDockProps) {
  const pathname = usePathname();
  const [popoverOpen, setPopoverOpen] = useState(false);
  const anchorRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  // Fecha o popover ao clicar fora ou pressionar Esc
  useEffect(() => {
    if (!popoverOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (
        anchorRef.current &&
        !anchorRef.current.contains(e.target as Node) &&
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node)
      ) {
        setPopoverOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPopoverOpen(false);
    };
    document.addEventListener("click", handleClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("click", handleClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [popoverOpen]);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <>
      {/* Barra flutuante fixa na base da tela (estilo brrranding.com) */}
      <div className="fixed bottom-4 inset-x-0 z-50 flex justify-center pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-1 rounded-2xl bg-card border border-border shadow-lg px-2.5 py-1.5">
          {/* Avatar twobanks */}
          <img
            src="/twobanks.webp"
            alt="twobanks"
            className="w-7 h-7 rounded-full object-cover border border-brand-blue/30"
          />

          <div className="h-5 w-px bg-border shrink-0" />

          {/* Voltar ao topo */}
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Voltar ao topo"
            className="flex items-center justify-center w-8 h-8 rounded-xl text-subtle-foreground hover:bg-surface-2 hover:text-foreground transition-colors"
          >
            <ArrowUp className="size-4" />
          </button>

          <div className="h-5 w-px bg-border shrink-0" />

          {/* Links diretos principais (dock) */}
          {DOCK_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setPopoverOpen(false)}
                className={`flex items-center justify-center w-8 h-8 rounded-xl transition-colors ${
                  active
                    ? "bg-brand-blue/10 text-brand-blue"
                    : "text-subtle-foreground hover:bg-surface-2 hover:text-foreground"
                }`}
                aria-label={item.label}
                title={item.label}
              >
                <Icon className="size-4" />
              </Link>
            );
          })}

          <div className="h-5 w-px bg-border shrink-0" />

          {/* Botão que abre o popover para cima com as demais seções */}
          <button
            type="button"
            onClick={() => setPopoverOpen((prev) => !prev)}
            aria-expanded={popoverOpen}
            aria-haspopup="true"
            aria-label="Mais seções"
            className="flex items-center justify-center w-8 h-8 rounded-xl text-subtle-foreground hover:bg-surface-2 hover:text-foreground transition-colors group"
          >
            <Gamepad className="size-4" />
          </button>
        </div>
      </div>

      {/* Popover / menu expansível abrindo para cima */}
      {popoverOpen && (
        <div
          ref={popoverRef}
          className="fixed bottom-[calc(100%+1rem)] inset-x-0 z-50 flex justify-center pointer-events-none mb-2"
        >
          <div className="pointer-events-auto inline-flex items-center gap-1 rounded-2xl bg-card border border-border shadow-lg px-2.5 py-1.5">
            {POPOVER_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setPopoverOpen(false)}
                  className={`flex items-center justify-center w-10 h-10 rounded-xl transition-colors ${
                    active
                      ? "bg-brand-blue/10 text-brand-blue border border-brand-blue/20"
                      : "text-subtle-foreground hover:bg-surface-2 hover:text-foreground"
                  }`}
                  aria-label={item.label}
                  title={item.label}
                >
                  {Icon ? <Icon className="size-4" /> : <span className="text-sm font-medium">{item.label}</span>}
                </Link>
              );
            })}
            {isAuthenticated ? (
              <>
                <div className="h-5 w-px bg-border shrink-0" />
                {ADMIN_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setPopoverOpen(false)}
                      className={`flex items-center justify-center w-10 h-10 rounded-xl transition-colors ${
                        active
                          ? "bg-brand-blue/10 text-brand-blue border border-brand-blue/20"
                          : "text-subtle-foreground hover:bg-surface-2 hover:text-foreground"
                      }`}
                      aria-label={item.label}
                      title={item.label}
                    >
                      <Icon className="size-4" />
                    </Link>
                  );
                })}
              </>
            ) : (
              <>
                <div className="h-5 w-px bg-border shrink-0" />
                {AUTH_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setPopoverOpen(false)}
                      className={`flex items-center justify-center w-10 h-10 rounded-xl transition-colors ${
                        active
                          ? "bg-brand-blue/10 text-brand-blue border border-brand-blue/20"
                          : "text-subtle-foreground hover:bg-surface-2 hover:text-foreground"
                      }`}
                      aria-label={item.label}
                      title={item.label}
                    >
                      <Icon className="size-4" />
                    </Link>
                  );
                })}
              </>
            )}
            <div className="h-5 w-px bg-border shrink-0" />
            <button
              type="button"
              onClick={() => setPopoverOpen(false)}
              className="flex items-center justify-center w-10 h-10 rounded-xl transition-colors hover:bg-surface-2 hover:text-foreground"
              aria-label="Alternar tema"
            >
              <ModeToggle />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
