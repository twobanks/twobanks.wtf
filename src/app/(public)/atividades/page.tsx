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
import { and, eq, inArray, sql } from "drizzle-orm";
import type { Metadata } from "next";
import { fetchStravaAthleteStats } from "@/lib/strava";

export const metadata: Metadata = {
  title: "Atividades",
  description:
    "Histórico de atividades físicas: treinos, provas, distância acumulada por modalidade e ano.",
  openGraph: {
    title: "Atividades",
    description:
      "Acompanhe suas atividades físicas registradas, por modalidade e ano.",
    type: "website",
    url: "/atividades",
  },
  twitter: {
    card: "summary",
    title: "Atividades",
    description:
      "Acompanhe suas atividades físicas registradas, por modalidade e ano.",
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
  const [summaryRow, yearlyRows] = await Promise.all([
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
    metersByYear,
  };
}

interface StravaAthleteSummary {
  run: {
    distanceKm: number;
    elevationM: number;
    timeSeconds: number;
    count: number;
  };
  ride: {
    distanceKm: number;
    elevationM: number;
    timeSeconds: number;
    count: number;
  };
  other: {
    distanceKm: number;
    elevationM: number;
    timeSeconds: number;
    count: number;
  };
  total: {
    distanceKm: number;
    elevationM: number;
    timeSeconds: number;
    count: number;
  };
}

async function getStravaAthleteSummary(
  _userId: string,
): Promise<StravaAthleteSummary | null> {
  try {
    const result = await fetchStravaAthleteStats();
    if (!result.stats) return null;

    const { stats } = result;
    const metersToKm = (m: number) => Math.round(m / 1000);

    const runTotals = stats.all_run_totals;
    const rideTotals = stats.all_ride_totals;
    const swimTotals = stats.all_swim_totals;

    return {
      run: {
        distanceKm: metersToKm(runTotals.distance || 0),
        elevationM: Math.round(runTotals.elevation_gain || 0),
        timeSeconds: runTotals.moving_time || 0,
        count: runTotals.count || 0,
      },
      ride: {
        distanceKm: metersToKm(rideTotals.distance || 0),
        elevationM: Math.round(rideTotals.elevation_gain || 0),
        timeSeconds: rideTotals.moving_time || 0,
        count: rideTotals.count || 0,
      },
      other: {
        distanceKm: metersToKm(swimTotals.distance || 0),
        elevationM: Math.round(swimTotals.elevation_gain || 0),
        timeSeconds: swimTotals.moving_time || 0,
        count: swimTotals.count || 0,
      },
      total: {
        distanceKm:
          metersToKm(
            (runTotals.distance || 0) +
              (rideTotals.distance || 0) +
              (swimTotals.distance || 0)
          ),
        elevationM:
          Math.round(
            (runTotals.elevation_gain || 0) +
              (rideTotals.elevation_gain || 0) +
              (swimTotals.elevation_gain || 0)
          ),
        timeSeconds:
          (runTotals.moving_time || 0) +
          (rideTotals.moving_time || 0) +
          (swimTotals.moving_time || 0),
        count:
          (runTotals.count || 0) +
          (rideTotals.count || 0) +
          (swimTotals.count || 0),
      },
    };
  } catch (_error) {
    console.warn("Erro ao buscar estatísticas do atleta Strava:", _error);
    return null;
  }
}

export default async function AtividadesPage() {
  const userId = await getPublicOwnerId();
  const currentYear = String(new Date().getFullYear());

  const [bikeData, runData, initialWorkoutsPage, initialRaceWorkouts, allWorkouts, athleteStats, initialGear] =
    await Promise.all([
      getModalityDataset(BIKE_TYPES, userId),
      getModalityDataset(RUN_TYPES, userId),
      fetchWorkoutsPage({ tab: "todas", year: currentYear, page: 1, userId }),
      fetchRaceWorkouts({ tab: "todas", userId }),
      fetchAllWorkoutsForYear({ year: currentYear, userId }),
      getStravaAthleteSummary(userId),
      fetchGear({ userId, status: "active" }),
    ]);

  const availableYears = Array.from(
    new Set([
      currentYear,
      ...Object.keys(bikeData.metersByYear),
      ...Object.keys(runData.metersByYear),
    ])
  ).sort((a, b) => Number(b) - Number(a));

  return (
    <AtividadesView
      availableYears={availableYears}
      defaultYear={currentYear}
      bikeData={bikeData}
      runData={runData}
      initialWorkoutsPage={initialWorkoutsPage}
      initialRaceWorkouts={initialRaceWorkouts}
      allWorkouts={allWorkouts}
      userId={userId}
      athleteStats={athleteStats}
      initialGear={initialGear}
    />
  );
}