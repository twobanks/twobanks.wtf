// ============================================================================
// Cliente da Steam Web API (módulo de Games)
// Documentação: https://developer.valvesoftware.com/wiki/Steam_Web_API
// ============================================================================

import { env } from "@/env";
import { fetchWithRetry } from "@/lib/http";

const STEAM_API_BASE = "https://api.steampowered.com";

export interface SteamOwnedGame {
  appid: number;
  name: string;
  playtime_forever: number;
  playtime_windows_forever?: number;
  playtime_mac_forever?: number;
  playtime_linux_forever?: number;
  rtime_last_played?: number;
  appicon?: string;
  has_community_visible_stats?: boolean;
}

export interface SteamPlayerSummary {
  steamid: string;
  personaname: string;
  profileurl: string;
  avatar: string;
  avatarmedium: string;
  avatarfull: string;
  personastate: number;
  loccountrycode?: string;
}

export interface SteamApiResult {
  platform: "steam";
  games: SteamGame[];
  totalGames: number;
  totalPlaytimeMinutes: number;
  syncedAt: Date;
  error?: string;
}

export interface SteamGame {
  id: string;
  title: string;
  playtimeMinutes: number;
  lastPlayedAt: Date | null;
  coverUrl: string | null;
  genre: string | null;
  externalId: string;
}

function buildCoverUrl(appid: number, appicon?: string): string | null {
  if (!appicon) return null;
  // CDN de capas da Steam: https://cdn.steamstatic.com/steam/apps/{appid}/header.jpg
  return `https://cdn.steamstatic.com/steam/apps/${appid}/header.jpg`;
}

export function hasSteamCredentials(): boolean {
  return Boolean(env.STEAM_API_KEY && env.STEAM_ID);
}

export async function getSteamPlayerSummary(): Promise<SteamPlayerSummary | null> {
  if (!hasSteamCredentials()) return null;

  try {
    const url = `${STEAM_API_BASE}/ISteamUser/GetPlayerSummaries/v2/?key=${env.STEAM_API_KEY}&steamids=${env.STEAM_ID}&format=json`;
    const response = await fetchWithRetry(url, { cache: "no-store" }, [429, 500, 502, 503, 504]);
    if (!response.ok) return null;
    const data = await response.json();
    const players = data?.response?.players;
    if (!Array.isArray(players) || players.length === 0) return null;
    return players[0] as SteamPlayerSummary;
  } catch (_error) {
    console.warn("Erro ao buscar resumo do jogador Steam:", _error);
    return null;
  }
}

export async function fetchSteamOwnedGames(): Promise<SteamApiResult> {
  if (!hasSteamCredentials()) {
    return {
      platform: "steam",
      games: [],
      totalGames: 0,
      totalPlaytimeMinutes: 0,
      syncedAt: new Date(),
      error: "Credenciais da Steam não configuradas (STEAM_API_KEY / STEAM_ID)",
    };
  }

  try {
    const url = `${STEAM_API_BASE}/IPlayerService/GetOwnedGames/v1/?key=${env.STEAM_API_KEY}&steamid=${env.STEAM_ID}&include_appinfo=1&include_played_free_games=1&format=json`;
    const response = await fetchWithRetry(url, { cache: "no-store" }, [429, 500, 502, 503, 504]);

    if (!response.ok) {
      throw new Error(`Steam Web API retornou ${response.status}`);
    }

    const data = await response.json();
    const rawGames: SteamOwnedGame[] = data?.response?.games ?? [];

    const games: SteamGame[] = rawGames.map((g) => ({
      id: `steam:${g.appid}`,
      title: g.name,
      playtimeMinutes: g.playtime_forever ?? 0,
      lastPlayedAt: g.rtime_last_played ? new Date(g.rtime_last_played * 1000) : null,
      coverUrl: buildCoverUrl(g.appid, g.appicon),
      genre: null,
      externalId: String(g.appid),
    }));

    const totalPlaytimeMinutes = games.reduce((sum, g) => sum + g.playtimeMinutes, 0);

    return {
      platform: "steam",
      games,
      totalGames: games.length,
      totalPlaytimeMinutes,
      syncedAt: new Date(),
    };
  } catch (_error) {
    console.warn("Erro ao sincronizar jogos da Steam:", _error);
    return {
      platform: "steam",
      games: [],
      totalGames: 0,
      totalPlaytimeMinutes: 0,
      syncedAt: new Date(),
      error: _error instanceof Error ? _error.message : "Erro desconhecido ao sincronizar Steam",
    };
  }
}
