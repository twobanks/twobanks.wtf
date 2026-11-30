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

// Tempo máximo (ms) permitido para cada requisição externa da PSN.
const PSN_REQUEST_TIMEOUT_MS = 15_000;
// Teto máximo de páginas por endpoint paginado (proteção contra loop infinito).
const PSN_MAX_PAGES = 50;

let accessTokenCache: { accessToken: string; expiresAt: number } | null = null;

/**
 * Executa uma promessa com um tempo limite. Caso a promessa não se resolva
 * dentro de `ms`, rejeita com um erro de Timeout, evitando que a Server Action
 * fique pendurada indefinidamente.
 */
function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: NodeJS.Timeout | null = null;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`Timeout após ${ms}ms: ${label}`)), ms);
  });
  return (Promise.race([promise, timeoutPromise]) as Promise<T>).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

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

  console.info("[PSN Sync] 1. Autenticando NPSSO (exchange de access code e access token)...");
  const accessCode = await withTimeout(
    exchangeNpssoForCode(npsso),
    PSN_REQUEST_TIMEOUT_MS,
    "exchangeNpssoForCode",
  );
  const tokens = await withTimeout(
    exchangeCodeForAccessToken(accessCode),
    PSN_REQUEST_TIMEOUT_MS,
    "exchangeCodeForAccessToken",
  );

  const expiresIn = Number(tokens.expiresIn) || 3600;
  const expiresAt = now + expiresIn * 1000 - TOKEN_SAFETY_MARGIN_MS;
  accessTokenCache = {
    accessToken: tokens.accessToken,
    expiresAt: Math.max(expiresAt, now + TOKEN_SAFETY_MARGIN_MS),
  };
  console.info("[PSN Sync] 1. Autenticação NPSSO concluída.");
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
 *
 * Proteções contra loop infinito:
 * - Para se a página retornar 0 itens.
 * - Para se `nextOffset` não avançar em relação ao offset anterior.
 * - Para ao atingir `PSN_MAX_PAGES` páginas.
 */
async function fetchAllUserTitles(
  authorization: AuthorizationPayload,
  accountId: string,
): Promise<TrophyTitle[]> {
  const titles: TrophyTitle[] = [];
  let offset: number | undefined = 0;
  let previousOffset: number | null = null;
  let page = 0;
  do {
    page++;
    if (page > PSN_MAX_PAGES) {
      console.warn(
        `[PSN Sync] 2. Limite máximo de ${PSN_MAX_PAGES} páginas atingido para títulos (troféus). Interrompendo paginação.`,
      );
      break;
    }
    console.info(
      `[PSN Sync] 2. Buscando troféus página ${page} (offset ${offset ?? 0})...`,
    );
    const response: Awaited<ReturnType<typeof getUserTitles>> = await withTimeout(
      getUserTitles(authorization, accountId, {
        limit: PSN_TITLES_PAGE_LIMIT,
        offset: offset ?? 0,
      }),
      PSN_REQUEST_TIMEOUT_MS,
      "getUserTitles",
    );
    const pageTitles = response.trophyTitles;
    titles.push(...pageTitles);
    const nextOffset: number | undefined = response.nextOffset;
    if (
      pageTitles.length === 0 ||
      nextOffset === undefined ||
      nextOffset === previousOffset
    ) {
      break;
    }
    previousOffset = offset ?? 0;
    offset = nextOffset;
  } while (true);
  console.info(
    `[PSN Sync] 2. Títulos (troféus) obtidos: ${titles.length} em ${page} página(s).`,
  );
  return titles;
}

/**
 * Busca todos os jogos jogados da conta com duração de sessão,
 * respeitando a paginação da PSN.
 *
 * Proteções contra loop infinito:
 * - Para se a página retornar 0 itens.
 * - Para se `nextOffset` não avançar em relação ao offset anterior.
 * - Para ao atingir `PSN_MAX_PAGES` páginas.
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
  let previousOffset: number | null = null;
  let page = 0;
  do {
    page++;
    if (page > PSN_MAX_PAGES) {
      console.warn(
        `[PSN Sync] 3. Limite máximo de ${PSN_MAX_PAGES} páginas atingido para jogos jogados. Interrompendo paginação.`,
      );
      break;
    }
    console.info(
      `[PSN Sync] 3. Buscando tempo jogado página ${page} (offset ${offset ?? 0})...`,
    );
    const response: Awaited<ReturnType<typeof getUserPlayedGames>> =
      await withTimeout(
        getUserPlayedGames(authorization, accountId, {
          limit: PSN_PLAYED_PAGE_LIMIT,
          offset: offset ?? 0,
        }),
        PSN_REQUEST_TIMEOUT_MS,
        "getUserPlayedGames",
      );
    const pageGames = response.titles;
    games.push(
      ...pageGames.map((t) => ({
        titleId: t.titleId,
        name: t.name,
        imageUrl: t.imageUrl ?? undefined,
        playDuration: t.playDuration ?? undefined,
        lastPlayedDateTime: t.lastPlayedDateTime ?? undefined,
      })),
    );
    const nextOffset: number | undefined = response.nextOffset;
    if (
      pageGames.length === 0 ||
      nextOffset === undefined ||
      nextOffset === previousOffset
    ) {
      break;
    }
    previousOffset = offset ?? 0;
    offset = nextOffset;
  } while (true);
  console.info(
    `[PSN Sync] 3. Jogos jogados obtidos: ${games.length} em ${page} página(s).`,
  );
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

  console.info(
    `[PSN Sync] Iniciando sincronização para accountId="${resolvePsnAccountId()}".`,
  );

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

    console.info(
      `[PSN Sync] 4. Sincronização concluída: ${games.length} jogo(s) mesclado(s) (${totalPlaytimeMinutes} minutos totais).`,
    );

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
