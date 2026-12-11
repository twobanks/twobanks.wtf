"use client";

import { cn } from "@/lib/utils";
import polyline from "@mapbox/polyline";
import { useMemo } from "react";

interface RoutePolylineProps {
  /** Polyline codificado (Google Encoded Polyline) da rota/GPX do treino. */
  mapPolyline: string | null;
  className?: string;
}

/**
 * Renderiza a rota tracejada (polyline SVG) de um treino a partir do
 * `summary_polyline` do Strava. Reutiliza o padrão de decodificação
 * (`@mapbox/polyline`) já utilizado por `StravaMap` e `TripMap`.
 * Exibe um estado vazio limpo quando não há geometria disponível.
 */
export function RoutePolyline({
  mapPolyline,
  className,
}: RoutePolylineProps) {
  const coords = useMemo(() => {
    if (!mapPolyline) return null;
    try {
      const decoded = polyline.decode(mapPolyline);
      return decoded.length > 0 ? (decoded as [number, number][]) : null;
    } catch {
      return null;
    }
  }, [mapPolyline]);

  // Sem geometria: fallback limpo, sem quebrar o layout do card.
  if (!coords) {
    return (
      <div
        className={cn(
          "h-44 w-full flex items-center justify-center rounded-lg border border-border/60 bg-surface-1 text-[10px] text-muted-foreground",
          className
        )}
      >
        Sem dados de rota
      </div>
    );
  }

  const lats = coords.map((c) => c[0]);
  const lngs = coords.map((c) => c[1]);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);

  const padLat = (maxLat - minLat) * 0.15 || 0.005;
  const padLng = (maxLng - minLng) * 0.15 || 0.005;

  const viewBox = [
    minLng - padLng,
    minLat - padLat,
    maxLng - minLng + 2 * padLng,
    maxLat - minLat + 2 * padLat,
  ].join(",");

  const points = coords.map(([lat, lng]) => `${lng},${lat}`).join(" ");

  return (
    <div
      className={cn(
        "relative h-44 w-full rounded-lg border border-border bg-background overflow-hidden",
        className
      )}
    >
      <svg
        className="absolute inset-0 w-full h-full text-brand-blue"
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        aria-label="Rota do percurso"
      >
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="6 4"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.7"
          points={points}
        />
        <circle cx={coords[0][1]} cy={coords[0][0]} r="2.5" fill="#10b981" />
        <circle
          cx={coords[coords.length - 1][1]}
          cy={coords[coords.length - 1][0]}
          r="2.5"
          fill="#ef4444"
        />
      </svg>
    </div>
  );
}
