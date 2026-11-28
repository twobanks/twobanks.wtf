"use server";

import { db } from "@/db";
import { games, gameSyncState } from "@/db/schema";
import { and, eq, ilike } from "drizzle-orm";

export type GamePlatform = "steam" | "psn" | "all";

export interface GameItem {
  id: string;
  platform: string;
  externalId: string;
  title: string;
  playtimeMinutes: number;
  trophiesEarned: number;
  trophiesTotal: number;
  lastPlayedAt: Date | null;
  coverUrl: string | null;
  genre: string | null;
}

export interface GamesResult {
  items: GameItem[];
  totalCount: number;
  byPlatform: Record<string, number>;
  totalPlaytimeMinutes: number;
  syncState: Record<string, { status: string; message?: string } | null>;
}

export async function fetchGames({
  userId,
  platform = "all",
  search,
}: {
  userId: string;
  platform?: GamePlatform;
  search?: string;
}): Promise<GamesResult> {
  const conditions = [eq(games.userId, userId)];

  if (platform !== "all") {
    conditions.push(eq(games.platform, platform));
  }

  if (search && search.trim()) {
    conditions.push(ilike(games.title, `%${search.trim()}%`));
  }

  const [items, syncRows] = await Promise.all([
    db
      .select()
      .from(games)
      .where(and(...conditions))
      .orderBy(games.title),
    db.select().from(gameSyncState),
  ]);

  const syncState: Record<string, { status: string; message?: string } | null> = {};
  for (const row of syncRows) {
    syncState[row.platform] = {
      status: row.status,
      message: row.message ?? undefined,
    };
  }

  const totalPlaytimeMinutes = items.reduce(
    (sum, g) => sum + Number(g.playtimeMinutes || 0),
    0,
  );

  const byPlatform: Record<string, number> = {};
  for (const g of items) {
    byPlatform[g.platform] = (byPlatform[g.platform] || 0) + 1;
  }

  return {
    items: items.map((g) => ({
      id: g.id,
      platform: g.platform,
      externalId: g.externalId,
      title: g.title,
      playtimeMinutes: Number(g.playtimeMinutes || 0),
      trophiesEarned: Number(g.trophiesEarned || 0),
      trophiesTotal: Number(g.trophiesTotal || 0),
      lastPlayedAt: g.lastPlayedAt ? new Date(g.lastPlayedAt) : null,
      coverUrl: g.coverUrl ?? null,
      genre: g.genre ?? null,
    })),
    totalCount: items.length,
    byPlatform,
    totalPlaytimeMinutes,
    syncState,
  };
}

export async function fetchGamesSyncState({
  userId: _userId,
}: {
  userId: string;
}): Promise<Record<string, { status: string; message?: string } | null>> {
  const rows = await db.select().from(gameSyncState);
  const result: Record<string, { status: string; message?: string } | null> = {};
  for (const row of rows) {
    result[row.platform] = {
      status: row.status,
      message: row.message ?? undefined,
    };
  }
  return result;
}
