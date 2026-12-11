import { getPublicOwnerId } from "@/lib/authz";
import {
  fetchAllWorkoutsForYear,
  fetchRaceWorkouts,
  fetchWorkoutsPage,
} from "@/actions/atividades";
import { fetchGear } from "@/actions/gear";
import { AtividadesView, ModalityDataset } from "@/components/AtividadesView";
import { db } from "@/db";
import { stravaWorkouts } from "@/db/schema";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Treinos",
  description:
    "Histórico de treinos e atividades físicas: distância acumulada por modalidade e ano.",
  openGraph: {
    title: "Treinos",
    description:
      "Acompanhe seus treinos e atividades físicas registradas, por modalidade e ano.",
    type: "website",
    url: "/treinos",
  },
  twitter: {
    card: "summary",
    title: "Treinos",
    description:
      "Acompanhe seus treinos e atividades físicas registradas, por modalidade e ano.",
  },
};

export const revalidate = 300;

const BIKE_TYPES = [
  "Ride",
  "MountainBikeRide",
  "GravelRide",
  "VirtualRide",
  "EBikeRide",
];
const RUN_TYPES = ["Run", "TrailRun", "VirtualRun"];

async function getModalityDataset(types: string[], userId: string): Promise<ModalityDataset> {
  // Query 1: resumo total + maior distância + breakdown por ano em uma só passagem,
  // usando window functions (SUM OVER / MAX OVER) para evitar varreduras duplicadas.
  const aggregated = await db
    .select({
      year: sql<string>`SUBSTRING(${stravaWorkouts.startDate}, 1, 4)`,
      meters: sql<string>`COALESCE(SUM(CAST(${stravaWorkouts.distance} AS DOUBLE PRECISION)), 0)`,
      totalMeters: sql<string>`COALESCE(SUM(SUM(CAST(${stravaWorkouts.distance} AS DOUBLE PRECISION))) OVER (), 0)`,
      maxMeters: sql<string>`COALESCE(MAX(CAST(${stravaWorkouts.distance} AS DOUBLE PRECISION)) OVER (), 0)`,
    })
    .from(stravaWorkouts)
    .where(
      and(
        inArray(stravaWorkouts.type, types),
        eq(stravaWorkouts.userId, userId)
      )
    )
    .groupBy(sql`SUBSTRING(${stravaWorkouts.startDate}, 1, 4)`);

  // Query 2: atividade de maior distância (ORDER BY + LIMIT 1).
  const maxActivityRow = await db
    .select({
      id: stravaWorkouts.id,
      name: stravaWorkouts.name,
      distance: stravaWorkouts.distance,
      averageSpeed: stravaWorkouts.averageSpeed,
      movingTime: stravaWorkouts.movingTime,
      elapsedTime: stravaWorkouts.elapsedTime,
      totalElevationGain: stravaWorkouts.totalElevationGain,
      startDate: stravaWorkouts.startDate,
    })
    .from(stravaWorkouts)
    .where(
      and(
        inArray(stravaWorkouts.type, types),
        eq(stravaWorkouts.userId, userId)
      )
    )
    .orderBy(desc(sql`CAST(${stravaWorkouts.distance} AS DOUBLE PRECISION)`))
    .limit(1)
    .then((rows) => rows[0]);

  const metersByYear: Record<string, number> = {};
  let totalMeters = 0;
  let maxMeters = 0;

  for (const row of aggregated) {
    if (row.year) {
      metersByYear[row.year] = Number(row.meters || 0);
    }
    // Os valores de window function se repetem em cada linha; pega da primeira.
    totalMeters = Number(row.totalMeters || 0);
    maxMeters = Number(row.maxMeters || 0);
  }

  return {
    totalMeters,
    maxMeters,
    maxActivityId: maxActivityRow?.id ?? null,
    maxActivityName: maxActivityRow?.name ?? null,
    maxActivityDistance:
      maxActivityRow?.distance != null ? Number(maxActivityRow.distance) : null,
    maxActivityAverageSpeed: maxActivityRow?.averageSpeed ?? null,
    maxActivityMovingTime: maxActivityRow?.movingTime ?? null,
    maxActivityElapsedTime:
      maxActivityRow?.elapsedTime != null ? Number(maxActivityRow.elapsedTime) : null,
    maxActivityTotalElevationGain:
      maxActivityRow?.totalElevationGain != null
        ? Number(maxActivityRow.totalElevationGain)
        : null,
    maxActivityStartDate: maxActivityRow?.startDate ?? null,
    metersByYear,
  };
}

export default async function TreinosPage() {
  const userId = await getPublicOwnerId();
  const currentYear = String(new Date().getFullYear());

  const [bikeData, runData, initialWorkoutsPage, initialRaceWorkouts, allWorkouts, initialGear] =
    await Promise.all([
      getModalityDataset(BIKE_TYPES, userId),
      getModalityDataset(RUN_TYPES, userId),
      fetchWorkoutsPage({ tab: "todas", year: currentYear, page: 1, userId }),
      fetchRaceWorkouts({ tab: "todas", year: currentYear, userId }),
      fetchAllWorkoutsForYear({ year: currentYear, userId }),
      fetchGear({ userId }),
    ]);

  const availableYears = Array.from(
    new Set([
      currentYear,
      ...Object.keys(bikeData.metersByYear),
      ...Object.keys(runData.metersByYear),
    ])
  ).sort((a, b) => Number(b) - Number(a));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
      <AtividadesView
      availableYears={availableYears}
      defaultYear={currentYear}
      bikeData={bikeData}
      runData={runData}
      initialWorkoutsPage={initialWorkoutsPage}
      initialRaceWorkouts={initialRaceWorkouts}
      allWorkouts={allWorkouts}
      userId={userId}
      initialGear={initialGear}
    />
    </div>
  );
}
