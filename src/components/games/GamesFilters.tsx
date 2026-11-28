"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

type PlatformFilter = "all" | "steam" | "psn";

export interface GamesFiltersProps {
  platform: PlatformFilter;
  search: string;
  onChange: (next: { platform?: PlatformFilter; search?: string }) => void;
}

const PLATFORM_OPTIONS: { key: PlatformFilter; label: string }[] = [
  { key: "all", label: "Todas" },
  { key: "steam", label: "Steam" },
  { key: "psn", label: "PSN" },
];

export function GamesFilters({
  platform,
  search,
  onChange,
}: GamesFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handlePlatformChange = useCallback(
    (next: PlatformFilter) => {
      const params = new URLSearchParams(searchParams.toString());
      if (next === "all") {
        params.delete("platform");
      } else {
        params.set("platform", next);
      }
      router.push(`/games?${params.toString()}`);
      onChange({ platform: next });
    },
    [router, searchParams, onChange],
  );

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set("search", value);
      } else {
        params.delete("search");
      }
      router.push(`/games?${params.toString()}`);
      onChange({ search: value });
    },
    [router, searchParams, onChange],
  );

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div role="group" aria-label="Filtrar por plataforma" className="inline-flex items-center p-1 rounded-xl bg-surface-1 border border-border">
        {PLATFORM_OPTIONS.map((opt) => {
          const isActive = platform === opt.key;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => handlePlatformChange(opt.key)}
              aria-pressed={isActive}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? "bg-surface-2 text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <div className="relative w-full sm:w-auto max-w-md">
        <input
          type="search"
          placeholder="Buscar jogo…"
          defaultValue={search}
          onChange={handleSearchChange}
          className="w-full bg-surface-2 border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
          aria-label="Buscar jogo"
        />
      </div>
    </div>
  );
}
