"use client";

import {
  fetchGames,
  fetchGamesKpis,
  syncGamesFromSteam,
  syncGamesFromPsn,
} from "@/actions/games";
import { GameItem } from "@/actions/games";
import { GameFilterPlatform, getStoreUrl } from "@/lib/games";
import { getPlatformIcon } from "@/lib/platform-icons";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatCard } from "@/components/patterns";
import { AlertCircle, ChevronLeft, ChevronRight, RefreshCw, Search } from "lucide-react";
import { formatLifeTimeLine } from "@/lib/life-time";
import React, { useCallback, useMemo, useState } from "react";

const PLATFORM_FILTERS: { value: GameFilterPlatform; label: string }[] = [
  { value: "all", label: "Todas" },
  { value: "steam", label: "Steam" },
  { value: "psn", label: "PSN" },
];

const PAGE_SIZE = 10;

interface GamesAdminClientProps {
  initialGames: GameItem[];
  initialKpis: {
    totalGames: number;
    totalPlaytimeMinutes: number;
    totalPlaytimeHours: number;
  };
  userId: string;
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

export default function GamesAdminClient({
  initialGames,
  initialKpis,
  userId,
}: GamesAdminClientProps) {
  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState<GameFilterPlatform>("all");
  const [isSyncingSteam, setIsSyncingSteam] = useState(false);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handlePlatformChange = (value: GameFilterPlatform | null) => {
    if (value !== null) {
      setPlatformFilter(value);
      setPage(1);
      reload();
    }
  };
  const [isSyncingPsn, setIsSyncingPsn] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<{
    message: string;
    ok: boolean;
  } | null>(null);
  const [allGames, setAllGames] = useState<GameItem[]>(initialGames);
  const [kpis, setKpis] = useState<{
    totalGames: number;
    totalPlaytimeMinutes: number;
    totalPlaytimeHours: number;
  }>(initialKpis);
  const [page, setPage] = useState(1);

  const reload = useCallback(async () => {
    const result = await fetchGames({ userId, platform: platformFilter });
    const k = await fetchGamesKpis({ userId, platform: platformFilter });
    setAllGames(result.items);
    setKpis(k);
    setPage(1);
  }, [userId, platformFilter]);

  const handleSyncSteam = async () => {
    setIsSyncingSteam(true);
    setSyncFeedback(null);
    try {
      const result = await syncGamesFromSteam();
      setSyncFeedback({ message: result.message, ok: result.ok });
      if (result.ok) await reload();
    } finally {
      setIsSyncingSteam(false);
    }
  };

  const handleSyncPsn = async () => {
    setIsSyncingPsn(true);
    setSyncFeedback(null);
    try {
      const result = await syncGamesFromPsn();
      setSyncFeedback({ message: result.message, ok: result.ok });
      if (result.ok) await reload();
    } finally {
      setIsSyncingPsn(false);
    }
  };

  const handleSyncAll = async () => {
    setIsSyncingSteam(true);
    setIsSyncingPsn(true);
    setSyncFeedback(null);
    try {
      const [steamResult, psnResult] = await Promise.all([
        syncGamesFromSteam(),
        syncGamesFromPsn(),
      ]);
      setSyncFeedback({
        message: `${steamResult.message} ${psnResult.message}`,
        ok: steamResult.ok && psnResult.ok,
      });
      await reload();
    } finally {
      setIsSyncingSteam(false);
      setIsSyncingPsn(false);
    }
  };

  // Jogos da plataforma selecionada (para a tabela e KPIs dinâmicos)
  const gamesByPlatform = useMemo(() => {
    return allGames.filter(
      (g) => platformFilter === "all" || g.platform === platformFilter
    );
  }, [allGames, platformFilter]);

  // Cards fixos de topo por plataforma (não afetados por filtro, busca ou paginação)
  const topGameByPlatform = useMemo(() => {
    const result: Record<string, GameItem | null> = {};
    for (const platform of ["steam", "psn"] as const) {
      const platformGames = allGames.filter((g) => g.platform === platform);
      result[platform] =
        platformGames.length > 0
          ? platformGames.reduce(
              (prev, cur) =>
                cur.playtimeMinutes > prev.playtimeMinutes ? cur : prev
            )
          : null;
    }
    return result;
  }, [allGames]);

  // Filtro de busca sobre os jogos da plataforma selecionada
  const filtered = useMemo(() => {
    return gamesByPlatform.filter((g) => {
      const matchSearch =
        !search || g.title.toLowerCase().includes(search.toLowerCase());
      return matchSearch;
    });
  }, [gamesByPlatform, search]);

  // Ordenação consistente: tempo jogado decrescente, depois nome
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
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Jogos
          </h1>
          <p className="text-sm text-muted-foreground">
            Biblioteca de jogos sincronizada da Steam e PlayStation Network.
            Gerencie e sincronize seus títulos.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleSyncSteam}
            disabled={isSyncingSteam}
            className="whitespace-nowrap"
          >
            <RefreshCw className="size-4 mr-2" />
            {isSyncingSteam ? "Sincronizando…" : "Sincronizar Steam"}
          </Button>
          <Button
            onClick={handleSyncPsn}
            disabled={isSyncingPsn}
            className="whitespace-nowrap"
          >
            <RefreshCw className="size-4 mr-2" />
            {isSyncingPsn ? "Sincronizando…" : "Sincronizar PSN"}
          </Button>
          <Button
            onClick={handleSyncAll}
            disabled={isSyncingSteam || isSyncingPsn}
            className="whitespace-nowrap"
          >
            <RefreshCw className="size-4 mr-2" />
            Sincronizar Tudo
          </Button>
        </div>
        {syncFeedback && (
          <div
            className={`inline-flex items-center gap-2 px-3 py-2 rounded-md border text-sm ${
              syncFeedback.ok
                ? "border-green/50 bg-green/10 text-green"
                : "border-destructive/50 bg-destructive/10 text-destructive"
            }`}
          >
            <AlertCircle
              className={`size-4 ${
                syncFeedback.ok ? "text-green" : "text-destructive"
              }`}
            />
            {syncFeedback.message}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <StatCard
          label="Total de jogos"
          value={kpis.totalGames}
          surface={1}
        />
        <StatCard
          label="Tempo total acumulado"
          value={`${kpis.totalPlaytimeHours.toLocaleString("pt-BR", {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
          })} h`}
          surface={1}
        />
      </div>

      <div className="px-4 md:px-0">
        <p className="text-xs text-muted-foreground tabular-nums">
          {formatLifeTimeLine(kpis.totalPlaytimeMinutes)}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TopGameCard platform="steam" game={topGameByPlatform.steam} />
        <TopGameCard platform="psn" game={topGameByPlatform.psn} />
      </div>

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

      {sorted.length === 0 ? (
        <div className="p-8 text-center text-subtle-foreground">
          Nenhum jogo encontrado.
        </div>
      ) : (
        <div className="rounded-xl border bg-card border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome do Jogo</TableHead>
                <TableHead className="w-24">Plataforma</TableHead>
                <TableHead className="w-32 text-right">Tempo Jogado</TableHead>
                <TableHead className="w-24 text-right">Troféus</TableHead>
                <TableHead className="w-20 text-right">Link</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginated.map((g) => {
                const PlatformIcon = getPlatformIcon(g.platform).icon;
                const storeUrl = getStoreUrl(g);
                return (
                  <TableRow key={g.id}>
                    <TableCell className="font-medium text-foreground truncate max-w-xs">
                      {g.title}
                    </TableCell>
                    <TableCell className="w-24 flex items-center gap-2">
                      <PlatformIcon className="size-4" />
                      <span className="text-xs font-medium text-foreground">
                        {getPlatformIcon(g.platform).label}
                      </span>
                    </TableCell>
                    <TableCell className="w-32 text-right text-sm font-medium tabular-nums text-foreground">
                      {formatPlaytime(g.playtimeMinutes)}
                    </TableCell>
                    <TableCell className="w-24 text-right text-xs tabular-nums">
                      {g.trophiesTotal
                        ? `${g.trophiesEarned ?? 0}/${g.trophiesTotal}`
                        : "—"}
                    </TableCell>
                    <TableCell className="w-20 text-right">
                      <a
                        href={storeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-muted-foreground hover:text-brand-blue underline underline-offset-4"
                      >
                        Abrir loja
                      </a>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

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
        </div>
      )}
    </div>
  );
}
