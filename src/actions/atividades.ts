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
      name: stravaWorkouts.name,
      type: stravaWorkouts.type,
      distance: stravaWorkouts.distance,
      movingTime: stravaWorkouts.movingTime,
      averageSpeed: stravaWorkouts.averageSpeed,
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
    name: row.name ?? "",
    type: row.type ?? null,
    distance: row.distance,
    movingTime: row.movingTime,
    averageSpeed: row.averageSpeed ?? null,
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

  const conditions = [
    inArray(stravaWorkouts.type, typesFilter),
    eq(stravaWorkouts.userId, userId),
    // Filtra provas diretamente no SQL via JSONB (workout_type 1 = corrida, 11 = ciclismo),
    // evitando trazer colunas JSONB pesadas e filtrar em JS depois.
    sql`(
      (${stravaWorkouts.rawPayload}->>'workout_type') IN ('1', '11')
      OR (${stravaWorkouts.detailedPayload}->>'workout_type') IN ('1', '11')
    )`,
  ];

  if (year) {
    const startOfYear = `${year}-01-01`;
    const endOfYear = `${Number(year) + 1}-01-01`;
    conditions.push(
      sql`${stravaWorkouts.startDate} >= ${startOfYear}`,
      sql`${stravaWorkouts.startDate} < ${endOfYear}`,
    );
  }

  // Consulta única: campos leves + filtro de prova no SQL. Sem segunda query
  // para buscar payloads JSONB, sem filtro em JS.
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

  return rows.map((row) => {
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