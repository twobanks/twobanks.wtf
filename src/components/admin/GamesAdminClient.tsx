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
import { AlertCircle, RefreshCw, Search } from "lucide-react";
import React, { useCallback, useMemo, useState } from "react";

const PLATFORM_FILTERS: { value: GameFilterPlatform; label: string }[] = [
  { value: "all", label: "Todas" },
  { value: "steam", label: "Steam" },
  { value: "psn", label: "PSN" },
];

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

export default function GamesAdminClient({
  initialGames,
  initialKpis,
  userId,
}: GamesAdminClientProps) {
  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState<GameFilterPlatform>("all");
  const [isSyncingSteam, setIsSyncingSteam] = useState(false);
  const [isSyncingPsn, setIsSyncingPsn] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<{
    message: string;
    ok: boolean;
  } | null>(null);
  const [games, setGames] = useState<GameItem[]>(initialGames);
  const [kpis, setKpis] = useState<{
    totalGames: number;
    totalPlaytimeMinutes: number;
    totalPlaytimeHours: number;
  }>(initialKpis);

  const reload = useCallback(async () => {
    const result = await fetchGames({ userId, platform: platformFilter });
    const k = await fetchGamesKpis({ userId, platform: platformFilter });
    setGames(result.items);
    setKpis(k);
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

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Games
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
        <div className="p-4 rounded-xl border bg-surface-1 border-border">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Total de jogos
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">
            {kpis.totalGames}
          </p>
        </div>
        <div className="p-4 rounded-xl border bg-surface-1 border-border">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Tempo total acumulado
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">
            {kpis.totalPlaytimeHours.toLocaleString("pt-BR", {
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            })} h
          </p>
        </div>
      </div>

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
                reload();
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

      {filtered.length === 0 ? (
        <div className="p-8 text-center text-subtle-foreground">
          Nenhum jogo encontrado.
        </div>
      ) : (
        <div className="rounded-xl border bg-card border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-20">Capa</TableHead>
                <TableHead>Nome do Jogo</TableHead>
                <TableHead className="w-24">Plataforma</TableHead>
                <TableHead className="w-32 text-right">Tempo Jogado</TableHead>
                <TableHead className="w-24 text-right">Troféus</TableHead>
                <TableHead className="w-20 text-right">Link</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((g) => {
                const PlatformIcon = getPlatformIcon(g.platform).icon;
                const storeUrl = getStoreUrl(g);
                return (
                  <TableRow key={g.id}>
                    <TableCell className="w-20">
                      {g.iconUrl || g.coverUrl ? (
                        <img
                          src={g.iconUrl || g.coverUrl!}
                          alt={g.title}
                          className="h-10 w-14 object-cover rounded-lg border border-border"
                        />
                      ) : (
                        <div className="h-10 w-14 rounded-lg border border-border bg-surface-1 flex items-center justify-center text-[10px] text-muted-foreground">
                          ?
                        </div>
                      )}
                    </TableCell>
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
        </div>
      )}
    </div>
  );
}
