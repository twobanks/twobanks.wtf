"use server";

import { auth } from "@/auth";
import { db } from "@/db";
import { games, gameSyncState } from "@/db/schema";
import { and, eq, ilike } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import {
  fetchSteamOwnedGames,
  getSteamPlayerSummary,
  hasSteamCredentials,
} from "@/lib/steam";

export type GamePlatform = "steam" | "psn" | "all";

export interface GameItem {
  id: string;
  platform: string;
  externalId: string;
  title: string;
  playtimeMinutes: number;
  playtime2WeeksMinutes: number;
  trophiesEarned: number;
  trophiesTotal: number;
  lastPlayedAt: Date | null;
  iconUrl: string | null;
  coverUrl: string | null;
  genre: string | null;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface GamesKpis {
  totalGames: number;
  totalPlaytimeMinutes: number;
  totalPlaytimeHours: number;
  recentGamesCount: number;
  topGame: GameItem | null;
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
      playtimeMinutes: Number(g.playtimeMinutes ?? 0),
      playtime2WeeksMinutes: Number(g.playtime2WeeksMinutes ?? 0),
      trophiesEarned: Number(g.trophiesEarned ?? 0),
      trophiesTotal: Number(g.trophiesTotal ?? 0),
      lastPlayedAt: g.lastPlayedAt ? new Date(g.lastPlayedAt) : null,
      iconUrl: g.iconUrl ?? null,
      coverUrl: g.coverUrl ?? null,
      genre: g.genre ?? null,
      userId: g.userId,
      createdAt: g.createdAt ? new Date(g.createdAt) : new Date(),
      updatedAt: g.updatedAt ? new Date(g.updatedAt) : new Date(),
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

function mapSteamGameToGameItem(
  g: {
    id: string;
    title: string;
    playtimeMinutes: number;
    lastPlayedAt: Date | null;
    coverUrl: string | null;
    genre: string | null;
    externalId: string;
  },
  userId: string
): GameItem {
  return {
    id: g.id,
    platform: "steam",
    externalId: g.externalId,
    title: g.title,
    playtimeMinutes: g.playtimeMinutes,
    playtime2WeeksMinutes: 0,
    trophiesEarned: 0,
    trophiesTotal: 0,
    lastPlayedAt: g.lastPlayedAt,
    iconUrl: g.coverUrl,
    coverUrl: g.coverUrl,
    genre: g.genre,
    userId,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

export async function syncGamesFromSteam(): Promise<{
  ok: boolean;
  message: string;
  synced?: number;
}> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, message: "Não autorizado." };
  }

  const userId = session.user.id;

  if (!hasSteamCredentials()) {
    return {
      ok: false,
      message:
        "Credenciais da Steam não configuradas. Defina STEAM_API_KEY e STEAM_ID no ambiente.",
    };
  }

  try {
    const result = await fetchSteamOwnedGames();

    if (result.error && result.games.length === 0) {
      return {
        ok: false,
        message: result.error || "Falha ao buscar jogos da Steam.",
      };
    }

    const gameItems: GameItem[] = result.games.map((g) =>
      mapSteamGameToGameItem(g, userId)
    );

    await db
      .insert(gameSyncState)
      .values({
        platform: "steam",
        status: result.error ? "error" : "ok",
        message: result.error ?? null,
        syncedAt: new Date(),
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: gameSyncState.platform,
        set: {
          status: result.error ? "error" : "ok",
          message: result.error ?? null,
          syncedAt: new Date(),
          updatedAt: new Date(),
        },
      });

    for (const game of gameItems) {
      await db
        .insert(games)
        .values({
          id: game.id,
          platform: game.platform as "steam" | "psn",
          externalId: game.externalId,
          title: game.title,
          playtimeMinutes: game.playtimeMinutes,
          playtime2WeeksMinutes: game.playtime2WeeksMinutes,
          trophiesEarned: game.trophiesEarned,
          trophiesTotal: game.trophiesTotal,
          lastPlayedAt: game.lastPlayedAt ?? null,
          iconUrl: game.iconUrl ?? null,
          coverUrl: game.coverUrl ?? null,
          genre: game.genre ?? null,
          userId: game.userId,
          rawPayload: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: games.id,
          set: {
            platform: game.platform as "steam" | "psn",
            externalId: game.externalId,
            title: game.title,
            playtimeMinutes: game.playtimeMinutes,
            playtime2WeeksMinutes: game.playtime2WeeksMinutes,
            trophiesEarned: game.trophiesEarned,
            trophiesTotal: game.trophiesTotal,
            lastPlayedAt: game.lastPlayedAt ?? null,
            iconUrl: game.iconUrl ?? null,
            coverUrl: game.coverUrl ?? null,
            genre: game.genre ?? null,
            updatedAt: new Date(),
          },
        });
    }

    revalidatePath("/games");
    revalidatePath("/admin/games");

    return {
      ok: true,
      message: `${gameItems.length} jogo(s) sincronizado(s) da Steam.`,
      synced: gameItems.length,
    };
  } catch (_error) {
    console.error("Erro ao sincronizar jogos da Steam:", _error);
    return {
      ok: false,
      message:
        _error instanceof Error ? _error.message : "Erro ao sincronizar jogos da Steam.",
    };
  }
}

export async function fetchGamesKpis({
  userId,
  platform = "all",
}: {
  userId: string;
  platform?: GamePlatform;
}): Promise<GamesKpis> {
  try {
    const conditions = [eq(games.userId, userId)];
    if (platform && platform !== "all") {
      conditions.push(eq(games.platform, platform));
    }

    const allGames = await db
      .select()
      .from(games)
      .where(and(...conditions));

    const items: GameItem[] = allGames.map((row) => ({
      id: row.id,
      platform: row.platform,
      externalId: row.externalId,
      title: row.title,
      playtimeMinutes: Number(row.playtimeMinutes ?? 0),
      playtime2WeeksMinutes: Number(row.playtime2WeeksMinutes ?? 0),
      trophiesEarned: Number(row.trophiesEarned ?? 0),
      trophiesTotal: Number(row.trophiesTotal ?? 0),
      lastPlayedAt: row.lastPlayedAt ? new Date(row.lastPlayedAt) : null,
      iconUrl: row.iconUrl ?? null,
      coverUrl: row.coverUrl ?? null,
      genre: row.genre ?? null,
      userId: row.userId,
      createdAt: row.createdAt ? new Date(row.createdAt) : new Date(),
      updatedAt: row.updatedAt ? new Date(row.updatedAt) : new Date(),
    }));

    const totalGames = items.length;
    const totalPlaytimeMinutes = items.reduce(
      (sum, g) => sum + g.playtimeMinutes,
      0
    );
    const twoWeeksAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
    const recentGamesCount = items.filter(
      (g) => g.lastPlayedAt && g.lastPlayedAt >= twoWeeksAgo
    ).length;
    const topGame = items.reduce(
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
  } catch (_error) {
    console.warn("Erro ao calcular KPIs de jogos:", _error);
    return {
      totalGames: 0,
      totalPlaytimeMinutes: 0,
      totalPlaytimeHours: 0,
      recentGamesCount: 0,
      topGame: null,
    };
  }
}

export async function getSteamSyncState() {
  try {
    const [state] = await db
      .select()
      .from(gameSyncState)
      .where(eq(gameSyncState.platform, "steam"))
      .limit(1);

    if (!state) {
      return {
        platform: "steam" as const,
        status: hasSteamCredentials() ? "ok" : "missing_credentials",
        message: hasSteamCredentials()
          ? "Ainda não sincronizado."
          : "Credenciais da Steam não configuradas.",
        syncedAt: null,
      };
    }

    return {
      platform: "steam" as const,
      status: state.status as "ok" | "error" | "missing_credentials",
      message: state.message ?? null,
      syncedAt: state.syncedAt ?? null,
    };
  } catch (_error) {
    console.warn("Erro ao buscar estado de sync Steam:", _error);
    return {
      platform: "steam" as const,
      status: "missing_credentials",
      message: null,
      syncedAt: null,
    };
  }
}

export async function fetchSteamProfile() {
  try {
    if (!hasSteamCredentials()) return null;
    return await getSteamPlayerSummary();
  } catch (_error) {
    console.warn("Erro ao buscar perfil Steam:", _error);
    return null;
  }
}
