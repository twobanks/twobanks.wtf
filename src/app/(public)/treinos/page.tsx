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

export const dynamic = "force-dynamic";

const BIKE_TYPES = [
  "Ride",
  "MountainBikeRide",
  "GravelRide",
  "VirtualRide",
  "EBikeRide",
];
const RUN_TYPES = ["Run", "TrailRun", "VirtualRun"];

async function getModalityDataset(types: string[], userId: string): Promise<ModalityDataset> {
  const [summaryRow, yearlyRows, maxActivityRow] = await Promise.all([
    db
      .select({
        totalMeters: sql<string>`COALESCE(SUM(CAST(${stravaWorkouts.distance} AS DOUBLE PRECISION)), 0)`,
        maxMeters: sql<string>`COALESCE(MAX(CAST(${stravaWorkouts.distance} AS DOUBLE PRECISION)), 0)`,
      })
      .from(stravaWorkouts)
      .where(
        and(
          inArray(stravaWorkouts.type, types),
          eq(stravaWorkouts.userId, userId)
        )
      )
      .then((rows) => rows[0]),
    db
      .select({
        year: sql<string>`SUBSTRING(${stravaWorkouts.startDate}, 1, 4)`,
        meters: sql<string>`COALESCE(SUM(CAST(${stravaWorkouts.distance} AS DOUBLE PRECISION)), 0)`,
      })
      .from(stravaWorkouts)
      .where(
        and(
          inArray(stravaWorkouts.type, types),
          eq(stravaWorkouts.userId, userId)
        )
      )
      .groupBy(sql`SUBSTRING(${stravaWorkouts.startDate}, 1, 4)`),
    db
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
      .then((rows) => rows[0]),
  ]);

  const metersByYear: Record<string, number> = {};
  for (const row of yearlyRows) {
    if (row.year) {
      metersByYear[row.year] = Number(row.meters || 0);
    }
  }

  return {
    totalMeters: Number(summaryRow?.totalMeters || 0),
    maxMeters: Number(summaryRow?.maxMeters || 0),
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
      fetchRaceWorkouts({ tab: "todas", userId }),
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
