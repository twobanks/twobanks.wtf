import { db } from "@/db"
import { gear, stravaWorkouts } from "@/db/schema"
import { desc, eq, sql } from "drizzle-orm"
import { env } from "@/env"
import { fetchWithRetry } from "@/lib/http"

const DEFAULT_USER_ID = "b3c34ca9-ee8a-489a-aca6-78004baf1cbf"
const delay = (ms: number) => new Promise((res) => setTimeout(res, ms))

function slugifyWatchId(deviceName: string): string {
  return `watch:${deviceName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")}`
}

interface StravaAthlete {
  id: number
  firstname: string
  lastname: string
  city: string | null
  state: string | null
  country: string | null
  shoes: StravaGearSummary[]
  bikes: StravaGearSummary[]
}

interface StravaGearSummary {
  id: string
  name: string
  distance: number
}

interface StravaGearDetail {
  id: string
  name: string
  nickname: string | null
  brand_name: string | null
  model_name: string | null
  description: string | null
  distance: number | null
  resource_state: number | null
  frame_type: number | null
}

export async function getStravaToken() {
  const tokenResponse = await fetchWithRetry(
    "https://www.strava.com/oauth/token",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: env.STRAVA_CLIENT_ID,
        client_secret: env.STRAVA_CLIENT_SECRET,
        refresh_token: env.STRAVA_REFRESH_TOKEN,
        grant_type: "refresh_token",
      }),
      cache: "no-store",
    },
    [429, 500, 502, 503, 504]
  )

  if (!tokenResponse.ok) {
    const body = await tokenResponse.text().catch(() => "")
    throw new Error(
      `Strava token endpoint falhou (${tokenResponse.status}): ${body}`
    )
  }

  const tokenData = await tokenResponse.json()
  if (!tokenData.access_token) {
    throw new Error("Falha ao gerar access_token do Strava")
  }
  return tokenData.access_token as string
}

export async function fetchActivityStreams(activityId: string, token: string) {
  try {
    const streamsResponse = await fetchWithRetry(
      `https://www.strava.com/api/v3/activities/${activityId}/streams?keys=time,heartrate,velocity_smooth,latlng,altitude,distance&key_by_type=true`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      },
      [429, 500, 502, 503, 504]
    )
    if (!streamsResponse.ok) {
      console.warn(
        `Aviso: Streams do Strava retornaram ${streamsResponse.status} para ${activityId}`
      )
      return null
    }
    return await streamsResponse.json()
  } catch (err) {
    console.warn(`Aviso: Não foi possível baixar streams para ${activityId}:`, err)
  }
  return null
}

export interface StravaActivity {
  id: number | string
  name: string
  sport_type?: string
  type?: string
  distance?: number | null
  moving_time?: number
  elapsed_time?: number
  total_elevation_gain?: number | null
  average_speed?: number | null
  max_speed?: number | null
  has_heartrate?: boolean
  average_heartrate?: number | null
  max_heartrate?: number | null
  average_cadence?: number | null
  average_watts?: number | null
  kilojoules?: number | null
  suffer_score?: number | null
  gear?: { id: string } | null
  gear_id?: string | null
  device_name?: string | null
  map?: { summary_polyline: string } | null
  start_date_local: string
  timezone?: string | null
}

export async function upsertActivityRecord(
  activity: StravaActivity,
  token: string,
  options?: { userId: string; skipStreamsIfExists?: boolean }
) {
  const activityId = activity.id.toString()
  const userId = options?.userId
  if (!userId) {
    throw new Error("userId é obrigatório para gravar atividade do Strava")
  }

  const [existing] = await db
    .select({
      id: stravaWorkouts.id,
      streamPayload: stravaWorkouts.streamPayload,
    })
    .from(stravaWorkouts)
    .where(eq(stravaWorkouts.id, activityId))
    .limit(1)

  const shouldFetchStreams =
    !options?.skipStreamsIfExists || !existing?.streamPayload

  const streamsData = shouldFetchStreams
    ? await fetchActivityStreams(activityId, token)
    : existing.streamPayload

  // sport_type preserva TrailRun, MountainBikeRide, GravelRide etc.
  const workoutType = activity.sport_type || activity.type

  const payload = {
    name: activity.name,
    type: workoutType,
    distance: activity.distance?.toString() ?? "0",
    movingTime: activity.moving_time ?? 0,
    elapsedTime: activity.elapsed_time ?? 0,
    totalElevationGain: activity.total_elevation_gain?.toString() ?? "0",
    averageSpeed: activity.average_speed?.toString() ?? null,
    maxSpeed: activity.max_speed?.toString() ?? null,
    averageHeartrate:
      activity.has_heartrate && activity.average_heartrate != null
        ? Math.round(activity.average_heartrate)
        : null,
    maxHeartrate:
      activity.has_heartrate && activity.max_heartrate != null
        ? Math.round(activity.max_heartrate)
        : null,
    averageCadence: activity.average_cadence?.toString() ?? null,
    averageWatts: activity.average_watts?.toString() ?? null,
    kilojoules: activity.kilojoules?.toString() ?? null,
    sufferScore: activity.suffer_score ?? null,
    gearId: activity.gear?.id ?? activity.gear_id ?? null,
    mapPolyline: activity.map?.summary_polyline || null,
    startDate: activity.start_date_local,
    timezone: activity.timezone,
    rawPayload: activity,
    streamPayload: streamsData,
  }

  await db
    .insert(stravaWorkouts)
    .values({
      id: activityId,
      userId,
      ...payload,
    })
    .onConflictDoUpdate({
      target: stravaWorkouts.id,
      set: payload,
    })
}

export async function syncStravaBatch(options?: {
  fullSync?: boolean
  userId?: string
  signal?: AbortSignal
}) {
  const token = await getStravaToken()
  const userId = options?.userId ?? DEFAULT_USER_ID
  const endDate = Math.floor(Date.now() / 1000)
  let startDate = 1356998400 // 2013-01-01 (para fullSync)

  if (!options?.fullSync) {
    // Busca a data do treino mais recente no banco (ex.: agosto) como ponto de partida
    const [latest] = await db
      .select({ startDate: stravaWorkouts.startDate })
      .from(stravaWorkouts)
      .orderBy(desc(stravaWorkouts.startDate))
      .limit(1)

    if (latest?.startDate) {
      const parsedMs = new Date(latest.startDate).getTime()
      if (!Number.isNaN(parsedMs)) {
        // Volta 3 dias por segurança para capturar edições recentes
        startDate = Math.max(0, Math.floor(parsedMs / 1000) - 3 * 24 * 60 * 60)
      }
    }
  }

  let totalSincronizados = 0
  let page = 1

  while (true) {
    const activitiesResponse = await fetchWithRetry(
      `https://www.strava.com/api/v3/athlete/activities?after=${startDate}&before=${endDate}&page=${page}&per_page=100`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
        signal: options?.signal,
      },
      [429, 500, 502, 503, 504]
    )

    if (!activitiesResponse.ok) {
      const errText = await activitiesResponse.text()
      throw new Error(`Erro ao listar atividades (${activitiesResponse.status}): ${errText}`)
    }

    const activities = await activitiesResponse.json()
    if (!Array.isArray(activities) || activities.length === 0) break

    for (const activity of activities) {
      await upsertActivityRecord(activity, token, {
        userId,
        skipStreamsIfExists: true,
      })
      totalSincronizados++
      await delay(150)
    }

    if (activities.length < 100) break
    page++
  }

  await fetchAndSaveAllGearDetails()

  return {
    totalActivities: totalSincronizados,
    startDate: new Date(startDate * 1000).toISOString(),
    endDate: new Date(endDate * 1000).toISOString(),
  }
}

export async function syncSingleStravaActivity(activityId: string) {
  const token = await getStravaToken()
  const userId = DEFAULT_USER_ID

  const response = await fetchWithRetry(
    `https://www.strava.com/api/v3/activities/${activityId}`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    },
    [429, 500, 502, 503, 504]
  )

  if (response.status === 404) {
    await deleteStravaActivity(activityId)
    return
  }

  if (!response.ok) {
    const errText = await response.text()
    throw new Error(`Erro ao buscar atividade ${activityId}: ${errText}`)
  }

  const detailedActivity = await response.json()
  await upsertActivityRecord(detailedActivity, token, {
    userId,
    skipStreamsIfExists: false,
  })
  await fetchAndSaveAllGearDetails()
}

export async function deleteStravaActivity(activityId: string) {
  await db.delete(stravaWorkouts).where(eq(stravaWorkouts.id, activityId))
}

/**
 * Insere ou atualiza um registro de equipamento, respeitando o status
 * (active/retired) já definido manualmente — não sobrescreve em updates.
 */
async function upsertGearRecord({
  id,
  name,
  nickname,
  brandName,
  modelName,
  distanceMeters,
  category,
  userId,
}: {
  id: string
  name: string
  nickname: string | null
  brandName: string | null
  modelName: string | null
  distanceMeters: number | null
  category: "watch" | "shoe" | "bike"
  userId: string
}) {
  const distanceKm =
    distanceMeters != null && distanceMeters > 0
      ? (distanceMeters / 1000).toFixed(2)
      : null

  await db
    .insert(gear)
    .values({
      id,
      name,
      nickname,
      brandName,
      modelName,
      distance: distanceMeters != null ? String(distanceMeters) : null,
      distanceKm,
      resourceState: null,
      category,
      status: "active",
      userId,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: gear.id,
      set: {
        name,
        nickname,
        brandName,
        modelName,
        distance: distanceMeters != null ? String(distanceMeters) : null,
        distanceKm,
        resourceState: null,
        category,
        // Não sobrescreve status se já foi alterado manualmente
        updatedAt: new Date(),
      },
    })
}

/**
 * Sincroniza equipamentos do Strava:
 * - Relógios (watch): extraídos do device_name das atividades
 * - Tênis (shoe) e Bicicletas (bike): obtidos via GET /athlete (shoes[] e bikes[])
 *   e detalhados via GET /gear/{id}
 * - Equipamentos vinculados a atividades (via /gear/{id}) como fallback
 *
 * Respeita o status (active/retired) já definido manualmente — não sobrescreve
 * em atualizações de registros existentes.
 */
export async function fetchAndSaveAllGearDetails() {
  try {
    const token = await getStravaToken()
    const userId = DEFAULT_USER_ID

    // ------------------------------------------------------------------
    // 1. Relógios (watch) a partir do device_name das atividades salvas
    // ------------------------------------------------------------------
    const activitiesWithDevice = await db
      .select({ rawPayload: stravaWorkouts.rawPayload })
      .from(stravaWorkouts)
      .where(sql`${stravaWorkouts.rawPayload}->>'device_name' IS NOT NULL`)

    const watchMap = new Map<string, { id: string; name: string }>()
    for (const { rawPayload } of activitiesWithDevice) {
      const payload = rawPayload as Record<string, unknown>
      const deviceName = payload.device_name as string | undefined
      if (!deviceName) continue

      const watchId = slugifyWatchId(deviceName)
      if (watchMap.has(watchId)) continue

      watchMap.set(watchId, { id: watchId, name: deviceName })
    }

    for (const [watchId, watch] of watchMap) {
      await upsertGearRecord({
        id: watchId,
        name: watch.name,
        nickname: null,
        brandName: null,
        modelName: null,
        distanceMeters: null,
        category: "watch",
        userId,
      })
    }

    // ------------------------------------------------------------------
    // 2. Tênis (shoe) e Bicicletas (bike) via GET /athlete
    // ------------------------------------------------------------------
    const athleteResponse = await fetchWithRetry(
      "https://www.strava.com/api/v3/athlete",
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      },
      [429, 500, 502, 503, 504]
    )

    if (athleteResponse.ok) {
      const athlete = (await athleteResponse.json()) as StravaAthlete

      const allGearSummaries = [
        ...(athlete.shoes ?? []).map((g) => ({
          ...g,
          category: "shoe" as const,
        })),
        ...(athlete.bikes ?? []).map((g) => ({
          ...g,
          category: "bike" as const,
        })),
      ]

      for (const summary of allGearSummaries) {
        if (!summary.id) continue

        const detailResponse = await fetchWithRetry(
          `https://www.strava.com/api/v3/gear/${summary.id}`,
          {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          },
          [429, 500, 502, 503, 504]
        )

        let brandName: string | null = null
        let modelName: string | null = null
        let distanceMeters: number | null = summary.distance ?? null

        if (detailResponse.ok) {
          const detail = (await detailResponse.json()) as StravaGearDetail
          brandName = detail.brand_name ?? null
          modelName = detail.model_name ?? null
          if (detail.distance != null) distanceMeters = detail.distance
        }

        await upsertGearRecord({
          id: summary.id,
          name: summary.name,
          nickname: null,
          brandName,
          modelName,
          distanceMeters,
          category: summary.category,
          userId,
        })

        await delay(100)
      }
    }

    // ------------------------------------------------------------------
    // 3. Equipamentos já vinculados a atividades (via /gear/{id})
    // ------------------------------------------------------------------
    const distinctGearIds = await db
      .selectDistinct({ gearId: stravaWorkouts.gearId })
      .from(stravaWorkouts)
      .where(sql`${stravaWorkouts.gearId} IS NOT NULL`)

    for (const { gearId } of distinctGearIds) {
      if (!gearId) continue
      if (watchMap.has(gearId)) continue

      const response = await fetchWithRetry(
        `https://www.strava.com/api/v3/gear/${gearId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        },
        [429, 500, 502, 503, 504]
      )
      if (!response.ok) continue

      const gearData = await response.json()
      const distanceMeters = Number(gearData.distance || 0)
      const category: "watch" | "shoe" | "bike" = gearData.frame_type
        ? "bike"
        : "shoe"

      await upsertGearRecord({
        id: gearData.id,
        name: gearData.name ?? "Equipamento",
        nickname: gearData.nickname ?? null,
        brandName: gearData.brand_name ?? null,
        modelName: gearData.model_name ?? null,
        distanceMeters: distanceMeters > 0 ? distanceMeters : null,
        category,
        userId,
      })

      await delay(100)
    }
  } catch (_error) {
    console.error("Erro ao sincronizar equipamentos:", _error)
  }
}

export interface StravaYearlyStats {
  totalKm: number;
  runKm: number;
  rideKm: number;
  totalHours: number;
  activitiesCount: number;
}

const RUN_TYPES = ["Run", "TrailRun", "VirtualRun"];
const RIDE_TYPES = [
  "Ride",
  "MountainBikeRide",
  "GravelRide",
  "VirtualRide",
  "EBikeRide",
];

// ============================================================================
// Estatísticas do atleta via Strava Web API (/athletes/{id}/stats)
// Documentação: https://developers.strava.com/docs/reference/#api-Athletes-getStats
// ============================================================================

export interface StravaTotals {
  count: number;
  distance: number; // metros
  moving_time: number; // segundos
  elapsed_time: number; // segundos
  elevation_gain: number; // metros
  achievement_count: number;
}

export interface StravaAthleteStats {
  biggest_ride_distance: number | null;
  biggest_climb_elevation: number | null;
  recent_ride_totals: StravaTotals;
  recent_run_totals: StravaTotals;
  recent_swim_totals: StravaTotals;
  ytd_ride_totals: StravaTotals;
  ytd_run_totals: StravaTotals;
  ytd_swim_totals: StravaTotals;
  all_ride_totals: StravaTotals;
  all_run_totals: StravaTotals;
  all_swim_totals: StravaTotals;
}

export interface StravaAthleteStatsResult {
  platform: "strava";
  athleteId: string;
  stats: StravaAthleteStats | null;
  syncedAt: Date;
  error?: string;
}

const DEFAULT_STRAVA_ATHLETE_ID = "28981595";

export function hasStravaCredentials(): boolean {
  return Boolean(env.STRAVA_CLIENT_ID && env.STRAVA_CLIENT_SECRET && env.STRAVA_REFRESH_TOKEN);
}

export async function fetchStravaAthleteStats(
  athleteId: string = DEFAULT_STRAVA_ATHLETE_ID,
): Promise<StravaAthleteStatsResult> {
  if (!hasStravaCredentials()) {
    return {
      platform: "strava",
      athleteId,
      stats: null,
      syncedAt: new Date(),
      error: "Credenciais do Strava não configuradas (STRAVA_CLIENT_ID / STRAVA_CLIENT_SECRET / STRAVA_REFRESH_TOKEN)",
    };
  }

  try {
    const token = await getStravaToken();

    const response = await fetchWithRetry(
      `https://www.strava.com/api/v3/athletes/${athleteId}/stats`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      },
      [429, 500, 502, 503, 504],
    );

    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      throw new Error(
        `Strava athletes stats endpoint falhou (${response.status}): ${errText}`,
      );
    }

    const stats = (await response.json()) as StravaAthleteStats;

    return {
      platform: "strava",
      athleteId,
      stats,
      syncedAt: new Date(),
    };
  } catch (_error) {
    console.warn("Erro ao buscar estatísticas do atleta Strava:", _error);
    return {
      platform: "strava",
      athleteId,
      stats: null,
      syncedAt: new Date(),
      error:
        _error instanceof Error ? _error.message : "Erro desconhecido ao buscar estatísticas do Strava",
    };
  }
}

function getCurrentYearSaoPaulo(): number {
  const yearStr = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
  }).format(new Date());
  return Number(yearStr);
}

export async function getStravaYearlyStats(
  userId: string,
  year: number = getCurrentYearSaoPaulo()
): Promise<StravaYearlyStats> {
  const rows = await db
    .select({
      type: stravaWorkouts.type,
      totalDistance: sql<number>`COALESCE(SUM(CAST(${stravaWorkouts.distance} AS NUMERIC)), 0)`,
      totalMovingTime: sql<number>`COALESCE(SUM(${stravaWorkouts.movingTime}), 0)`,
      count: sql<number>`COUNT(*)`,
    })
    .from(stravaWorkouts)
    .where(
      sql`${stravaWorkouts.userId} = ${userId} AND ${stravaWorkouts.startDate} >= ${String(year)}-01-01 AND ${stravaWorkouts.startDate} < ${String(year + 1)}-01-01`
    )
    .groupBy(stravaWorkouts.type);

  let runMeters = 0;
  let rideMeters = 0;
  let otherMeters = 0;
  let totalSeconds = 0;
  let activitiesCount = 0;

  for (const row of rows) {
    const workoutType = row.type ?? "";
    const dist = Number(row.totalDistance) || 0;
    const seconds = Number(row.totalMovingTime) || 0;
    const count = Number(row.count) || 0;

    if (RUN_TYPES.includes(workoutType)) {
      runMeters += dist;
    } else if (RIDE_TYPES.includes(workoutType)) {
      rideMeters += dist;
    } else {
      otherMeters += dist;
    }

    totalSeconds += seconds;
    activitiesCount += count;
  }

  const runKm = Math.round(runMeters / 1000);
  const rideKm = Math.round(rideMeters / 1000);
  const totalKm = Math.round((runMeters + rideMeters + otherMeters) / 1000);
  const totalHours = Number((totalSeconds / 3600).toFixed(1));

  return {
    totalKm,
    runKm,
    rideKm,
    totalHours,
    activitiesCount,
  };
}