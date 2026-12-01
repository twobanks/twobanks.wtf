"use client";

import Link from "next/link";
import { LogoTwoBanks } from "./twobanks";

export type { NowPlayingTrack } from "./PublicFooter";

export function PublicHeader() {
  return (
    <header className="fixed top-0 inset-x-0 z-50 w-full bg-background border-b border-border">
      <div className="max-w-5xl mx-auto h-28 sm:h-36 px-4 sm:px-6 flex items-center justify-center gap-4">
        {/* Marca centralizada */}
        <Link
          href="/"
          className="shrink-0 flex items-center hover:opacity-85 transition-opacity"
          aria-label="Voltar para a página inicial"
        >
          <LogoTwoBanks className="w-36 sm:w-48 h-auto" />
        </Link>
      </div>
    </header>
  );
}