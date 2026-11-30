"use client";

import { GameItem } from "@/actions/games";
import { GameFilterPlatform } from "@/lib/games";
import { EmptyState, StatCard } from "@/components/patterns";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Gamepad,
  Hourglass,
  RefreshCw,
  ThumbsUp,
} from "lucide-react";
import React, { useMemo, useState } from "react";

// Calculado uma única vez no nível do módulo para evitar Date.now() impuro durante o render
const TWO_WEEKS_AGO_MS = Date.now() - 14 * 24 * 60 * 60 * 1000;

const PUBLIC_TABS: {
  key: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: "all", label: "Todos", icon: Gamepad },
  { key: "recent", label: "Jogados Recentemente", icon: Hourglass },
  { key: "mostPlayed", label: "Mais Jogados", icon: ThumbsUp },
  { key: "neverPlayed", label: "Nunca Jogados", icon: RefreshCw },
];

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

function storeUrl(game: GameItem): string {
  if (game.platform === "psn") {
    return `https://store.playstation.com/en-us/search/${encodeURIComponent(game.title)}`;
  }
  return `https://store.steampowered.com/app/${game.externalId}/`;
}

function formatPlaytimeDecimal(minutes: number): string {
  if (minutes <= 0) return "0 min";
  const h = minutes / 60;
  if (h >= 1) {
    return `${h.toLocaleString("pt-BR", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })} h`;
  }
  return `${Math.round(minutes)} min`;
}

export default function GamesView({ initialData }: GamesViewProps) {
  const [tab, setTab] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState<GameFilterPlatform>("all");
  const [games] = useState<GameItem[]>(initialData.items);

  const filtered = useMemo(() => {
    const result = games.filter((g) => {
      const matchSearch =
        !search ||
        g.title.toLowerCase().includes(search.toLowerCase());
      const matchPlatform =
        platformFilter === "all" || g.platform === platformFilter;
      if (!matchPlatform) return false;
      if (tab === "all") return matchSearch;
      if (tab === "recent") return matchSearch && Boolean(g.lastPlayedAt);
      if (tab === "mostPlayed") return matchSearch && g.playtimeMinutes > 0;
      if (tab === "neverPlayed")
        return matchSearch && g.playtimeMinutes === 0 && !g.lastPlayedAt;
      return matchSearch;
    });
    result.sort(
      (a, b) => b.playtimeMinutes - a.playtimeMinutes ||
        (a.title || "").localeCompare(b.title || "")
    );
    return result;
  }, [games, tab, search, platformFilter]);

  const kpis = useMemo(() => {
    const totalGames = games.length;
    const totalPlaytimeMinutes = games.reduce(
      (sum, g) => sum + g.playtimeMinutes,
      0
    );
    const recentGamesCount = games.filter(
      (g) =>
        g.lastPlayedAt &&
        new Date(g.lastPlayedAt).getTime() >= TWO_WEEKS_AGO_MS
    ).length;
    const topGame = games.reduce(
      (prev, cur) =>
        cur.playtimeMinutes > (prev?.playtimeMinutes ?? 0) ? cur : prev,
      null as GameItem | null
    );
    return {
      totalGames,
      totalPlaytimeMinutes,
      totalPlaytimeHours: totalPlaytimeMinutes / 60,
      recentGamesCount,
      topGame,
    };
  }, [games]);

  return (
    <div className="w-full space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          label="Total de jogos"
          value={kpis.totalGames}
          icon={Gamepad}
        />
        <StatCard
          label="Horas totais jogadas"
          value={formatPlaytimeDecimal(kpis.totalPlaytimeMinutes)}
          icon={Hourglass}
        />
        <StatCard
          label="Jogados nas últimas 2 semanas"
          value={kpis.recentGamesCount}
          icon={Hourglass}
        />
        <StatCard
          label="Top jogo mais jogado"
          value={kpis.topGame?.title ?? "—"}
          icon={ThumbsUp}
          className={kpis.topGame ? "" : "opacity-50"}
        />
      </div>

      {games.length === 0 ? (
        <EmptyState
          icon={Gamepad}
          title="Biblioteca de jogos vazia"
          description={
            "Sincronize a Steam e/ou a PlayStation Network para importar sua biblioteca. Acesse o painel administrativo em /admin/games e clique em Sincronizar Steam ou Sincronizar PSN."
          }
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <Tabs defaultValue="all" onValueChange={setTab}>
                <TabsList className="inline-flex w-auto max-w-full flex-wrap h-auto gap-2">
                  {PUBLIC_TABS.map((t) => {
                    const Icon = t.icon;
                    const isActive = tab === t.key;
                    return (
                      <TabsTrigger
                        key={t.key}
                        value={t.key}
                        className={`px-3 py-2 text-sm font-medium border border-transparent whitespace-nowrap transition-colors cursor-pointer ${isActive
                          ? "bg-surface-2 text-foreground shadow-sm"
                          : "text-muted-foreground hover:bg-surface-2"}`}
                      >
                        <Icon className="size-4 shrink-0 mr-1" />
                        {t.label}
                      </TabsTrigger>
                    );
                  })}
                </TabsList>
              </Tabs>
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
                  {PLATFORM_FILTERS.map((f) => (
                    <SelectItem key={f.value} value={f.value}>
                      {f.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="relative min-w-[200px]">
              <input
                type="text"
                placeholder="Buscar por nome…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-sm rounded-lg border border-border bg-surface-1 text-foreground focus:border-brand-blue focus:ring-1 focus:ring-brand-blue/50 placeholder:text-muted-foreground/50"
              />
            </div>
          </div>

          <div className="divide-y divide-border rounded-xl border bg-surface-1 overflow-hidden">
            {filtered.length === 0 ? (
              <div className="p-8 text-center text-subtle-foreground">
                Nenhum jogo encontrado com estes filtros.
              </div>
            ) : (
              filtered.map((g) => (
                <a
                  key={g.id}
                  href={storeUrl(g)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-4 px-4 py-3.5 hover:bg-surface-2/60 transition-colors border-b border-border/50 last:border-0"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {g.iconUrl || g.coverUrl ? (
                      <img
                        src={g.iconUrl || g.coverUrl!}
                        alt={g.title}
                        className="h-10 w-14 object-cover rounded-lg border border-border shrink-0"
                      />
                    ) : (
                      <div className="h-10 w-14 rounded-lg border border-border bg-surface-1 flex items-center justify-center text-[10px] text-muted-foreground shrink-0">
                        ?
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-medium text-sm text-foreground truncate transition-colors group-hover:text-brand-blue">
                        {g.title}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {g.platform === "steam" ? "Steam" : g.platform.toUpperCase()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 text-xs sm:text-sm tabular-nums">
                    <span className="font-semibold text-foreground w-20 text-right">
                      {formatPlaytime(g.playtimeMinutes)}
                    </span>
                    {g.lastPlayedAt ? (
                      <span className="text-muted-foreground w-24 text-right">
                        {new Date(g.lastPlayedAt).toLocaleDateString("pt-BR")}
                      </span>
                    ) : (
                      <span className="text-muted-foreground w-24 text-right">—</span>
                    )}
                  </div>
                </a>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
