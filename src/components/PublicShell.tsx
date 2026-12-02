// components/PublicShell.tsx
"use client";

import { FloatingDock } from "@/components/FloatingDock";
import { NowPlayingTrack, PublicFooter } from "@/components/PublicFooter";
import { PublicHeader } from "@/components/PublicHeader";
import { usePathname } from "next/navigation";

interface PublicShellProps {
  children: React.ReactNode;
  isLoggedIn?: boolean;
  currentTrack?: NowPlayingTrack | null;
  pageTitle?: string;
}

export function PublicShell({
  children,
  isLoggedIn = false,
  currentTrack,
  pageTitle,
}: PublicShellProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <div
      className={
        isHome
          ? "h-dvh overflow-hidden flex flex-col bg-background text-foreground"
          : "min-h-screen flex flex-col bg-background text-foreground"
      }
    >
      {!isHome && <PublicHeader />}

      <main
        className={
          isHome
            ? "flex-1 flex flex-col items-center justify-center overflow-hidden px-4"
            : "flex-1 pb-20 pt-38 sm:pt-46"
        }
      >
        {pageTitle && !isHome && (
          <h1 className="max-w-5xl mx-auto px-4 sm:px-6 text-3xl sm:text-4xl font-bold tracking-tight text-foreground mb-8">
            {pageTitle}
          </h1>
        )}
        {children}
      </main>

      <PublicFooter isLoggedIn={isLoggedIn} currentTrack={currentTrack} />
      <FloatingDock isAuthenticated={isLoggedIn} />
    </div>
  );
}