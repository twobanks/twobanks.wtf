"use client";

import {
  ChevronLeft,
  ChevronRight,
  Flame,
  MapPin,
  Timer as TimerIcon,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { WorkoutSummaryItem } from "@/actions/atividades";

const WEEKDAY_LABELS = ["S", "T", "Q", "Q", "S", "S", "D"];

const MONTH_NAMES_PT = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

function getSaoPauloDateString(date: Date): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function parseSaoPauloDate(isoOrDate: string): string {
  if (!isoOrDate) return "";

  // Tenta interpretar como ISO completo com hora (YYYY-MM-DDTHH:mm:ss...)
  // new Date() com string ISO é interpretado como UTC, o que é correto aqui
  // pois o fuso será corrigido por getSaoPauloDateString
  const isoDate = new Date(isoOrDate);
  if (!isNaN(isoDate.getTime()) && isoOrDate.includes("T")) {
    return getSaoPauloDateString(isoDate);
  }

  // Tenta como YYYY-MM-DD (apenas data, sem hora)
  // IMPORTANTE: new Date("2026-11-25") é interpretado como UTC meia-noite,
  // o que em São Paulo (UTC-3) vira 21:00 do dia anterior. Por isso usamos
  // new Date(y, m-1, d) que interpreta como hora LOCAL do navegador.
  const datePart = isoOrDate.split("T")[0].split(" ")[0];
  const [y, m, d] = datePart.split("-").map(Number);
  if (y && m && d) {
    return getSaoPauloDateString(new Date(y, m - 1, d, 12, 0, 0));
  }

  // Tenta como DD/MM/YYYY (formato pré-formatado pt-BR)
  const dmy = datePart.split("/").map(Number);
  if (dmy.length === 3 && dmy[0] && dmy[1] && dmy[2]) {
    const [dd, mm, yyyy] = dmy;
    return getSaoPauloDateString(new Date(yyyy, mm - 1, dd, 12, 0, 0));
  }

  return datePart;
}

interface MonthlyStreakWidgetProps {
  workouts: WorkoutSummaryItem[];
}

export function MonthlyStreakWidget({ workouts }: MonthlyStreakWidgetProps) {
  const [viewMonth, setViewMonth] = useState<{ year: number; month: number }>(
    () => {
      const now = new Date();
      return { year: now.getFullYear(), month: now.getMonth() };
    }
  );

  // Agrupa workouts por dia (normalizado America/Sao_Paulo)
  const workoutsByDay = useMemo(() => {
    const map = new Map<string, WorkoutSummaryItem[]>();
    for (const w of workouts) {
      const dayKey = parseSaoPauloDate(w.startDate);
      const existing = map.get(dayKey) ?? [];
      existing.push(w);
      map.set(dayKey, existing);
    }
    return map;
  }, [workouts]);

  const daysInMonth = useMemo(() => {
    return new Date(viewMonth.year, viewMonth.month + 1, 0).getDate();
  }, [viewMonth.year, viewMonth.month]);

  const firstDayOfMonth = useMemo(() => {
    return new Date(viewMonth.year, viewMonth.month, 1).getDay();
  }, [viewMonth.year, viewMonth.month]);

  const firstDayMondayIndex = useMemo(() => {
    return (firstDayOfMonth + 6) % 7;
  }, [firstDayOfMonth]);

  const todayKey = useMemo(() => getSaoPauloDateString(new Date()), []);

  const monthPrefix = useMemo(
    () =>
      `${String(viewMonth.year).padStart(4, "0")}-${String(
        viewMonth.month + 1
      ).padStart(2, "0")}`,
    [viewMonth.year, viewMonth.month]
  );

  const activeDaysCount = useMemo(() => {
    return [...workoutsByDay.keys()].filter((k) => k.startsWith(monthPrefix))
      .length;
  }, [workoutsByDay, monthPrefix]);

  const totalWorkoutsInMonth = useMemo(() => {
    let count = 0;
    for (const [key, items] of workoutsByDay) {
      if (key.startsWith(monthPrefix)) count += items.length;
    }
    return count;
  }, [workoutsByDay, monthPrefix]);

  const maxStreak = useMemo(() => {
    const activeDays: string[] = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const key = `${monthPrefix}-${String(d).padStart(2, "0")}`;
      if (workoutsByDay.has(key)) activeDays.push(key);
    }
    if (activeDays.length === 0) return 0;
    let max = 1,
      cur = 1;
    for (let i = 1; i < activeDays.length; i++) {
      const diffDays =
        (new Date(activeDays[i]).getTime() -
          new Date(activeDays[i - 1]).getTime()) /
        (1000 * 60 * 60 * 24);
      if (diffDays === 1) {
        cur += 1;
        max = Math.max(max, cur);
      } else {
        cur = 1;
      }
    }
    return max;
  }, [workoutsByDay, daysInMonth, monthPrefix]);

  const currentStreak = useMemo(() => {
    const now = new Date();
    if (now.getFullYear() !== viewMonth.year || now.getMonth() !== viewMonth.month)
      return 0;
    let streak = 0,
      d = now.getDate();
    while (d >= 1) {
      const key = `${monthPrefix}-${String(d).padStart(2, "0")}`;
      if (workoutsByDay.has(key)) {
        streak += 1;
        d -= 1;
      } else {
        break;
      }
    }
    return streak;
  }, [workoutsByDay, monthPrefix, viewMonth.year, viewMonth.month]);

  const prevMonth = () => {
    setViewMonth((prev) =>
      prev.month === 0
        ? { year: prev.year - 1, month: 11 }
        : { year: prev.year, month: prev.month - 1 }
    );
  };

  const nextMonth = () => {
    setViewMonth((prev) =>
      prev.month === 11
        ? { year: prev.year + 1, month: 0 }
        : { year: prev.year, month: prev.month + 1 }
    );
  };

  const now = new Date();
  const isMonthViewable =
    viewMonth.year < now.getFullYear() ||
    (viewMonth.year === now.getFullYear() && viewMonth.month <= now.getMonth());

  const monthLabel = `${MONTH_NAMES_PT[viewMonth.month]} ${viewMonth.year}`;

  const [hoverDay, setHoverDay] = useState<string | null>(null);

  const formatKm = (meters: number) =>
    `${(meters / 1000).toLocaleString("pt-BR", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })} km`;

  const formatDuration = (seconds: number | null) => {
    if (!seconds || seconds <= 0) return "—";
    const h = Math.floor(seconds / 3600),
      m = Math.floor((seconds % 3600) / 60);
    return h > 0 ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}min`;
  };

  return (
    <section className="rounded-xl border border-border bg-surface-1 overflow-hidden max-w-md w-full">
      {/* Cabeçalho compacto: mês + navegação + dias ativos */}
      <div className="px-4 py-3 border-b border-border bg-surface-1/50 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={prevMonth}
            disabled={!isMonthViewable}
            className="inline-flex items-center justify-center w-6 h-6 rounded-md text-muted-foreground hover:bg-surface-2 disabled:opacity-30 disabled:pointer-events-none transition-colors"
            aria-label="Mês anterior"
          >
            <ChevronLeft className="size-3" />
          </button>
          <h3 className="text-xs font-semibold text-foreground tabular-nums">
            {monthLabel}
          </h3>
          <button
            type="button"
            onClick={nextMonth}
            disabled={!isMonthViewable}
            className="inline-flex items-center justify-center w-6 h-6 rounded-md text-muted-foreground hover:bg-surface-2 disabled:opacity-30 disabled:pointer-events-none transition-colors"
            aria-label="Próximo mês"
          >
            <ChevronRight className="size-3" />
          </button>
        </div>
        <div className="flex items-center gap-1">
          <Flame className="size-3 text-warning" />
          <span className="text-[10px] font-bold text-muted-foreground tabular-nums">
            {activeDaysCount} dias ativos
          </span>
        </div>
      </div>

      {/* Métricas resumidas em uma linha */}
      <div className="px-4 py-2 border-b border-border bg-surface-1/30 flex items-center justify-between gap-4 text-[10px]">
        <div className="flex items-center gap-1">
          <div className="p-1 rounded-md bg-orange-500/10 text-warning">
            <Flame className="size-3" />
          </div>
          <div className="flex flex-col items-start gap-0.5">
            <p className="uppercase tracking-wider text-subtle-foreground">
              Sequência atual
            </p>
            <p className="text-xs font-bold tabular-nums text-foreground">
              {currentStreak} dia{currentStreak !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <div className="p-1 rounded-md bg-brand-blue/10 text-brand-blue">
            <TimerIcon className="size-3" />
          </div>
          <div className="flex flex-col items-start gap-0.5">
            <p className="uppercase tracking-wider text-subtle-foreground">
              Total sessões
            </p>
            <p className="text-xs font-bold tabular-nums text-foreground">
              {totalWorkoutsInMonth}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 ml-auto">
          <div className="p-1 rounded-md bg-surface-2 text-muted-foreground">
            <MapPin className="size-3" />
          </div>
          <div className="flex flex-col items-start gap-0.5">
            <p className="uppercase tracking-wider text-subtle-foreground">
              Maior sequência
            </p>
            <p className="text-xs font-bold tabular-nums text-foreground">
              {maxStreak} dia{maxStreak !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
      </div>

      {/* Grade do calendário compacta */}
      <div className="px-4 py-3">
        <div className="grid grid-cols-7 text-[9px] uppercase font-semibold text-subtle-foreground mb-1">
          {WEEKDAY_LABELS.map((label, idx) => (
            <div key={`weekday-${idx}`} className="text-center">
              {label}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-0.5">
          {/* Dias vazios antes do dia 1 */}
          {[...Array(firstDayMondayIndex)].map((_, idx) => (
            <div key={`empty-${idx}`} className="aspect-[1]" />
          ))}
          {/* Dias do mês */}
          {[...Array(daysInMonth)].map((_, i) => {
            const day = i + 1;
            const dayKey = `${monthPrefix}-${String(day).padStart(2, "0")}`;
            const dayWorkouts = workoutsByDay.get(dayKey) ?? [];
            const hasWorkout = dayWorkouts.length > 0;
            const isToday = dayKey === todayKey;
            const dateObj = new Date(viewMonth.year, viewMonth.month, day);
            const isFuture = dateObj < new Date(todayKey);
            const isPast = !isFuture && !isToday;

            return (
              <button
                key={day}
                type="button"
                aria-label={hasWorkout
                  ? `${day} - ${dayWorkouts.length} treino(s)`
                  : String(day)}
                onMouseEnter={() => setHoverDay(hasWorkout ? dayKey : null)}
                onMouseLeave={() => setHoverDay(null)}
                className={`relative aspect-[1] rounded-md flex items-center justify-center text-[9px] font-medium transition-all duration-100 ${
                  hasWorkout
                    ? "bg-brand-blue text-white"
                    : isToday
                    ? "ring-1 ring-brand-blue text-foreground"
                    : isPast
                    ? "text-muted-foreground hover:bg-surface-2"
                    : "text-surface-2/30"
                }`}
              >
                {day}
                {hasWorkout && dayWorkouts.length > 1 && (
                  <span
                    className="absolute top-[2px] right-[2px] px-1 py-[1px] rounded text-[8px] font-bold bg-white/20 backdrop-blur"
                  >
                    +{dayWorkouts.length - 1}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tooltip para dia com treino (desktop hover) */}
        {hoverDay && workoutsByDay.has(hoverDay) && (
          <div className="fixed z-50 px-2 py-1.5 rounded-md bg-background border border-border shadow-lg pointer-events-none">
            <div className="flex items-center gap-1 mb-1">
              <span className="text-[9px] font-bold text-muted-foreground">
                {hoverDay.split("-").reverse().join("/")}
              </span>
            </div>
            {workoutsByDay.get(hoverDay)?.map((w) => (
              <div
                key={w.id}
                className="flex items-start gap-1 text-[10px] text-muted-foreground"
              >
                <span className="shrink-0 w-[90px] truncate">{w.name}</span>
                <span className="flex items-center gap-1">
                  <MapPin className="size-2.5 shrink-0" />
                  <span>{formatKm(Number(w.distance || 0))}</span>
                </span>
                <span className="flex items-center gap-1 ml-1">
                  <TimerIcon className="size-2.5 shrink-0" />
                  <span>{formatDuration(w.movingTime)}</span>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
