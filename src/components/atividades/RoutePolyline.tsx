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
 * Componente leve em SVG puro que desenha apenas o traçado sólido da
 * polyline da atividade (`mapPolyline`), sobre um fundo sólido neutro do
 * sistema (`bg-surface-2`). Sem mapa de fundo, sem cidades, sem
 * marca d'água do Mapbox e sem interatividade/tooltip.
 *
 * A decodificação reutiliza o mesmo padrão (`@mapbox/polyline`) já usado
 * pelo `StravaMap`. Aplica compensação de latitude (`cos(lat)`) para não
 * distorcer a proporção geográfica e centraliza o traçado em um `viewBox`
 * com margem interna (~15%).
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

  // Fallback limpo: sem geometria, exibe apenas uma mensagem discreta.
  if (!coords) {
    return (
      <div
        className={cn(
          "h-44 w-full flex items-center justify-center rounded-lg border border-border/60 bg-surface-2 text-[10px] text-muted-foreground",
          className
        )}
      >
        Sem dados de rota
      </div>
    );
  }

  // Aplica compensação de latitude (projeção equirretangular) para não
  // distorcer a proporção geográfica em latitudes mais altas.
  const projected = coords.map(([lat, lng]) => [lng, lat * Math.cos((lat * Math.PI) / 180)] as [number, number]);

  const xs = projected.map((p) => p[0]);
  const ys = projected.map((p) => p[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  const padX = (maxX - minX) * 0.15 || 0.005;
  const padY = (maxY - minY) * 0.15 || 0.005;

  const viewBox = [minX - padX, minY - padY, maxX - minX + 2 * padX, maxY - minY + 2 * padY].join(",");

  const points = projected.map(([x, y]) => `${x},${y}`).join(" ");

  return (
    <div
      className={cn(
        "h-44 w-full rounded-lg border border-border bg-surface-2 overflow-hidden",
        className
      )}
    >
      <svg
        className="w-full h-full"
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        aria-label="Rota do percurso"
      >
        <polyline
          fill="none"
          stroke="#5EACCF"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
      </svg>
    </div>
  );
}
