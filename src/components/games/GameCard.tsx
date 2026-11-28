"use client";

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { GameItem } from "@/actions/games";
import { Play, Trophy, Clock, ExternalLink } from "lucide-react";

export function GameCard({ game }: { game: GameItem }) {
  const hours = (game.playtimeMinutes / 60).toFixed(1);
  const isSteam = game.platform === "steam";
  const hasTrophies = game.trophiesTotal > 0;

  return (
    <Card
      className={cn(
        "group flex flex-col overflow-hidden",
        game.platform === "steam"
          ? "border-brand-blue/30 hover:border-brand-blue/60"
          : "border-warning/30 hover:border-warning/60"
      )}
    >
      {game.coverUrl && (
        <div className="relative h-36 overflow-hidden">
          <img
            src={game.coverUrl}
            alt={game.title}
            className="h-full w-full object-cover transition-transform group-hover:scale-105 duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-2 left-2 right-2 flex justify-between items-end">
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/60 text-xs font-medium text-white backdrop-blur-sm">
              {isSteam ? (
                <span className="flex items-center gap-1">
                  <Play className="size-3.5" /> {hours}h
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <Trophy className="size-3.5" />
                  {game.trophiesEarned}/{game.trophiesTotal}
                </span>
              )}
            </div>
            <button
              aria-label={`Ver ${game.title} na plataforma`}
              className="p-1.5 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
            >
              <ExternalLink className="size-3.5" />
            </button>
          </div>
        </div>
      )}
      <CardHeader className="px-4 py-3">
        <CardTitle className="text-sm font-semibold text-foreground truncate">
          {game.title}
        </CardTitle>
        <CardDescription className="text-xs text-muted-foreground truncate">
          {game.genre || (isSteam ? "Steam" : "PlayStation")}
        </CardDescription>
      </CardHeader>
      <CardContent className="px-4 py-2">
        <div className="flex items-center justify-between gap-2 text-xs">
          <Badge
            variant={isSteam ? "default" : "outline"}
            className="text-[10px] px-2 py-0.5"
          >
            {isSteam ? "Steam" : "PSN"}
          </Badge>
          {game.lastPlayedAt && (
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="size-3.5" />
              <span className="truncate">
                Último jogo:{" "}
                {game.lastPlayedAt.toLocaleDateString("pt-BR", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </span>
          )}
        </div>
      </CardContent>
      <CardFooter className="px-4 py-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-foreground">
            {hours} h
          </span>
          {hasTrophies && (
            <Badge variant="secondary" className="text-xs px-2 py-0.5">
              Troféus
            </Badge>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
