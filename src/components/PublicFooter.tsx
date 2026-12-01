"use client";

import {
  Activity,
  Camera,
  Compass,
  Disc3,
  Gamepad,
  LogIn,
  User,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ModeToggle } from "./ModeToggle";

const PUBLIC_NAV_ITEMS = [
  { href: "/sobre", label: "Sobre", icon: User },
  { href: "/treinos", label: "Treinos", icon: Activity },
  { href: "/viagens", label: "Viagens", icon: Compass },
  { href: "/fotos", label: "Fotos", icon: Camera },
  { href: "/games", label: "Jogos", icon: Gamepad },
];

export interface NowPlayingTrack {
  title: string;
  artist: string;
  album?: string;
  isPlaying: boolean;
  songUrl?: string;
}

interface PublicFooterProps {
  isLoggedIn?: boolean;
  currentTrack?: NowPlayingTrack | null;
}

export function PublicFooter({
  isLoggedIn = false,
  currentTrack,
}: PublicFooterProps) {
  const pathname = usePathname();

  const authItem = isLoggedIn
    ? { href: "/admin/carteira", label: "Carteira", icon: Wallet }
    : { href: "/login", label: "Login", icon: LogIn };

  const navItems = [...PUBLIC_NAV_ITEMS, authItem];

  const trackLabel = currentTrack?.title
    ? `${currentTrack.title} — ${currentTrack.artist}`
    : "Nenhuma música tocando agora";

  const statusText = currentTrack?.isPlaying
    ? `Ouvindo agora: ${trackLabel}`
    : currentTrack?.title
      ? `Última ouvida: ${trackLabel}`
      : trackLabel;

  const marqueeContent = (
    <div className="animate-marquee text-xs font-medium tracking-wide whitespace-nowrap">
      <span className="pr-8">{trackLabel}</span>
      <span className="pr-8" aria-hidden="true">
        {trackLabel}
      </span>
    </div>
  );

  return (
    <footer className="relative z-40 border-x border-b border-border bg-background pt-6 pb-20">
      {/* Colunas temáticas do footer */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          {/* Coluna 1: Navegação principal */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-subtle-foreground">
              Navegação
            </h3>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  aria-label={item.label}
                  className={`flex items-center gap-2 text-sm transition-colors ${
                    isActive
                      ? "text-brand-blue"
                      : "text-subtle-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="size-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Coluna 2: Tema / Aparência */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-subtle-foreground">
              Aparência
            </h3>
            <div className="flex items-center gap-2">
              <ModeToggle />
            </div>
          </div>

          {/* Coluna 3: Ouvindo agora (Spotify) */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-subtle-foreground">
              Ouvindo agora
            </h3>
            {currentTrack ? (
              <div className="flex items-center gap-2 min-w-0">
                {currentTrack?.isPlaying ? (
                  <span className="inline-flex items-end gap-0.5 h-3 shrink-0">
                    <span className="w-0.5 h-2 bg-emerald-500 animate-pulse" />
                    <span className="w-0.5 h-3 bg-emerald-500 animate-pulse [animation-delay:150ms]" />
                    <span className="w-0.5 h-1.5 bg-emerald-500 animate-pulse [animation-delay:300ms]" />
                  </span>
                ) : (
                  <Disc3 className="size-4 shrink-0 text-subtle-foreground" />
                )}
                <div
                  className="w-40 sm:w-52 overflow-hidden relative [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
                  title={statusText}
                >
                  {currentTrack?.songUrl ? (
                    <Link
                      href={currentTrack.songUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${statusText} (abrir no Spotify)`}
                      className="block transition-colors hover:text-foreground"
                    >
                      {marqueeContent}
                    </Link>
                  ) : (
                    marqueeContent
                  )}
                </div>
              </div>
            ) : (
              <p className="text-xs text-subtle-foreground">
                Nenhuma música tocando agora
              </p>
            )}
          </div>

          {/* Coluna 4: Redes sociais */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-subtle-foreground">
              Redes sociais
            </h3>
            <p className="text-xs text-muted-foreground">
              Acompanhe meus canais:
            </p>
            <div className="flex flex-wrap gap-2 mt-2">
              <a
                href="https://github.com/twobanks"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-border bg-surface-1 text-muted-foreground hover:bg-surface-2 hover:text-foreground transition-colors"
                aria-label="GitHub"
              >
                <svg className="size-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-2.323-1.435-2.323-1.435-.397-.965-.972-1.217-.972-1.217-.795-.542.059-.532.059-.532.878.064 1.34.902 1.34.902 1.118 1.338 2.04 2.237 2.04 2.237 1.485 3.324 5.08 2.367 6.326 1.794-.907 3.45-1.468 5.14-2.227-1.18-1.42-2.85-1.79-4.32-2.01-3.52-.61-7.17-1.48-7.17-6.58 0-1.45.51-2.63 1.36-3.56-.13-.33-.58-1.71.11-3.57 0 0 1.1-.28 3.6 1.34 1.04-.23 2.16-.35 3.28-.33 1.12.02 2.24.1 3.28.33 2.5-1.61 3.6-1.34 3.6-1.34.69 1.86.24 3.24.11 3.57.85.93 1.36 2.11 1.36 3.56 0 5.1-3.65 5.97-7.18 6.58.56.45.98 1.26.98 2.23 0 1.61-.01 2.9-.01 3.29 0 .32.22.69.82.58 4.77-1.59 8.2-6.08 8.2-11.385 0-6.673-5.37-12-12-12"/>
                </svg>
              </a>
              <a
                href="https://www.instagram.com/twobanks/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-border bg-surface-1 text-muted-foreground hover:bg-surface-2 hover:text-foreground transition-colors"
                aria-label="Instagram"
              >
                <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a
                href="https://open.spotify.com/user/twobanks"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-border bg-surface-1 text-muted-foreground hover:bg-surface-2 hover:text-foreground transition-colors"
                aria-label="Spotify"
              >
                <svg className="size-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 1.5A10.5 10.5 0 1 0 22.5 12 10.5 10.5 0 0 0 12 1.5Zm4.82 15.14a.65.65 0 0 1-.9.22c-2.46-1.5-5.56-1.84-9.21-1a.65.65 0 1 1-.29-1.27c4-.91 7.42-.52 10.18 1.16a.65.65 0 0 1 .22.89Zm1.28-2.86a.82.82 0 0 1-1.12.27c-2.82-1.73-7.12-2.23-10.45-1.22a.82.82 0 1 1-.48-1.56c3.8-1.15 8.54-.59 11.78 1.4a.82.82 0 0 1 .27 1.11Zm.11-2.98C14.83 8.79 9.25 8.6 6.02 9.58a.98.98 0 1 1-.57-1.88c3.71-1.12 9.87-.91 13.76 1.4a.98.98 0 0 1-1 1.7Z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Linha separadora */}
        <div className="border-t border-border mt-8 mb-6" />

        {/* Rodapé institucional */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Thiago Gonçalves Soares — twobanks.wtf</p>
          <p className="text-subtle-foreground">where i register my randomness 🛸</p>
        </div>
      </div>
    </footer>
  );
}
