"use client";

import {
  fetchGames,
  fetchGamesKpis,
  syncGamesFromSteam,
  syncGamesFromPsn,
} from "@/actions/games";
import { GameItem } from "@/actions/games";
import { GameFilterPlatform } from "@/lib/games";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertCircle,
  ArrowRight,
  Gamepad,
  Hourglass,
  RefreshCw,
  Search,
  ThumbsUp,
} from "lucide-react";
import React, { useCallback, useMemo, useState } from "react";

// Calculado uma única vez no nível do módulo para evitar Date.now() impuro durante o render
const TWO_WEEKS_AGO_MS = Date.now() - 14 * 24 * 60 * 60 * 1000;

const ADMIN_TABS: { key: string; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "all", label: "Todos", icon: Gamepad },
  { key: "recent", label: "Jogados Recentemente", icon: Hourglass },
  { key: "mostPlayed", label: "Mais Jogados", icon: ThumbsUp },
  { key: "neverPlayed", label: "Nunca Jogados", icon: ArrowRight },
];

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
    recentGamesCount: number;
    topGame: GameItem | null;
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
  const [tab, setTab] = useState<string>("all");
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
    recentGamesCount: number;
    topGame: GameItem | null;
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

  const countsByTab = useMemo(() => {
    const c: Record<string, number> = { all: games.length };
    let recent = 0;
    let mostPlayed = 0;
    let neverPlayed = 0;
    for (const g of games) {
      if (g.playtimeMinutes > 0) mostPlayed++;
      if (
        g.lastPlayedAt &&
        new Date(g.lastPlayedAt).getTime() >= TWO_WEEKS_AGO_MS
      )
        recent++;
      if (g.playtimeMinutes === 0 && !g.lastPlayedAt) neverPlayed++;
    }
    c.recent = recent;
    c.mostPlayed = mostPlayed;
    c.neverPlayed = neverPlayed;
    return c;
  }, [games]);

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

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
            Horas totais
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">
            {kpis.totalPlaytimeHours.toLocaleString("pt-BR", {
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            })} h
          </p>
        </div>
        <div className="p-4 rounded-xl border bg-surface-1 border-border">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Jogados (2 semanas)
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">
            {kpis.recentGamesCount}
          </p>
        </div>
        <div className="p-4 rounded-xl border bg-surface-1 border-border">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Top jogo
          </p>
          <p className="mt-1 text-sm font-bold tabular-nums text-foreground truncate">
            {kpis.topGame?.title ?? "—"}
          </p>
          {kpis.topGame && (
            <p className="text-[10px] text-muted-foreground">
              {formatPlaytime(kpis.topGame.playtimeMinutes)}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <Tabs defaultValue="all" onValueChange={setTab}>
            <TabsList className="inline-flex w-auto max-w-full flex-wrap h-auto gap-2">
              {ADMIN_TABS.map((t) => {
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
                    {t.label} ({countsByTab[t.key] ?? 0})
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </Tabs>
        </div>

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
              {PLATFORM_FILTERS.map((f) => (
                <SelectItem key={f.value} value={f.value}>
                  {f.label}
                </SelectItem>
              ))}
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
                <TableHead className="w-16">Capa</TableHead>
                <TableHead>Jogo</TableHead>
                <TableHead className="w-20">Plataforma</TableHead>
                <TableHead className="w-32 text-right">Tempo jogado</TableHead>
                <TableHead className="w-32">Última sessão</TableHead>
                <TableHead className="w-24 text-right">Troféus</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((g) => (
                <TableRow key={g.id}>
                  <TableCell className="w-16">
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
                  <TableCell className="w-20">
                    <Badge variant="outline" className="text-xs w-full">
                      {g.platform === "steam" ? "Steam" : g.platform.toUpperCase()}
                    </Badge>
                  </TableCell>
                  <TableCell className="w-32 text-right text-sm font-medium tabular-nums text-foreground">
                    {formatPlaytime(g.playtimeMinutes)}
                  </TableCell>
                  <TableCell className="w-32 text-sm text-muted-foreground">
                    {g.lastPlayedAt ? new Date(g.lastPlayedAt).toLocaleDateString("pt-BR") : "—"}
                  </TableCell>
                  <TableCell className="w-24 text-right text-xs tabular-nums">
                    {g.trophiesTotal ? `${g.trophiesEarned ?? 0}/${g.trophiesTotal}` : "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}


