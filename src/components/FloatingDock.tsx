"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { ComponentType } from "react";
import { useTheme } from "next-themes";
import {
  Activity,
  Camera,
  Compass,
  Gamepad2,
  Home,
  LogIn,
  Moon,
  Shield,
  Sun,
  User,
  Wallet,
} from "lucide-react";

const DOCK_ITEMS: {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
}[] = [
  { href: "/", label: "Início", icon: Home },
  { href: "/treinos", label: "Treinos", icon: Activity },
  { href: "/games", label: "Jogos", icon: Gamepad2 },
  { href: "/viagens", label: "Viagens", icon: Compass },
  { href: "/fotos", label: "Fotos", icon: Camera },
  { href: "/sobre", label: "Sobre", icon: User },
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
  { href: "/admin", label: "Admin", icon: Shield },
  { href: "/admin/carteira", label: "Carteira", icon: Wallet },
];

interface FloatingDockProps {
  isAuthenticated?: boolean;
}

export function FloatingDock({ isAuthenticated = false }: FloatingDockProps) {
  const pathname = usePathname();
  const { setTheme } = useTheme();
  const [theme, setThemeInternal] = useState("system");

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const isDark = theme === "dark" || (theme === "system" && typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches);

  const toggleTheme = () => {
    setThemeInternal((prev) => (prev === "dark" ? "light" : "dark"));
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const navItems = isAuthenticated ? ADMIN_ITEMS : AUTH_ITEMS;

  return (
    <>
      {/* Barra flutuante fixa na base da tela (estilo brrranding.com) */}
      <div className="fixed bottom-4 inset-x-0 z-50 flex justify-center pointer-events-none">
        <div
          className="pointer-events-auto inline-flex items-center gap-1 rounded-2xl bg-card border border-border shadow-lg px-3 py-3 min-h-[56px] shrink-0"
        >
          {/* Avatar twobanks */}
          <div className="flex items-center justify-center w-10 h-10 shrink-0 rounded-full bg-card/50 ring-1 ring-white/10">
            <img
              src="/twobanks.webp"
              alt="twobanks"
              className="w-8 h-8 rounded-full object-contain p-0.5 image-rendering-auto shrink-0"
            />
          </div>

          <div className="h-6 w-px bg-border shrink-0" />

          {/* Links diretos principais (dock) */}
          {DOCK_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-center w-10 h-10 rounded-xl transition-colors shrink-0 ${
                  active
                    ? "bg-brand-blue/10 text-brand-blue"
                    : "text-subtle-foreground hover:bg-surface-2 hover:text-foreground"
                }`}
                aria-label={item.label}
                title={item.label}
              >
                <Icon className="w-5 h-5 shrink-0" />
              </Link>
            );
          })}

          <div className="h-6 w-px bg-border shrink-0" />

          {/* Links condicionais de autenticação (diretamente na barra) */}
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-center w-10 h-10 rounded-xl transition-colors shrink-0 ${
                  active
                    ? "bg-brand-blue/10 text-brand-blue"
                    : "text-subtle-foreground hover:bg-surface-2 hover:text-foreground"
                }`}
                aria-label={item.label}
                title={item.label}
              >
                <Icon className="w-5 h-5 shrink-0" />
              </Link>
            );
          })}

          <div className="h-6 w-px bg-border shrink-0" />

          {/* Botão direto de alternar tema */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Alternar para tema claro" : "Alternar para tema escuro"}
            className={`flex items-center justify-center w-10 h-10 rounded-xl transition-colors shrink-0 hover:bg-surface-2 hover:text-foreground`}
          >
            {isDark ? <Sun className="w-5 h-5 shrink-0" /> : <Moon className="w-5 h-5 shrink-0" />}
          </button>
        </div>
      </div>
    </>
  );
}
