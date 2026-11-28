"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface GamesSummaryProps {
  totalGames: number;
  totalPlaytimeMinutes: number;
  byPlatform: Record<string, number>;
}

export function GamesSummary({
  totalGames,
  totalPlaytimeMinutes,
  byPlatform,
}: GamesSummaryProps) {
  const hours = (totalPlaytimeMinutes / 60).toFixed(1);
  const steamCount = byPlatform.steam || 0;
  const psnCount = byPlatform.psn || 0;

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-foreground">Total de jogos</CardTitle>
          <CardDescription className="text-xs text-muted-foreground uppercase tracking-wider">
            Biblioteca consolidada
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="text-3xl font-bold tabular-nums text-foreground">{totalGames}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-foreground">Tempo total jogado</CardTitle>
          <CardDescription className="text-xs text-muted-foreground uppercase tracking-wider">
            Steam + PSN
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="text-3xl font-bold tabular-nums text-foreground">{hours} h</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-foreground">Por plataforma</CardTitle>
          <CardDescription className="text-xs text-muted-foreground uppercase tracking-wider">
            Steam · PSN
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Steam</span>
            <span className="text-foreground tabular-nums font-medium">{steamCount}</span>
          </div>
          <div className="flex items-center justify-between text-sm mt-1">
            <span className="text-muted-foreground">PSN</span>
            <span className="text-foreground tabular-nums font-medium">{psnCount}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
