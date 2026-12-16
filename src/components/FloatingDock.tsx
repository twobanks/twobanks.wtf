"use client";

import {
  Activity,
  Camera,
  Check as CheckIcon,
  Compass,
  Gamepad2,
  Leaf,
  LogIn,
  Moon,
  Shield,
  Sun,
  User,
  Wallet,
} from "lucide-react";
import { useTheme } from "next-themes";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";
import { useState, useEffect } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const DOCK_ITEMS: {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
}[] = [
  { href: "/sobre", label: "Sobre", icon: User },
  { href: "/treinos", label: "Treinos", icon: Activity },
  { href: "/games", label: "Jogos", icon: Gamepad2 },
  { href: "/viagens", label: "Viagens", icon: Compass },
  { href: "/fotos", label: "Fotos", icon: Camera },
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

const THEMES: {
  id: "light" | "dark" | "green";
  label: string;
  icon: ComponentType<{ className?: string }>;
}[] = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "green", label: "Green", icon: Leaf },
];

interface FloatingDockProps {
  isAuthenticated?: boolean;
}

export function FloatingDock({ isAuthenticated = false }: FloatingDockProps) {
  const pathname = usePathname();
  const { setTheme, theme: themeFromProvider } = useTheme();
  const [theme, setThemeInternal] = useState<"light" | "dark" | "green">("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (themeFromProvider && mounted) {
      const timer = setTimeout(() => {
        setThemeInternal(themeFromProvider as "light" | "dark" | "green");
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [themeFromProvider, mounted]);

  const isAdmin = pathname?.startsWith("/admin");

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const themeIconMap: Record<string, ComponentType<{ className?: string }>> = {
    light: Sun,
    dark: Moon,
    green: Leaf,
  };

  const ThemeIconComponent = themeIconMap[theme] ?? Moon;
  const navItems = isAuthenticated ? ADMIN_ITEMS : AUTH_ITEMS;

  return (
    <>
      {/* Barra flutuante fixa na base da tela (estilo brrranding.com) */}
      <div className="fixed bottom-4 inset-x-0 z-50 flex justify-center pointer-events-none">
        <div
          className="pointer-events-auto inline-flex items-center gap-1 rounded-2xl bg-card border border-border shadow-lg px-3 py-4 min-h-[60px] shrink-0"
        >
          {/* Avatar twobanks */}
          <Link
            href="/"
            aria-label="Início"
            title="Início"
            className="flex items-center justify-center w-12 h-12 shrink-0 rounded-full"
          >
            <Image
              src="/twobanks.webp"
              alt="twobanks"
              width={40}
              height={40}
              sizes="40px"
              className="w-10 h-10 rounded-full object-contain p-0.5 shrink-0"
              priority
            />
          </Link>

          <div className="h-6 w-px bg-border shrink-0" />

          {/* Links diretos principais (dock) */}
          {DOCK_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-center w-10 h-10 rounded-xl transition-colors shrink-0 ${active ? "bg-brand-blue/10 text-brand-blue" : "text-subtle-foreground hover:bg-surface-2 hover:text-foreground"}`}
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
                className={`flex items-center justify-center w-10 h-10 rounded-xl transition-colors shrink-0 ${active ? "bg-brand-blue/10 text-brand-blue" : "text-subtle-foreground hover:bg-surface-2 hover:text-foreground"}`}
                aria-label={item.label}
                title={item.label}
              >
                <Icon className="w-5 h-5 shrink-0" />
              </Link>
            );
          })}

          <div className="h-6 w-px bg-border shrink-0" />

          {/* Seletor de tema via DropdownMenu (oculto em /admin) */}
          {!isAdmin && (
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label="Selecionar tema"
                className="flex items-center justify-center w-10 h-10 rounded-xl transition-colors shrink-0 hover:bg-surface-2 hover:text-foreground"
              >
                <ThemeIconComponent className="w-5 h-5 shrink-0" />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="end">
                {THEMES.map((t) => {
                  const isActiveTheme = t.id === theme;
                  return (
                    <DropdownMenuItem
                      key={t.id}
                      onClick={() => {
                        setThemeInternal(t.id);
                        setTheme(t.id);
                      }}
                      className={`flex items-center gap-2 ${isActiveTheme ? "bg-brand-blue/10 text-brand-blue" : ""}`}
                    >
                      <t.icon className="w-4 h-4 shrink-0" />
                      <span className="text-xs whitespace-nowrap">{t.label}</span>
                      {isActiveTheme && (
                        <span className="ml-auto w-3.5 h-3.5 shrink-0">
                          <CheckIcon className="w-3 h-3 shrink-0 text-brand-blue" />
                        </span>
                      )}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </>
  );
}
