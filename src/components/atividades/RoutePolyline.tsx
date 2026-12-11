"use client";

import { cn } from "@/lib/utils";
import polyline from "@mapbox/polyline";
import { useMemo } from "react";

interface RoutePolylineProps {
  /** Polyline codificado (Google Encoded Polyline) da rota/GPX do treino. */
  mapPolyline: string | null;
  className?: string;
  /** Remove a borda do container (útil quando o SVG encosta no topo do card). */
  borderless?: boolean;
}

const VIEWBOX_WIDTH = 360;
const VIEWBOX_HEIGHT = 200;

/**
 * Componente leve em SVG puro que desenha apenas o traçado sólido da
 * polyline da atividade (`mapPolyline`), sobre um fundo sólido neutro do
 * sistema (`bg-background`). Sem mapa de fundo, sem cidades, sem marca
 * d'água do Mapbox e sem tooltip/interatividade.
 *
 * Correções:
 * 1. viewBox fixo em espaço de pixels (`0 0 320 140`) com coordenadas
 *    normalizadas e arredondadas (`toFixed(2)`), de modo que
 *    `strokeWidth="2.5"` represente exatamente 2,5 unidades de pixel e
 *    não preencha a área com azul sólido.
 * 2. Coordenadas determinísticas eliminam qualquer diferença de ponto
 *    flutuante entre SSR e Client (zero hydration mismatch).
 * 3. Animação leve de desenho da rota via CSS (`stroke-dashoffset`),
 *    respeitando `prefers-reduced-motion` — sem useEffect/setState.
 */
export function RoutePolyline({
  mapPolyline,
  className,
  borderless = false,
}: RoutePolylineProps) {
  const path = useMemo(() => {
    if (!mapPolyline) return null;
    try {
      const decoded = polyline.decode(mapPolyline);
      if (!decoded || decoded.length < 2) return null;

      const coords = decoded as [number, number][];

      // Latitude central para projeção equirretangular (não distorce proporção).
      const lats = coords.map((c) => c[0]);
      const centerLat = (Math.min(...lats) + Math.max(...lats)) / 2;
      const centerLatRad = (centerLat * Math.PI) / 180;

      // Projeção: x = lng * cos(centerLat), y = -lat (inverte Y do SVG).
      const projected = coords.map(([lat, lng]) => [
        lng * Math.cos(centerLatRad),
        -lat,
      ] as [number, number]);

      const xs = projected.map((p) => p[0]);
      const ys = projected.map((p) => p[1]);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);

      const spanX = maxX - minX || 1;
      const spanY = maxY - minY || 1;

      const PADDING = 24;
      const usableWidth = VIEWBOX_WIDTH - 2 * PADDING; // 312
      const usableHeight = VIEWBOX_HEIGHT - 2 * PADDING; // 152

      const scale = Math.min(usableWidth / spanX, usableHeight / spanY);

      // Centro real do bounding box dos pontos projetados.
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;

      // Centro do viewBox.
      const vbCx = VIEWBOX_WIDTH / 2; // 160
      const vbCy = VIEWBOX_HEIGHT / 2; // 70

      // Coordenadas determinísticas (toFixed) -> zero hydration mismatch.
      const d = projected
        .map(([x, y], i) => {
          const px = vbCx + (x - cx) * scale;
          const py = vbCy + (y - cy) * scale;
          return `${i === 0 ? "M" : "L"}${px.toFixed(2)} ${py.toFixed(2)}`;
        })
        .join(" ");

      return d;
    } catch {
      return null;
    }
  }, [mapPolyline]);

  // Fallback limpo: sem geometria ou menos de 2 pontos.
  if (!path) {
    return (
      <div
        className={cn(
          "h-56 w-full flex items-center justify-center bg-background text-[10px] text-muted-foreground",
          borderless ? "rounded-none border-0" : "rounded-lg border border-border/60",
          className
        )}
      >
        Sem dados de rota
      </div>
    );
  }

  return (
    <div
      className={cn(
        "h-56 w-full bg-background overflow-hidden",
        borderless ? "rounded-none border-0" : "rounded-lg border border-border",
        className
      )}
    >
      <svg
        className="w-full h-full block"
        width={VIEWBOX_WIDTH}
        height={VIEWBOX_HEIGHT}
        viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        aria-label="Rota do percurso"
      >
        <path
          d={path}
          fill="none"
          stroke="#5EACCF"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength="1"
          className="route-path"
        />
      </svg>
      <style jsx>{`
        .route-path {
          stroke-dasharray: 1;
          stroke-dashoffset: 1;
          animation: drawRoute 1.2s ease-out forwards;
        }
        @keyframes drawRoute {
          to {
            stroke-dashoffset: 0;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .route-path {
            animation: none;
            stroke-dashoffset: 0;
          }
        }
      `}</style>
    </div>
  );
}

