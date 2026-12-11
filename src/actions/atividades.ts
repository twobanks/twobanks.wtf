"use server";

import { db } from "@/db";
import { stravaWorkouts } from "@/db/schema";
import { and, desc, eq, inArray, sql } from "drizzle-orm";

export type TabType = "todas" | "bike" | "corrida";

export interface WorkoutSummaryItem {
  id: string;
  name: string;
  type: string | null;
  distance: string | null;
  movingTime: number | null;
  averageSpeed: string | null;
  totalElevationGain: string | null;
  startDate: string;
}

export interface PaginatedWorkoutsResult {
  items: WorkoutSummaryItem[];
  totalCount: number;
  totalPages: number;
  page: number;
  pageSize: number;
}

export interface RaceWorkoutItem {
  id: string;
  name: string;
  type: string | null;
  modality: "bike" | "corrida";
  distanceMeters: number;
  movingTime: number | null;
  averageSpeed: string | null;
  totalElevationGain: number;
  startDate: string;
  stravaUrl: string;
}

const BIKE_TYPES = [
  "Ride",
  "MountainBikeRide",
  "GravelRide",
  "VirtualRide",
  "EBikeRide",
];
const RUN_TYPES = ["Run", "TrailRun", "VirtualRun"];
const PAGE_SIZE = 10;

// IDs extras para forçar como prova ou excluir caso necessário
const MANUAL_RACE_IDS = new Set<string>([]);
const EXCLUDED_RACE_IDS = new Set<string>([]);

function extractWorkoutType(payload: unknown): number | null {
  if (!payload || typeof payload !== "object") return null;
  const record = payload as Record<string, unknown>;
  const rawValue = record.workout_type ?? record.workoutType;
  if (rawValue === null || rawValue === undefined || rawValue === "") {
    return null;
  }
  const parsed = Number(rawValue);
  return Number.isNaN(parsed) ? null : parsed;
}

function isRaceWorkoutRow(row: {
  id: string;
  rawPayload: unknown;
  detailedPayload?: unknown;
}): boolean {
  if (EXCLUDED_RACE_IDS.has(row.id)) return false;
  if (MANUAL_RACE_IDS.has(row.id)) return true;

  const workoutType =
    extractWorkoutType(row.detailedPayload) ??
    extractWorkoutType(row.rawPayload);

  // 1 = Corrida (Race), 11 = Ciclismo (Race) no Strava
  return workoutType === 1 || workoutType === 11;
}

export async function fetchWorkoutsPage({
  tab,
  year,
  page = 1,
  userId,
}: {
  tab: TabType;
  year: string;
  page?: number;
  userId: string;
}): Promise<PaginatedWorkoutsResult> {
  const typesFilter =
    tab === "bike"
      ? BIKE_TYPES
      : tab === "corrida"
        ? RUN_TYPES
        : [...BIKE_TYPES, ...RUN_TYPES];

  const startOfYear = `${year}-01-01`;
  const endOfYear = `${Number(year) + 1}-01-01`;

  const whereClause = and(
    inArray(stravaWorkouts.type, typesFilter),
    sql`${stravaWorkouts.startDate} >= ${startOfYear}`,
    sql`${stravaWorkouts.startDate} < ${endOfYear}`,
    eq(stravaWorkouts.userId, userId)
  );

  const safePage = Math.max(1, Math.floor(page));
  const offset = (safePage - 1) * PAGE_SIZE;

  const [countRow, items] = await Promise.all([
    db
      .select({
        count: sql<string>`COUNT(*)`,
      })
      .from(stravaWorkouts)
      .where(whereClause)
      .then((rows) => rows[0]),
    db
      .select({
        id: stravaWorkouts.id,
        name: stravaWorkouts.name,
        type: stravaWorkouts.type,
        distance: stravaWorkouts.distance,
        movingTime: stravaWorkouts.movingTime,
        averageSpeed: stravaWorkouts.averageSpeed,
        totalElevationGain: stravaWorkouts.totalElevationGain,
        startDate: stravaWorkouts.startDate,
      })
      .from(stravaWorkouts)
      .where(whereClause)
      .orderBy(desc(stravaWorkouts.startDate))
      .limit(PAGE_SIZE)
      .offset(offset),
  ]);

  const totalCount = Number(countRow?.count || 0);
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return {
    items,
    totalCount,
    totalPages,
    page: Math.min(safePage, totalPages),
    pageSize: PAGE_SIZE,
  };
}

/**
 * Busca TODAS as atividades de um usuário para um ano específico, sem paginação.
 * Usado pelo ActivityHeatmap para agrupar por dia independente da página.
 */
/**
 * Busca TODAS as atividades de um usuário para um ano específico, sem paginação.
 * Usado pelo ActivityHeatmap para agrupar por dia independente da página.
 *
 * Seleciona apenas os campos consumidos pelo heatmap (id, startDate, distance,
 * movingTime) para evitar trazer colunas desnecessárias.
 */
export async function fetchAllWorkoutsForYear({
  year,
  userId,
}: {
  year: string;
  userId: string;
}): Promise<WorkoutSummaryItem[]> {
  const typesFilter = [...BIKE_TYPES, ...RUN_TYPES];

  const startOfYear = `${year}-01-01`;
  const endOfYear = `${Number(year) + 1}-01-01`;

  const rows = await db
    .select({
      id: stravaWorkouts.id,
      distance: stravaWorkouts.distance,
      movingTime: stravaWorkouts.movingTime,
      startDate: stravaWorkouts.startDate,
    })
    .from(stravaWorkouts)
    .where(
      and(
        inArray(stravaWorkouts.type, typesFilter),
        sql`${stravaWorkouts.startDate} >= ${startOfYear}`,
        sql`${stravaWorkouts.startDate} < ${endOfYear}`,
        eq(stravaWorkouts.userId, userId)
      )
    )
    .orderBy(desc(stravaWorkouts.startDate));

  return rows.map((row) => ({
    id: row.id,
    name: "",
    type: null,
    distance: row.distance,
    movingTime: row.movingTime,
    averageSpeed: null,
    totalElevationGain: null,
    startDate: row.startDate,
  }));
}

export async function fetchRaceWorkouts({
  tab = "todas",
  year,
  userId,
}: {
  tab?: TabType;
  year?: string;
  userId: string;
}): Promise<RaceWorkoutItem[]> {
  const typesFilter =
    tab === "bike"
      ? BIKE_TYPES
      : tab === "corrida"
        ? RUN_TYPES
        : [...BIKE_TYPES, ...RUN_TYPES];

  const conditions = [inArray(stravaWorkouts.type, typesFilter), eq(stravaWorkouts.userId, userId)];

  if (year) {
    const startOfYear = `${year}-01-01`;
    const endOfYear = `${Number(year) + 1}-01-01`;
    conditions.push(
      sql`${stravaWorkouts.startDate} >= ${startOfYear}`,
      sql`${stravaWorkouts.startDate} < ${endOfYear}`,
    );
  }

  // Consulta inicial: apenas campos leves (sem JSONB pesado) para listagem.
  const rows = await db
    .select({
      id: stravaWorkouts.id,
      name: stravaWorkouts.name,
      type: stravaWorkouts.type,
      distance: stravaWorkouts.distance,
      movingTime: stravaWorkouts.movingTime,
      averageSpeed: stravaWorkouts.averageSpeed,
      totalElevationGain: stravaWorkouts.totalElevationGain,
      startDate: stravaWorkouts.startDate,
    })
    .from(stravaWorkouts)
    .where(and(...conditions))
    .orderBy(desc(stravaWorkouts.startDate));

  if (rows.length === 0) return [];

  // Segunda query: busca payloads JSONB apenas para os IDs candidatos, a fim de
  // aplicar a regra de negócio de detecção de prova (isRaceWorkoutRow) sem
  // carregar colunas pesadas na listagem principal.
  const rowsWithPayload = await db
    .select({
      id: stravaWorkouts.id,
      rawPayload: stravaWorkouts.rawPayload,
      detailedPayload: stravaWorkouts.detailedPayload,
    })
    .from(stravaWorkouts)
    .where(
      and(
        ...conditions,
        inArray(
          stravaWorkouts.id,
          rows.map((row) => row.id),
        ),
      )
    );

  const payloadById = new Map(
    rowsWithPayload.map((r) => [r.id, { rawPayload: r.rawPayload, detailedPayload: r.detailedPayload }]),
  );

  return rows
    .filter((row) => {
      const payload = payloadById.get(row.id);
      if (!payload) return false;
      return isRaceWorkoutRow({
        id: row.id,
        rawPayload: payload.rawPayload,
        detailedPayload: payload.detailedPayload,
      });
    })
    .map((row) => {
      const isBike = Boolean(row.type && BIKE_TYPES.includes(row.type));
      return {
        id: row.id,
        name: row.name,
        type: row.type,
        modality: isBike ? "bike" : "corrida",
        distanceMeters: Number(row.distance || 0),
        movingTime: row.movingTime,
        averageSpeed: row.averageSpeed,
        totalElevationGain: Number(row.totalElevationGain || 0),
        startDate: row.startDate,
        stravaUrl: `https://www.strava.com/activities/${row.id}`,
      };
    });
}