"use client";

import {
  Activity,
  ArrowUpRight,
  Flame,
  MapPin,
  Timer,
} from "lucide-react";
import { Fragment, useEffect, useMemo, useRef } from "react";
import { formatDateBr, formatKm } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "@/components/ui/tooltip";
import { ModalityIcon } from "@/components/atividades/ModalityIcon";
import type { WorkoutSummaryItem } from "@/actions/atividades";

const WEEKDAY_LABELS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

// Cor \u00fanica do sistema (azul da marca) para todas as c\u00e9lulas com atividade.
// A distin\u00e7\u00e3o de intensidade fica por opacidade, mantendo a mesma base de cor.
const HEATMAP_LEVELS = [
  "bg-surface-2 border border-transparent", // 0 vazio
  "bg-brand-blue/30", // 1
  "bg-brand-blue/50", // 2
  "bg-brand-blue/70", // 3
  "bg-brand-blue", // 4
] as const;

function getSaoPauloDateKey(date: Date): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(date)
    .replace(/^(\d{2})\/(\d{2})\/(\d{4})$/, "$3-$2-$1");
}

function parseSaoPauloDate(isoOrDate: string): string {
  if (!isoOrDate) return "";
  const trimmed = isoOrDate.trim();
  // startDate \u00e9 uma data civil (dia do treino); extra\u00edmos apenas a
  // parte da data independentemente do formato de origem, evitando
  // deslocamentos de fuso que fariam 25/11 virar 24/11 em S\u00e3o Paulo.
  const datePart = trimmed.split("T")[0].split(" ")[0];

  const ymd = datePart.split("-").map(Number);
  if (ymd.length === 3 && ymd[0] && ymd[1] && ymd[2]) {
    return `${String(ymd[0]).padStart(4, "0")}-${String(ymd[1]).padStart(2, "0")}-${String(ymd[2]).padStart(2, "0")}`;
  }

  const dmy = datePart.split("/").map(Number);
  if (dmy.length === 3 && dmy[0] && dmy[1] && dmy[2]) {
    const [dd, mm, yyyy] = dmy;
    return `${String(yyyy).padStart(4, "0")}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}`;
  }

  return trimmed;
}

function formatDuration(seconds: number | null) {
  if (!seconds || seconds <= 0) return "—";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}min`;
}

interface DayStats {
  count: number;
  distanceKm: number;
  movingTimeSec: number;
  modalityCounts: Record<string, number>;
  dominantModality: string | null;
}

interface ActivityHeatmapProps {
  workouts: WorkoutSummaryItem[];
  year: string;
  modality?: "todas" | "bike" | "corrida";
}

export function ActivityHeatmap({
  workouts,
  year,
  modality = "todas",
}: ActivityHeatmapProps) {
  const yearNum = Number(year) || new Date().getFullYear();

  // Agrupa treinos por dia no fuso America/Sao_Paulo.
  const workoutsByDay = useMemo(() => {
    const map = new Map<string, WorkoutSummaryItem[]>();
    for (const w of workouts) {
      const dayKey = parseSaoPauloDate(w.startDate);
      if (!dayKey) continue;
      const existing = map.get(dayKey) ?? [];
      existing.push(w);
      map.set(dayKey, existing);
    }
    return map;
  }, [workouts]);

  const dayStatsResult = useMemo(() => {
    const stats = new Map<string, DayStats>();
    // Contagem global de atividades por modalidade no ano.
    const modalityYearCounts: Record<string, number> = {};
    for (const [key, items] of workoutsByDay) {
      const distanceKm = items.reduce(
        (sum, w) => sum + Number(w.distance || 0) / 1000,
        0
      );
      const movingTimeSec = items.reduce(
        (sum, w) => sum + Number(w.movingTime || 0),
        0
      );
      const modalityCounts: Record<string, number> = {};
      for (const w of items) {
        const m = w.type || "Outro";
        modalityCounts[m] = (modalityCounts[m] || 0) + 1;
        modalityYearCounts[m] = (modalityYearCounts[m] || 0) + 1;
      }
      // Modalidade dominante do dia = a de maior frequência nesse dia.
      let dominantModality: string | null = null;
      let dominantCount = 0;
      for (const [m, c] of Object.entries(modalityCounts)) {
        if (c > dominantCount) {
          dominantCount = c;
          dominantModality = m;
        }
      }
      stats.set(key, {
        count: items.length,
        distanceKm,
        movingTimeSec,
        modalityCounts,
        dominantModality,
      });
    }
    return { stats, modalityYearCounts };
  }, [workoutsByDay]);

  const dayStats = dayStatsResult.stats;
  const modalityYearCounts = dayStatsResult.modalityYearCounts;

  // Frequência anual por modalidade (apenas quando modality === "todas").
  // A modalidade mais praticada no ano recebe o tom azul mais escuro;
  // as menos frequentes, tons mais claros.
  const modalityEntries = Object.entries(modalityYearCounts).sort(
    (a, b) => b[1] - a[1]
  );
  const maxModalityCount =
    modalityEntries.length > 0 ? modalityEntries[0][1] : 0;

  // Máximo de treinos em um único dia (para escala quando uma
  // modalidade específica está selecionada).
  const maxDayCount = useMemo(() => {
    let max = 0;
    for (const s of dayStats.values()) max = Math.max(max, s.count);
    return max;
  }, [dayStats]);

  // Nível de intensidade para cada célula do heatmap.
  // - modality === "todas": escala pela frequência anual da modalidade
  //   dominante do dia (tom mais escuro = modalidade mais praticada no ano).
  // - modality === "bike" | "corrida": escala pelo count de treinos do
  //   próprio dia (já filtrado pela modalidade no componente pai).
  const levelFor = (
    mod: string | null,
    dayCount: number
  ) => {
    if (!mod) return 0;

    if (modality === "todas") {
      const count = modalityYearCounts[mod] || 0;
      if (count <= 0 || !maxModalityCount) return 1;
      return Math.min(4, Math.ceil((count / maxModalityCount) * 4));
    }

    // Modalidade específica selecionada: escala pelo count do dia.
    if (dayCount <= 0 || !maxDayCount) return 1;
    return Math.min(4, Math.ceil((dayCount / maxDayCount) * 4));
  };

  // Grade: colunas = semanas, 7 linhas = dias da semana (segunda a domingo).
  const startOfYear = new Date(yearNum, 0, 1);
  const endOfYear = new Date(yearNum, 11, 31);
  const startWeekday = (startOfYear.getDay() + 6) % 7; // segunda = 0
  const gridStart = new Date(startOfYear);
  gridStart.setDate(gridStart.getDate() - startWeekday);

  const weeks: Date[][] = [];
  const cursor = new Date(gridStart);
  while (cursor <= endOfYear) {
    const week: Date[] = [];
    for (let i = 0; i < 7; i++) {
      week.push(new Date(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(week);
  }

  const todayKey = getSaoPauloDateKey(new Date());
  const activeDays = dayStats.size;

  const gridRef = useRef<HTMLDivElement>(null);

  // Posiciona o scroll no final (meses mais recentes) quando houver overflow
  // horizontal, apenas no mount e apenas se o conteúdo exceder o visível.
  useEffect(() => {
    const el = gridRef.current;
    if (el && el.scrollWidth > el.clientWidth) {
      el.scrollLeft = el.scrollWidth - el.clientWidth;
    }
  }, [weeks.length]);

  // Rótulos dos meses: apenas os que pertencem ao ano selecionado,
  // alinhados à coluna da semana em que o mês começa.
  const MONTH_LABELS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
  const monthLabels: { label: string; col: number }[] = [];
  let lastMonth = -1;
  weeks.forEach((week, weekIdx) => {
    week.forEach((day) => {
      const m = day.getMonth();
      const d = day.getDate();
      // Só considera o rótulo se o dia pertence ao ano selecionado
      // e está nos primeiros 7 dias do mês (início da semana de calendário).
      if (day.getFullYear() !== yearNum) return;
      if (m !== lastMonth && d <= 7) {
        monthLabels.push({ label: MONTH_LABELS[m], col: weekIdx + 2 });
        lastMonth = m;
      }
    });
  });

  return (
    <TooltipProvider>
      <Card className="w-full">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="size-4 text-muted-foreground" />
              <CardTitle>Treinos de {year}</CardTitle>
            </div>
            <Badge variant="outline" className="flex items-center gap-1.5">
              <Flame className="size-3.5 text-amber-400" />
              {activeDays} dia{activeDays !== 1 ? "s" : ""} com treino
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-0 pb-2">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between text-[10px] uppercase font-semibold text-subtle-foreground mb-1">
              <div className="flex-1" />
              <div className="flex items-center gap-2">
                <span className="mr-1">Menos</span>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4].map((l) => (
                    <div
                      key={l}
                      className={`w-1.5 h-1.5 rounded ${HEATMAP_LEVELS[l]}`}
                    />
                  ))}
                </div>
                <span className="ml-1">Mais</span>
              </div>
            </div>

            {/* Grade anual: colunas = semanas, linhas = dias da semana.
                 Quadradinhos maiores e espaçamento compacto entre eles.
                 No mobile, o grid rola horizontalmente para manter as
                 células com tamanho legível. */}
            <div className="overflow-x-auto pb-2 min-w-[660px] md:min-w-0 w-full" ref={gridRef}>
              <div
                className="grid gap-[2px] w-full min-w-0"
                style={{
                  gridTemplateColumns: `minmax(0, 20px) repeat(${weeks.length}, minmax(0, 1fr))`,
                }}
              >
              {/* Cabeçalho dos meses (linha 1) alinhado à semana de início de cada mês */}
              {monthLabels.map((m, i) => (
                <div
                  key={i}
                  className="text-[10px] text-center text-subtle-foreground font-medium tracking-tight whitespace-nowrap"
                  style={{ gridColumn: m.col, gridRow: 1 }}
                >
                  {m.label}
                </div>
              ))}

              {/* Rótulos dos dias da semana (coluna 1) + células (linhas 2..8) */}
              {WEEKDAY_LABELS.map((label, dayIdx) => (
                <Fragment key={`weekday-row-${dayIdx}`}>
                  <div
                    key={`weekday-${dayIdx}`}
                    className="text-[9px] text-center text-subtle-foreground font-medium w-6 pr-1.5 whitespace-nowrap"
                    style={{ gridColumn: 1, gridRow: dayIdx + 2 }}
                  >
                    {label}
                  </div>
                  {weeks.map((week, weekIdx) => (
                    <div
                      key={week[0].getTime()}
                      style={{ gridColumn: weekIdx + 2, gridRow: dayIdx + 2 }}
                      className="min-w-0"
                    >
                      <HeatmapCell
                        key={week[dayIdx].getTime()}
                        day={week[dayIdx]}
                        workoutsByDay={workoutsByDay}
                        dayStats={dayStats}
                        levelFor={levelFor}
                        todayKey={todayKey}
                      />
                    </div>
                  ))}
                </Fragment>
              ))}
            </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}

interface HeatmapCellProps {
  day: Date;
  workoutsByDay: Map<string, WorkoutSummaryItem[]>;
  dayStats: Map<string, DayStats>;
  levelFor: (mod: string | null, dayCount: number) => number;
  todayKey: string;
}

function HeatmapCell({
  day,
  workoutsByDay,
  dayStats,
  levelFor,
  todayKey,
}: HeatmapCellProps) {
  const dateKey = getSaoPauloDateKey(day);
  const isToday = dateKey === todayKey;
  const dayWorkouts = workoutsByDay.get(dateKey) ?? [];
  const hasActivity = dayWorkouts.length > 0;
  const stats = dayStats.get(dateKey);
  const count = stats?.count ?? 0;
  const distanceKm = stats?.distanceKm ?? 0;
  const movingTimeSec = stats?.movingTimeSec ?? 0;
  const level = levelFor(stats?.dominantModality ?? null, count);

  const dateBr = formatDateBr(dateKey);

  return (
    <Tooltip>
      <TooltipTrigger>
        <div className="relative w-full aspect-square min-w-[9px]">
          {hasActivity ? (
            <div
              className={`w-full aspect-square rounded-[2px] transition-colors ${HEATMAP_LEVELS[level]} ${
                isToday ? "ring-1 ring-ring" : ""
              }`}
            />
          ) : (
            <div
              className={`w-full aspect-square rounded-[2px] border border-transparent ${HEATMAP_LEVELS[level]}`}
            />
          )}
        </div>
      </TooltipTrigger>
      <TooltipContent
        className="bg-popover border border-border text-popover-foreground p-3.5 shadow-lg min-w-[230px] max-w-[calc(100vw-2rem)] space-y-2"
        sideOffset={8}
      >
        <div className="flex flex-col space-y-1.5 text-xs leading-none">
          {/* Cabeçalho com a data em destaque + link para o Strava */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <span className="font-semibold text-popover-foreground">{dateBr}</span>
              {isToday && (
                <span className="text-[10px] font-medium text-popover-foreground/70">
                  (hoje)
                </span>
              )}
            </div>
            {count > 0 && dayWorkouts[0]?.id && (
              <a
                href={`https://www.strava.com/activities/${dayWorkouts[0].id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[10px] font-medium text-brand-blue hover:underline"
                aria-label="Ver atividade no Strava"
              >
                Ver no Strava
                <ArrowUpRight className="size-3" />
              </a>
            )}
          </div>

          {count > 0 ? (
            <>
              {/* Nome da atividade + ícone da modalidade */}
              <div className="flex items-center gap-2">
                <ModalityIcon
                  type={dayWorkouts[0]?.type ?? null}
                  className="size-4 shrink-0"
                />
                <span className="font-medium text-popover-foreground truncate">
                  {dayWorkouts[0]?.name ?? "Atividade"}
                </span>
              </div>

              {/* Linha única e limpa com distância e tempo */}
              <div className="flex items-center gap-2">
                <MapPin className="size-2.5 text-popover-foreground/60 shrink-0" />
                <span className="text-popover-foreground/80 tabular-nums">
                  {formatKm(Math.round(distanceKm * 1000))}
                </span>
                <span className="text-[10px] text-popover-foreground/50 mx-1">
                  •
                </span>
                <Timer className="size-2.5 text-popover-foreground/60 shrink-0" />
                <span className="text-popover-foreground/80">
                  {formatDuration(movingTimeSec)}
                </span>
              </div>
            </>
          ) : (
            <p className="text-[10px] text-popover-foreground/60">
              Sem treino neste dia
            </p>
          )}
        </div>
      </TooltipContent>
    </Tooltip>
  );
}
