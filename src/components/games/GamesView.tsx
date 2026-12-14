"use client";

import { GameItem } from "@/actions/games";
import { GameFilterPlatform, getStoreUrl } from "@/lib/games";
import { getPlatformIcon } from "@/lib/platform-icons";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatCard } from "@/components/patterns";
import { AlertCircle, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { formatLifeTimeLine } from "@/lib/life-time";
import React, { useMemo, useState } from "react";

const PLATFORM_FILTERS: { value: GameFilterPlatform; label: string }[] = [
  { value: "all", label: "Todas" },
  { value: "steam", label: "Steam" },
  { value: "psn", label: "PSN" },
];

const PAGE_SIZE = 10;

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

function TopGameCard({
  platform,
  game,
}: {
  platform: "steam" | "psn";
  game: GameItem | null;
}) {
  const info = getPlatformIcon(platform);
  return (
    <div className="p-4 rounded-xl border bg-surface-1 border-border flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <info.icon className="size-4" />
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Jogo mais jogado — {info.label}
        </span>
      </div>
      {game ? (
        <>
          <p className="text-sm font-medium text-foreground truncate">
            {game.title}
          </p>
          <p className="text-xs text-muted-foreground tabular-nums">
            {formatPlaytime(game.playtimeMinutes)}
          </p>
        </>
      ) : (
        <p className="text-xs text-muted-foreground">—</p>
      )}
    </div>
  );
}

export default function GamesView({ initialData }: GamesViewProps) {
  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState<GameFilterPlatform>("all");
  const [page, setPage] = useState(1);
  const [games] = useState<GameItem[]>(initialData.items);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handlePlatformChange = (value: GameFilterPlatform | null) => {
    if (value !== null) {
      setPlatformFilter(value);
      setPage(1);
    }
  };

  const gamesByPlatform = useMemo(() => {
    return games.filter((g) => platformFilter === "all" || g.platform === platformFilter);
  }, [games, platformFilter]);

  const totalGames = gamesByPlatform.length;
  const totalPlaytimeMinutes = gamesByPlatform.reduce(
    (sum, g) => sum + g.playtimeMinutes,
    0
  );
  const totalPlaytimeHours = totalPlaytimeMinutes / 60;

  const topGameByPlatform = useMemo(() => {
    const result: Record<string, GameItem | null> = {};
    for (const platform of ["steam", "psn"] as const) {
      const platformGames = games.filter((g) => g.platform === platform);
      result[platform] =
        platformGames.length > 0
          ? platformGames.reduce(
              (prev, cur) =>
                cur.playtimeMinutes > prev.playtimeMinutes ? cur : prev
            )
          : null;
    }
    return result;
  }, [games]);

  const filtered = useMemo(() => {
    return gamesByPlatform.filter((g) => {
      const matchSearch =
        !search || g.title.toLowerCase().includes(search.toLowerCase());
      return matchSearch;
    });
  }, [gamesByPlatform, search]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      if (b.playtimeMinutes !== a.playtimeMinutes) {
        return b.playtimeMinutes - a.playtimeMinutes;
      }
      return a.title.localeCompare(b.title);
    });
  }, [filtered]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));

  const paginated = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const startItem = sorted.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(page * PAGE_SIZE, sorted.length);

  return (
    <div className="w-full space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <StatCard
          label="Total de jogos"
          value={totalGames}
          surface={1}
        />
        <StatCard
          label="Tempo total acumulado"
          value={`${totalPlaytimeHours.toLocaleString("pt-BR", {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
          })} h`}
          surface={1}
        />
      </div>

      <div className="px-4 md:px-0">
        <p className="text-xs text-muted-foreground tabular-nums">
          {formatLifeTimeLine(totalPlaytimeMinutes)}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TopGameCard platform="steam" game={topGameByPlatform.steam} />
        <TopGameCard platform="psn" game={topGameByPlatform.psn} />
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
                onChange={(e) => handleSearchChange(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-sm rounded-lg border border-border bg-surface-1 text-foreground focus:border-brand-blue focus:ring-1 focus:ring-brand-blue/50 placeholder:text-muted-foreground/50"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Plataforma:</span>
              <Select
                value={platformFilter}
                onValueChange={handlePlatformChange}
              >
                <SelectTrigger className="w-[110px]">
                  <SelectValue className="w-full">
                    {platformFilter === "all"
                      ? "Todas"
                      : PLATFORM_FILTERS.find((f) => f.value === platformFilter)?.label}
                  </SelectValue>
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

          <div className="divide-y divide-border border-t border-b border-border bg-background overflow-hidden">
            {sorted.length === 0 ? (
              <div className="p-8 text-center text-subtle-foreground">
                Nenhum jogo encontrado com estes filtros.
              </div>
            ) : (
              <>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left pb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Nome do Jogo
                      </th>
                      <th className="text-left pb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground w-24 whitespace-nowrap">
                        Plataforma
                      </th>
                      <th className="text-right pb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground w-32 whitespace-nowrap">
                        Tempo Jogado
                      </th>
                      <th className="text-right pb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground w-24 whitespace-nowrap">
                        Troféus
                      </th>
                      <th className="text-right pb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground w-20 whitespace-nowrap">
                        Link
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {paginated.map((g) => {
                      const PlatformIcon = getPlatformIcon(g.platform).icon;
                      const storeUrl = getStoreUrl(g);
                      return (
                        <tr key={g.id} className="hover:bg-surface-2/60 transition-colors">
                          <td className="py-3 px-4 font-medium text-foreground max-w-xs">
                            <div className="flex items-center gap-2 min-w-0">
                              <PlatformIcon className="size-4 shrink-0" />
                              <span className="truncate">{g.title}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 w-24 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <PlatformIcon className="size-4" />
                              <span className="text-xs font-medium text-foreground">
                                {getPlatformIcon(g.platform).label}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right text-sm font-medium tabular-nums text-foreground w-32 whitespace-nowrap">
                            {formatPlaytime(g.playtimeMinutes)}
                          </td>
                          <td className="py-3 px-4 text-right text-xs tabular-nums w-24 whitespace-nowrap">
                            {g.trophiesTotal
                              ? `${g.trophiesEarned ?? 0}/${g.trophiesTotal}`
                              : "—"}
                          </td>
                          <td className="py-3 px-4 text-right w-20 whitespace-nowrap">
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

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 text-xs text-muted-foreground">
                  <p className="tabular-nums">
                    Mostrando{" "}
                    <span className="font-semibold text-foreground">
                      {startItem}–{endItem}
                    </span>{" "}
                    de{" "}
                    <span className="font-semibold text-foreground">
                      {sorted.length}
                    </span>{" "}
                    jogos
                  </p>

                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage(page - 1)}
                      className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface-1 px-3 py-1.5 font-medium text-muted-foreground hover:bg-surface-2 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                    >
                      <ChevronLeft className="size-3.5 text-subtle-foreground" />
                      Anterior
                    </button>

                    <span className="px-2 font-medium tabular-nums text-subtle-foreground">
                      Página {page} de {totalPages}
                    </span>

                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => setPage(page + 1)}
                      className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface-1 px-3 py-1.5 font-medium text-muted-foreground hover:bg-surface-2 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                    >
                      Próxima
                      <ChevronRight className="size-3.5 text-subtle-foreground" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
