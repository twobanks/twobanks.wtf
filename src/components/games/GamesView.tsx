"use client";

import { GameItem } from "@/actions/games";
import { GameFilterPlatform, getStoreUrl } from "@/lib/games";
import { getPlatformIcon } from "@/lib/platform-icons";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertCircle, Search } from "lucide-react";
import React, { useMemo, useState } from "react";

const PLATFORM_FILTERS: { value: GameFilterPlatform; label: string }[] = [
  { value: "all", label: "Todas" },
  { value: "steam", label: "Steam" },
  { value: "psn", label: "PSN" },
];

interface GamesViewProps {
  initialData: {
    items: GameItem[];
    totalCount: number;
    byPlatform: Record<string, number>;
    totalPlaytimeMinutes: number;
    syncState: Record<string, { status: string; message?: string } | null>;
  };
}

function formatPlaytime(minutes: number): string {
  if (minutes <= 0) return "0 min";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h > 0) {
    return m > 0 ? `${h} h ${m} min` : `${h} h`;
  }
  return `${m} min`;
}

export default function GamesView({ initialData }: GamesViewProps) {
  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState<GameFilterPlatform>("all");
  const [games] = useState<GameItem[]>(initialData.items);

  const filtered = useMemo(() => {
    return games.filter((g) => {
      const matchSearch =
        !search ||
        g.title.toLowerCase().includes(search.toLowerCase());
      const matchPlatform =
        platformFilter === "all" || g.platform === platformFilter;
      return matchPlatform && matchSearch;
    });
  }, [games, search, platformFilter]);

  const totalGames = games.length;
  const totalPlaytimeMinutes = games.reduce(
    (sum, g) => sum + g.playtimeMinutes,
    0
  );
  const totalPlaytimeHours = totalPlaytimeMinutes / 60;

  return (
    <div className="w-full space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl border bg-surface-1 border-border">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Total de jogos
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">
            {totalGames}
          </p>
        </div>
        <div className="p-4 rounded-xl border bg-surface-1 border-border">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Tempo total acumulado
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">
            {totalPlaytimeHours.toLocaleString("pt-BR", {
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            })} h
          </p>
        </div>
      </div>

      {games.length === 0 ? (
        <div className="p-8 text-center text-subtle-foreground">
          <AlertCircle className="size-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">
            Biblioteca de jogos vazia
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            Sincronize a Steam e/ou a PlayStation Network para importar sua
            biblioteca. Acesse o painel administrativo em /admin/games e clique
            em Sincronizar Steam ou Sincronizar PSN.
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative min-w-[200px]">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Buscar por nome…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-sm rounded-lg border border-border bg-surface-1 text-foreground focus:border-brand-blue focus:ring-1 focus:ring-brand-blue/50 placeholder:text-muted-foreground/50"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Plataforma:</span>
              <Select
                value={platformFilter}
                onValueChange={(value) => {
                  if (value !== null) {
                    setPlatformFilter(value as GameFilterPlatform);
                  }
                }}
              >
                <SelectTrigger className="w-[110px]">
                  <SelectValue placeholder="Todas" />
                </SelectTrigger>
                <SelectContent>
                  {PLATFORM_FILTERS.map((f) => {
                    const PlatformIcon = getPlatformIcon(f.value).icon;
                    return (
                      <SelectItem key={f.value} value={f.value}>
                        <div className="flex items-center gap-2 w-full">
                          <PlatformIcon className="size-4" />
                          {f.label}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="rounded-xl border bg-card border-border overflow-hidden">
            {filtered.length === 0 ? (
              <div className="p-8 text-center text-subtle-foreground">
                Nenhum jogo encontrado com estes filtros.
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left pb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Nome do Jogo
                    </th>
                    <th className="text-left pb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground w-24">
                      Plataforma
                    </th>
                    <th className="text-right pb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground w-32">
                      Tempo Jogado
                    </th>
                    <th className="text-right pb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground w-24">
                      Troféus
                    </th>
                    <th className="text-right pb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground w-20">
                      Link
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {filtered.map((g) => {
                    const PlatformIcon = getPlatformIcon(g.platform).icon;
                    const storeUrl = getStoreUrl(g);
                    return (
                      <tr key={g.id} className="hover:bg-surface-2/60 transition-colors">
                        <td className="py-3 px-4 font-medium text-foreground truncate max-w-xs">
                          {g.title}
                        </td>
                        <td className="py-3 px-4 flex items-center gap-2 w-24">
                          <PlatformIcon className="size-4" />
                          <span className="text-xs font-medium text-foreground">
                            {getPlatformIcon(g.platform).label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right text-sm font-medium tabular-nums text-foreground w-32">
                          {formatPlaytime(g.playtimeMinutes)}
                        </td>
                        <td className="py-3 px-4 text-right text-xs tabular-nums w-24">
                          {g.trophiesTotal
                            ? `${g.trophiesEarned ?? 0}/${g.trophiesTotal}`
                            : "—"}
                        </td>
                        <td className="py-3 px-4 text-right w-20">
                          <a
                            href={storeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-muted-foreground hover:text-brand-blue underline underline-offset-4"
                          >
                            Abrir loja
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}
