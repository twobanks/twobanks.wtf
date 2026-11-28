import Image from "next/image"
import TripMap from "@/components/viagens/TripMapLoader"
import TripElevationChart from "@/components/viagens/TripElevationChart"
import { EmptyState } from "@/components/patterns"
import { formatDatePtBr, formatElevation, getEnrichedTripBySlug } from "@/lib/viagens"
import { formatKm } from "@/lib/utils"
import { ArrowLeft, Calendar, Sunrise, Image as ImageIcon } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug_viagem: string }>
}): Promise<Metadata> {
  const { slug_viagem } = await params
  const trip = await getEnrichedTripBySlug(slug_viagem)
  if (!trip) return { title: "Viagem não encontrada" }
  return {
    title: trip.title,
    description: trip.subtitle ?? undefined,
    openGraph: {
      title: trip.title,
      description: trip.subtitle ?? undefined,
      type: "website",
      url: `/viagens/${trip.slug}`,
      images: trip.coverImage
        ? [
            {
              url: trip.coverImage,
              width: 1200,
              height: 630,
              alt: trip.title,
            },
          ]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: trip.title,
      description: trip.subtitle ?? undefined,
      images: trip.coverImage
        ? [{ url: trip.coverImage, alt: trip.title }]
        : undefined,
    },
    alternates: { canonical: `/viagens/${trip.slug}` },
  }
}

export default async function ViagemDetalhePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug_viagem: string }>
  searchParams: Promise<{ tab?: string }>
}) {
  const { slug_viagem } = await params
  const { tab } = await searchParams
  const trip = await getEnrichedTripBySlug(slug_viagem)

  if (!trip) notFound()

  const activeTab = tab === "roteiro" ? "roteiro" : "trajeto"

  const totalDistanceMeters =
    trip.status === "completed"
      ? trip.actualTotalDistanceMeters
      : trip.plannedTotalDistanceMeters
  const totalElevationGain =
    trip.status === "completed"
      ? trip.actualTotalElevationGain
      : trip.plannedTotalElevationGain
  const activityDays =
    trip.status === "completed"
      ? trip.completedDaysCount
      : trip.rideDaysCount

  const tripPhotosRes = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL ?? ""}/api/fotos/trip/${encodeURIComponent(trip.slug)}`,
    { cache: "no-store" }
  );
  const tripPhotos: TripPhoto[] = tripPhotosRes.ok
    ? (await tripPhotosRes.json()).photos ?? []
    : [];

  interface TripPhoto {
    id: string;
    title: string;
    imageUrl: string;
    displayDestinations: "fotos" | "viagens" | "both";
    tripSlug?: string | null;
    tripDaySlug?: string | null;
    createdAt: Date;
  }

  return (
    <main className="min-h-screen w-full overflow-x-hidden pt-6 pb-24 space-y-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
        <div>
          <Link
            href="/viagens"
            className="inline-flex items-center gap-2 text-sm text-subtle-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="size-4" />
            Todas as viagens
          </Link>
        </div>

        <header className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {trip.title}
          </h2>
          <p className="text-sm text-subtle-foreground">
            {formatDatePtBr(trip.startDate)} - {formatDatePtBr(trip.endDate)} • {trip.days.length} dias
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-6 text-xs sm:text-sm tabular-nums font-mono text-subtle-foreground">
            <span>
              Distância total{" "}
              <span className="text-foreground">
                {formatKm(totalDistanceMeters, 1)}
              </span>
            </span>
            <span>
              Elevação total{" "}
              <span className="text-foreground">+{formatElevation(totalElevationGain)}</span>
            </span>
            <span>
              Dias de atividade{" "}
              <span className="text-foreground">{activityDays}</span>
            </span>
          </div>
        </header>

        <div className="flex items-center gap-2 border-b border-border pb-4">
          <Link
            href={`/viagens/${trip.slug}?tab=trajeto`}
            className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === "trajeto"
                ? "bg-surface-2 text-foreground"
                : "text-subtle-foreground hover:text-foreground"
            }`}
          >
            Trajeto
          </Link>
          <Link
            href={`/viagens/${trip.slug}?tab=roteiro`}
            className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === "roteiro"
                ? "bg-surface-2 text-foreground"
                : "text-subtle-foreground hover:text-foreground"
            }`}
          >
            Roteiro
          </Link>
        </div>
      </div>

      {trip.days.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="Nenhuma etapa registrada nesta viagem."
          description="O roteiro de dias desta expedição ainda não foi cadastrado."
          className="min-h-[340px] flex flex-col items-center justify-center w-full"
        />
      ) : (
        <>
          {activeTab === "trajeto" ? (
            <>
              {/* Mapa alinhado ao container e sem bordas */}
              <section className="max-w-5xl mx-auto px-4 sm:px-6">
                <TripMap
                  tripSlug={trip.slug}
                  tripTitle={trip.title}
                  plannedPolyline={trip.plannedRoutePolyline}
                  plannedCoordinates={trip.plannedCoordinates}
                  plannedSegments={trip.plannedSegments}
                  days={trip.days}
                  pois={trip.pois}
                />
              </section>

              {trip.elevationProfile && trip.elevationProfile.length > 0 && (
                <section className="max-w-5xl mx-auto px-4 sm:px-6">
                  <TripElevationChart points={trip.elevationProfile} />
                </section>
              )}

              <section className="max-w-5xl mx-auto px-4 sm:px-6 space-y-4">
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                  Resumo técnico do percurso
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl border border-border bg-surface-1">
                    <p className="text-xs text-subtle-foreground">Distância total</p>
                    <p className="text-lg font-mono font-bold tabular-nums text-foreground">
                      {formatKm(totalDistanceMeters, 1)}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl border border-border bg-surface-1">
                    <p className="text-xs text-subtle-foreground">Elevação acumulada</p>
                    <p className="text-lg font-mono font-bold tabular-nums text-foreground">
                      +{formatElevation(totalElevationGain)}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl border border-border bg-surface-1">
                    <p className="text-xs text-subtle-foreground">Dias de atividade</p>
                    <p className="text-lg font-mono font-bold tabular-nums text-foreground">
                      {activityDays} de {trip.days.length}
                    </p>
                  </div>
                </div>
              </section>
            </>
          ) : (
            <section className="max-w-5xl mx-auto px-4 sm:px-6 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                Roteiro por dia
              </h2>
              <div className="divide-y divide-border rounded-2xl border border-border bg-surface-1 overflow-hidden">
                {trip.days.map((day) => {
                  const distance = day.isCompleted
                    ? day.actualDistanceMeters
                    : day.plannedDistanceMeters
                  const elevation = day.isCompleted
                    ? day.actualElevationGain
                    : day.plannedElevationGain
                  const route =
                    day.waypoints?.join(" → ") ||
                    `${day.origin} → ${day.destination}`

                  return (
                    <Link
                      key={day.slug}
                      href={`/viagens/${trip.slug}/${day.slug}`}
                      className="group flex flex-col px-6 py-4 hover:bg-surface-2/60 transition-colors border-b border-border/50 last:border-b-0"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-mono font-bold text-foreground">
                            Dia {String(day.dayNumber).padStart(2, "0")}
                          </span>
                          <span className="text-sm text-subtle-foreground">
                            {route}
                          </span>
                        </div>
                        <span className="text-xs font-mono text-brand-blue">
                          Detalhe →
                        </span>
                      </div>

                      <div className="mt-2 flex gap-4 items-center text-xs tabular-nums">
                        {day.dayType === "ride" && distance > 0 ? (
                          <>
                            <span className="font-medium text-foreground">
                              {formatKm(distance, 1)}
                            </span>
                            <span className="text-subtle-foreground">
                              +{formatElevation(elevation)}
                            </span>
                          </>
                        ) : (
                          <span className="text-subtle-foreground">
                            {day.summary || day.attractions?.join(", ") || "Dia sem pedal"}
                          </span>
                        )}

                        {day.sunAndMoon?.sunrise && (
                          <span className="flex items-center gap-1 text-subtle-foreground ml-auto">
                            <Sunrise className="size-3.5" />
                            {day.sunAndMoon.sunrise}
                          </span>
                        )}
                      </div>
                    </Link>
                  )
                })}
              </div>
            </section>
          )}
        </>
      )}
      {tripPhotos.length > 0 && (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground mb-4">
            Fotografias da Viagem
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {tripPhotos.map((photo) => (
              <div
                key={photo.id}
                className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-border bg-surface-1"
              >
                <Image
                  src={photo.imageUrl}
                  alt={photo.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 360px"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 via-black/20 to-transparent">
                  <h3 className="text-sm font-medium text-white">{photo.title}</h3>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
