"use server";

import { auth } from "@/auth";
import { db } from "@/db";
import { games, gameSyncState } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { fetchPsnGames } from "@/lib/psn";
import { fetchSteamOwnedGames } from "@/lib/steam";

export interface SyncGamesResult {
  ok: boolean;
  message: string;
  steam?: {
    totalGames: number;
    totalPlaytimeMinutes: number;
    error?: string;
  };
  psn?: {
    totalGames: number;
    totalPlaytimeMinutes: number;
    error?: string;
  };
}

export async function syncGamesAction(): Promise<SyncGamesResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, message: "Não autorizado." };
  }

  const userId = session.user.id;

  // Atualiza ou insere o estado de sincronização para cada plataforma
  const upsertSyncState = async (
    platform: "steam" | "psn",
    status: string,
    message?: string,
  ) => {
    await db
      .insert(gameSyncState)
      .values({
        platform,
        status,
        message,
        syncedAt: new Date(),
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: gameSyncState.platform,
        set: {
          status,
          message,
          syncedAt: new Date(),
          updatedAt: new Date(),
        },
      });
  };

  let steamResult: SyncGamesResult["steam"];
  let psnResult: SyncGamesResult["psn"];

  // --- Steam ---
  try {
    const steam = await fetchSteamOwnedGames();
    steamResult = {
      totalGames: steam.totalGames,
      totalPlaytimeMinutes: steam.totalPlaytimeMinutes,
      error: steam.error,
    };

    if (steam.error) {
      await upsertSyncState("steam", "error", steam.error);
    } else {
      await upsertSyncState("steam", "ok");
      await upsertGames(userId, steam.platform, steam.games);
    }
  } catch (_error) {
    steamResult = {
      totalGames: 0,
      totalPlaytimeMinutes: 0,
      error: _error instanceof Error ? _error.message : "Erro ao sincronizar Steam",
    };
    await upsertSyncState("steam", "error", steamResult.error);
  }

  // --- PSN ---
  try {
    const psn = await fetchPsnGames();
    psnResult = {
      totalGames: psn.totalGames,
      totalPlaytimeMinutes: psn.totalPlaytimeMinutes,
      error: psn.error,
    };

    if (psn.error) {
      await upsertSyncState("psn", "error", psn.error);
    } else {
      await upsertSyncState("psn", "ok");
      await upsertGames(userId, psn.platform, psn.games);
    }
  } catch (_error) {
    psnResult = {
      totalGames: 0,
      totalPlaytimeMinutes: 0,
      error: _error instanceof Error ? _error.message : "Erro ao sincronizar PSN",
    };
    await upsertSyncState("psn", "error", psnResult.error);
  }

  revalidatePath("/games");

  const anyError = Boolean(steamResult?.error || psnResult?.error);
  const totalGames = (steamResult?.totalGames ?? 0) + (psnResult?.totalGames ?? 0);

  return {
    ok: !anyError,
    message: anyError
      ? `Sincronização concluída com avisos (${totalGames} jogo(s) ao total).`
      : `Sincronização concluída: ${totalGames} jogo(s) importado(s).`,
    steam: steamResult,
    psn: psnResult,
  };
}

async function upsertGames(
  userId: string,
  platform: "steam" | "psn",
  gameList: Array<{
    id: string;
    title: string;
    playtimeMinutes: number;
    trophiesEarned?: number;
    trophiesTotal?: number;
    lastPlayedAt: Date | null;
    coverUrl: string | null;
    genre: string | null;
    externalId: string;
  }>,
) {
  if (gameList.length === 0) return;

  const now = new Date();
  const rows = gameList.map((g) => ({
    id: g.id,
    platform,
    externalId: g.externalId,
    title: g.title,
    playtimeMinutes: g.playtimeMinutes,
    trophiesEarned: g.trophiesEarned ?? 0,
    trophiesTotal: g.trophiesTotal ?? 0,
    lastPlayedAt: g.lastPlayedAt ?? null,
    coverUrl: g.coverUrl ?? null,
    genre: g.genre ?? null,
    userId,
    rawPayload: null,
    createdAt: now,
    updatedAt: now,
  }));

  await db.insert(games).values(rows).onConflictDoUpdate({
    target: games.id,
    set: {
      title: rows[0].title,
      playtimeMinutes: rows[0].playtimeMinutes,
      trophiesEarned: rows[0].trophiesEarned,
      trophiesTotal: rows[0].trophiesTotal,
      lastPlayedAt: rows[0].lastPlayedAt,
      coverUrl: rows[0].coverUrl,
      genre: rows[0].genre,
      updatedAt: now,
    },
  });
}
