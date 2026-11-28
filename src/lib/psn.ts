// ============================================================================
// Cliente da PlayStation Network (módulo de Games)
// Observação: a PSN não expõe uma API pública oficial documentada.
// A autenticação é feita com o token NPSSO obtido manualmente na sessão
// do navegador em my.playstation.com. Este token expira e exige renovação
// periódica.
// ============================================================================

import { env } from "@/env";
import { fetchWithRetry } from "@/lib/http";

const PSN_BASE = "https://m.np.playstation.com";

export interface PsnTrophySummary {
  earnedTrophies: number;
  totalTrophies: number;
  level: number;
  progress: number;
}

export interface PsnTitle {
  npTitleId: string;
  name: string;
  npTitleSlug?: string;
  platform?: string;
  trophySummary?: PsnTrophySummary;
  lastPlayedDateTime?: string;
  imageUrl?: string;
}

export interface PsnApiResult {
  platform: "psn";
  games: PsnGame[];
  totalGames: number;
  totalPlaytimeMinutes: number;
  syncedAt: Date;
  error?: string;
}

export interface PsnGame {
  id: string;
  title: string;
  playtimeMinutes: number;
  trophiesEarned: number;
  trophiesTotal: number;
  lastPlayedAt: Date | null;
  coverUrl: string | null;
  genre: string | null;
  externalId: string;
}

export function hasPsnCredentials(): boolean {
  return Boolean(env.PSN_NPSSO_TOKEN && env.PSN_ACCOUNT_ID);
}

function buildAuthHeaders(npssoToken: string | undefined): HeadersInit {
  return {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
    Accept: "application/json",
    // O cookie npsso deve ser enviado via header Cookie quando disponível
    Cookie: `npsso=${npssoToken}`,
  };
}

export async function fetchPsnProfile(
  npssoToken: string | undefined,
): Promise<{ onlineId?: string; accountId?: string } | null> {
  if (!npssoToken) return null;
  try {
    // Endpoint de perfil da PSN (não oficial, pode mudar sem aviso)
    const url = `${PSN_BASE}/user/profile/v1/me`;
    const response = await fetchWithRetry(url, {
      headers: buildAuthHeaders(npssoToken),
      cache: "no-store",
    }, [429, 500, 502, 503, 504]);

    if (!response.ok) return null;
    const data = await response.json();
    return {
      onlineId: data?.onlineId,
      accountId: data?.accountId,
    };
  } catch (_error) {
    console.warn("Erro ao buscar perfil PSN:", _error);
    return null;
  }
}

export async function fetchPsnTitles(
  npssoToken: string | undefined,
  accountId: string | undefined,
): Promise<PsnTitle[]> {
  if (!npssoToken || !accountId) return [];
  try {
    // Endpoint de títulos/troféus da PSN (não oficial)
    const url = `${PSN_BASE}/user-game-list/v1/users/me/titles?npLanguage=en`;
    const response = await fetchWithRetry(url, {
      headers: buildAuthHeaders(npssoToken),
      cache: "no-store",
    }, [429, 500, 502, 503, 504]);

    if (!response.ok) return [];
    const data = await response.json();
    const titles: Record<string, unknown>[] =
      data?.titles ?? data?.gameTitles ?? [];

    return titles.map((t: Record<string, unknown>) => {
      const npTitleId = (t?.npTitleId || t?.titleId || "") as string;
      const name = (t?.name || t?.titleName || "Título desconhecido") as string;
      const npTitleSlug = t?.npTitleSlug as string | undefined;
      const platform = (t?.platform || "psn") as string;
      const trophySummary = t?.trophySummary as
        | { earnedTrophies: number; totalTrophies: number; level: number; progress: number }
        | undefined;

      return {
        npTitleId,
        name,
        npTitleSlug,
        platform,
        trophySummary: trophySummary
          ? {
              earnedTrophies: Number(trophySummary.earnedTrophies || 0),
              totalTrophies: Number(trophySummary.totalTrophies || 0),
              level: Number(trophySummary.level || 0),
              progress: Number(trophySummary.progress || 0),
            }
          : undefined,
        lastPlayedDateTime: t?.lastPlayedDateTime as string | undefined,
        imageUrl: t?.imageUrl as string | undefined,
      };
    });
  } catch (_error) {
    console.warn("Erro ao buscar títulos PSN:", _error);
    return [];
  }
}

export async function fetchPsnGames(): Promise<PsnApiResult> {
  if (!hasPsnCredentials()) {
    return {
      platform: "psn",
      games: [],
      totalGames: 0,
      totalPlaytimeMinutes: 0,
      syncedAt: new Date(),
      error: "Credenciais da PSN não configuradas (PSN_NPSSO_TOKEN / PSN_ACCOUNT_ID)",
    };
  }

  try {
    const titles = await fetchPsnTitles(env.PSN_NPSSO_TOKEN, env.PSN_ACCOUNT_ID);

    const games: PsnGame[] = titles.map((t) => {
      const earned = t.trophySummary?.earnedTrophies ?? 0;
      const total = t.trophySummary?.totalTrophies ?? 0;
      // Estimativa de tempo baseado em troféus (heurística, PSN não expõe playtime direto)
      const estimatedMinutes = total > 0 ? Math.round((earned / total) * 60) : 0;

      return {
        id: `psn:${t.npTitleId}`,
        title: t.name,
        playtimeMinutes: estimatedMinutes,
        trophiesEarned: earned,
        trophiesTotal: total,
        lastPlayedAt: t.lastPlayedDateTime ? new Date(t.lastPlayedDateTime) : null,
        coverUrl: t.imageUrl || null,
        genre: null,
        externalId: t.npTitleId,
      };
    });

    const totalPlaytimeMinutes = games.reduce((sum, g) => sum + g.playtimeMinutes, 0);

    return {
      platform: "psn",
      games,
      totalGames: games.length,
      totalPlaytimeMinutes,
      syncedAt: new Date(),
    };
  } catch (_error) {
    console.warn("Erro ao sincronizar jogos da PSN:", _error);
    return {
      platform: "psn",
      games: [],
      totalGames: 0,
      totalPlaytimeMinutes: 0,
      syncedAt: new Date(),
      error: _error instanceof Error ? _error.message : "Erro desconhecido ao sincronizar PSN",
    };
  }
}
