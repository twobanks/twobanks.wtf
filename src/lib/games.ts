// Tipos compartilhados do módulo de Games (Steam + PSN)
// Usados por server actions, componentes clientes e rotas de API.

export type GamePlatform = "steam" | "psn";

export interface GameItem {
  id: string;
  platform: GamePlatform;
  externalId: string;
  title: string;
  playtimeMinutes: number;
  playtime2WeeksMinutes: number;
  trophiesEarned: number | null;
  trophiesTotal: number | null;
  lastPlayedAt: Date | null;
  iconUrl: string | null;
  coverUrl: string | null;
  genre: string | null;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export type GameFilterPlatform = "all" | GamePlatform;

export interface GameFilters {
  platform: GameFilterPlatform;
  search: string | undefined;
  tab: "all" | "recent" | "mostPlayed" | "neverPlayed";
}

export interface GamesKpis {
  totalGames: number;
  totalPlaytimeMinutes: number;
  totalPlaytimeHours: number;
  recentGamesCount: number;
  topGame: GameItem | null;
}

export interface SteamSyncResult {
  platform: "steam";
  games: GameItem[];
  totalGames: number;
  totalPlaytimeMinutes: number;
  syncedAt: Date;
  error?: string;
}

export interface SyncState {
  platform: GamePlatform;
  status: "ok" | "error" | "missing_credentials";
  message: string | null;
  syncedAt: Date | null;
}

export function formatPlaytime(minutes: number): string {
  if (minutes <= 0) return "0 min";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h > 0) {
    return m > 0 ? `${h.toLocaleString("pt-BR")} h ${m} min` : `${h.toLocaleString("pt-BR")} h`;
  }
  return `${m} min`;
}

export function formatPlaytimeDecimal(minutes: number): string {
  if (minutes <= 0) return "0 min";
  const h = minutes / 60;
  if (h >= 1) {
    return `${h.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} h`;
  }
  return `${Math.round(minutes)} min`;
}

export function getStoreUrl(game: { platform: string; externalId: string; title: string }): string {
  if (game.platform === "psn") {
    return `https://store.playstation.com/en-us/search/${encodeURIComponent(game.title)}`;
  }
  return `https://store.steampowered.com/app/${game.externalId}/`;
}
