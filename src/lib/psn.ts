// ============================================================================
// Cliente da PlayStation Network (módulo de Games)
// Usa a biblioteca `psn-api` (https://github.com/achievements-app/psn-api).
//
// Fluxo de autenticação:
//   1. NPSSO  --exchangeNpssoForCode()-->  access code
//   2. code   --exchangeCodeForAccessToken()-->  access token
//
// O token NPSSO é obtido manualmente na sessão do navegador em
// my.playstation.com e expira, exigindo renovação periódica.
// ============================================================================

import { env } from "@/env";
import {
  exchangeCodeForAccessToken,
  exchangeNpssoForCode,
  getUserPlayedGames,
  getUserTitles,
  type AuthorizationPayload,
  type TrophyTitle,
} from "psn-api";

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

// Limite máximo de entidades por página suportado pelo endpoint de títulos.
const PSN_TITLES_PAGE_LIMIT = 800;
// Limite conservador para o endpoint de jogos jogados (limite não documentado).
const PSN_PLAYED_PAGE_LIMIT = 200;

// Margem de segurança antes do vencimento do access token (ms).
const TOKEN_SAFETY_MARGIN_MS = 60_000;

let accessTokenCache: { accessToken: string; expiresAt: number } | null = null;

export function hasPsnCredentials(): boolean {
  return Boolean(env.PSN_NPSSO_TOKEN && env.PSN_ACCOUNT_ID);
}

/**
 * Resolve o accountId: o valor de `PSN_ACCOUNT_ID` quando definido,
 * senão `"me"` (própria conta autenticada pelo token NPSSO).
 */
export function resolvePsnAccountId(): string {
  return env.PSN_ACCOUNT_ID ?? "me";
}

/**
 * Troca o NPSSO por um access code e, em seguida, por um access token.
 *
 * Fluxo exigido pela `psn-api`:
 *   NPSSO --exchangeNpssoForCode()--> access code --exchangeCodeForAccessToken()--> access token
 *
 * O token é mantido em cache de curto prazo para evitar trocas repetidas
 * durante uma única sincronização.
 */
export async function getPsnAccessToken(): Promise<string> {
  const npsso = env.PSN_NPSSO_TOKEN;
  if (!npsso) {
    throw new Error("PSN_NPSSO_TOKEN não está configurado no ambiente.");
  }

  const now = Date.now();
  if (accessTokenCache && now < accessTokenCache.expiresAt) {
    return accessTokenCache.accessToken;
  }

  const accessCode = await exchangeNpssoForCode(npsso);
  const tokens = await exchangeCodeForAccessToken(accessCode);

  const expiresIn = Number(tokens.expiresIn) || 3600;
  const expiresAt = now + expiresIn * 1000 - TOKEN_SAFETY_MARGIN_MS;
  accessTokenCache = {
    accessToken: tokens.accessToken,
    expiresAt: Math.max(expiresAt, now + TOKEN_SAFETY_MARGIN_MS),
  };
  return accessTokenCache.accessToken;
}

/**
 * Converte uma duração ISO 8601 da PSN (`PT228H56M33S`, `PT56M33S`,
 * `PT1H`, `PT30S`, etc.) em minutos arredondados.
 * Retorna 0 para valores ausentes ou inválidos.
 */
export function parsePsnDurationToMinutes(duration: string | undefined): number {
  if (!duration) return 0;
  const match = duration.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/i);
  if (!match) return 0;
  const hours = Number(match[1] || 0);
  const minutes = Number(match[2] || 0);
  const seconds = Number(match[3] || 0);
  return Math.round(hours * 60 + minutes + seconds / 60);
}

function trophyCountsTotal(
  counts: { bronze?: number; silver?: number; gold?: number; platinum?: number } | undefined,
): number {
  if (!counts) return 0;
  return (
    Number(counts.bronze || 0) +
    Number(counts.silver || 0) +
    Number(counts.gold || 0) +
    Number(counts.platinum || 0)
  );
}

/**
 * Busca todos os títulos com troféus da conta, respeitando a paginação
 * da PSN (`limit`/`offset`/`nextOffset`).
 */
async function fetchAllUserTitles(
  authorization: AuthorizationPayload,
  accountId: string,
): Promise<TrophyTitle[]> {
  const titles: TrophyTitle[] = [];
  let offset: number | undefined = 0;
  do {
    const response = await getUserTitles(authorization, accountId, {
      limit: PSN_TITLES_PAGE_LIMIT,
      offset: offset ?? 0,
    });
    titles.push(...response.trophyTitles);
    offset = response.nextOffset;
  } while (offset !== undefined);
  return titles;
}

/**
 * Busca todos os jogos jogados da conta com duração de sessão,
 * respeitando a paginação da PSN.
 */
async function fetchAllUserPlayedGames(
  authorization: AuthorizationPayload,
  accountId: string,
): Promise<
  Array<{
    titleId: string;
    name: string;
    imageUrl?: string;
    playDuration?: string;
    lastPlayedDateTime?: string;
  }>
> {
  const games: Array<{
    titleId: string;
    name: string;
    imageUrl?: string;
    playDuration?: string;
    lastPlayedDateTime?: string;
  }> = [];
  let offset: number | undefined = 0;
  do {
    const response = await getUserPlayedGames(authorization, accountId, {
      limit: PSN_PLAYED_PAGE_LIMIT,
      offset: offset ?? 0,
    });
    games.push(
      ...response.titles.map((t) => ({
        titleId: t.titleId,
        name: t.name,
        imageUrl: t.imageUrl ?? undefined,
        playDuration: t.playDuration ?? undefined,
        lastPlayedDateTime: t.lastPlayedDateTime ?? undefined,
      })),
    );
    offset = response.nextOffset;
  } while (offset !== undefined);
  return games;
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

  const syncedAt = new Date();

  try {
    const authorization: AuthorizationPayload = {
      accessToken: await getPsnAccessToken(),
    };
    const accountId = resolvePsnAccountId();

    // 1. Títulos com troféus (paginados)
    const titles = await fetchAllUserTitles(authorization, accountId);

    // 2. Jogos jogados com duração de sessão (paginados)
    const playedList = await fetchAllUserPlayedGames(authorization, accountId);
    const playedByTitleId = new Map(
      playedList.map((g) => [g.titleId, g]),
    );

    // 3. Mescla títulos e duração de jogo, tolerando falhas pontuais por título
    // sem abortar toda a sincronização.
    const games: PsnGame[] = [];
    for (const title of titles) {
      try {
        const played = playedByTitleId.get(title.npCommunicationId);
        const earned = trophyCountsTotal(title.earnedTrophies);
        const total = trophyCountsTotal(title.definedTrophies);
        const playtimeMinutes = played
          ? parsePsnDurationToMinutes(played.playDuration)
          : 0;
        const lastPlayedAt = played?.lastPlayedDateTime
          ? new Date(played.lastPlayedDateTime)
          : title.lastUpdatedDateTime
            ? new Date(title.lastUpdatedDateTime)
            : null;

        games.push({
          id: `psn:${title.npCommunicationId}`,
          title: title.trophyTitleName || "Título desconhecido",
          playtimeMinutes,
          trophiesEarned: earned,
          trophiesTotal: total,
          lastPlayedAt,
          coverUrl: (title.trophyTitleIconUrl || played?.imageUrl) ?? null,
          genre: null,
          externalId: title.npCommunicationId,
        });
      } catch (_error) {
        console.warn(
          "Erro ao processar título da PSN:",
          title.npCommunicationId,
          _error,
        );
      }
    }

    games.sort(
      (a, b) =>
        (b.lastPlayedAt?.getTime() ?? 0) - (a.lastPlayedAt?.getTime() ?? 0) ||
        (a.title || "").localeCompare(b.title || ""),
    );

    const totalPlaytimeMinutes = games.reduce((sum, g) => sum + g.playtimeMinutes, 0);

    return {
      platform: "psn",
      games,
      totalGames: games.length,
      totalPlaytimeMinutes,
      syncedAt,
    };
  } catch (_error) {
    console.warn("Erro ao sincronizar jogos da PSN:", _error);
    return {
      platform: "psn",
      games: [],
      totalGames: 0,
      totalPlaytimeMinutes: 0,
      syncedAt,
      error:
        _error instanceof Error ? _error.message : "Erro desconhecido ao sincronizar PSN",
    };
  }
}
