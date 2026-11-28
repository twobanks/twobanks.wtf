"use client";

import { useState, useTransition } from "react";
import { fetchGames, GamesResult, GamePlatform } from "@/actions/games";
import { GamesSummary } from "./GamesSummary";
import { GamesFilters } from "./GamesFilters";
import { GameCard } from "./GameCard";
import { EmptyGamesState } from "./EmptyGamesState";
import { Card } from "@/components/ui/card";
import { Plus, AlertCircle } from "lucide-react";

export interface GamesViewProps {
  initialData: GamesResult;
}

export function GamesView({ initialData }: GamesViewProps) {
  const [data, setData] = useState<GamesResult>(initialData);
  const [platform, setPlatform] = useState<GamePlatform>("all");
  const [search, setSearch] = useState("");
  const [, startTransition] = useTransition();
  const [refreshing, setRefreshing] = useState(false);

  const handleFiltersChange = (next: { platform?: GamePlatform; search?: string }) => {
    setPlatform(next.platform ?? "all");
    setSearch(next.search ?? "");
    startTransition(async () => {
      const result = await fetchGames({
        userId: "public",
        platform: next.platform ?? "all",
        search: next.search,
      });
      setData(result);
    });
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    startTransition(async () => {
      await fetchGames({ userId: "public", platform, search });
      setRefreshing(false);
    });
  };

  const hasGames = data.items.length > 0;
  const missingSteam =
    data.syncState.steam?.status === "missing_credentials" ||
    data.syncState.steam == null;
  const missingPsn =
    data.syncState.psn?.status === "missing_credentials" ||
    data.syncState.psn == null;

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Minha Biblioteca
          </h1>
          <p className="text-sm text-muted-foreground">
            Jogos da Steam e PlayStation Network
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-surface-1 text-sm font-medium text-muted-foreground hover:bg-surface-2 disabled:opacity-50 disabled:pointer-events-none transition-colors"
        >
          {refreshing ? (
            <Plus className="size-4 animate-spin" />
          ) : (
            <Plus className="size-4" />
          )}
          Atualizar
        </button>
      </div>

      <GamesSummary
        totalGames={data.totalCount}
        totalPlaytimeMinutes={data.totalPlaytimeMinutes}
        byPlatform={data.byPlatform}
      />

      <GamesFilters
        platform={platform}
        search={search}
        onChange={handleFiltersChange}
      />

      {!hasGames ? (
        <EmptyGamesState missingSteam={missingSteam} missingPsn={missingPsn} />
      ) : (
        <div
          role="list"
          aria-label="Jogos da biblioteca"
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          {data.items.map((game) => (
            <article key={game.id} role="listitem">
              <GameCard game={game} />
            </article>
          ))}
        </div>
      )}

      {Object.entries(data.syncState).some(
        ([, state]) => state?.status === "error",
      ) && (
        <Card className="border-destructive/20">
          <div className="p-4 flex items-start gap-3">
            <AlertCircle className="size-4 text-destructive shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="text-destructive font-medium">Algumas plataformas falharam ao sincronizar.</p>
              <p className="text-xs text-muted-foreground mt-1">
                Verifique se os tokens estão válidos (ex.: NPSSO da PSN expira e precisa de renovação manual).
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
