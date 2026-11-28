"use client";

import {
  ChevronLeft,
  ChevronRight,
  Flame,
  MapPin,
  Timer as TimerIcon,
} from "lucide-react";
import { useCallback, useMemo, useRef, useState } from "react";
import type { WorkoutSummaryItem } from "@/actions/atividades";

const WEEKDAY_LABELS = ["S", "T", "Q", "Q", "S", "S", "D"];

const MONTH_NAMES_PT = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

function getSaoPauloDateString(date: Date): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    year: "numeric", month: "2-digit", day: "2-digit",
  }).format(date);
}

function parseSaoPauloDate(isoOrDate: string): string {
  const datePart = isoOrDate.split("T")[0];
  const [y, m, d] = datePart.split("-").map(Number);
  if (!y || !m || !d) return datePart;
  const spDate = new Date(y, m - 1, d, 12, 0, 0);
  return getSaoPauloDateString(spDate);
}

interface MonthlyStreakWidgetProps {
  workouts: WorkoutSummaryItem[];
}

export function MonthlyStreakWidget({ workouts }: MonthlyStreakWidgetProps) {
  const [viewMonth, setViewMonth] = useState<{ year: number; month: number }>(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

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

  const activeDaysCount = useMemo(() => {
    const monthPrefix = `${String(viewMonth.year).padStart(4, "0")}-${String(viewMonth.month + 1).padStart(2, "0")}`;
    return [...workoutsByDay.keys()].filter((k) => k.startsWith(monthPrefix)).length;
  }, [workoutsByDay, viewMonth.year, viewMonth.month]);

  const totalWorkoutsInMonth = useMemo(() => {
    const monthPrefix = `${String(viewMonth.year).padStart(4, "0")}-${String(viewMonth.month + 1).padStart(2, "0")}`;
    let count = 0;
    for (const [, items] of workoutsByDay) {
      if (workoutsByDay.has(monthPrefix)) count += items.length;
    }
    return count;
  }, [workoutsByDay, viewMonth.year, viewMonth.month]);

  const maxStreak = useMemo(() => {
    const monthPrefix = `${String(viewMonth.year).padStart(4, "0")}-${String(viewMonth.month + 1).padStart(2, "0")}`;
    const activeDays: string[] = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const key = `${monthPrefix}-${String(d).padStart(2, "0")}`;
      if (workoutsByDay.has(key)) activeDays.push(key);
    }
    if (activeDays.length === 0) return 0;
    let max = 1, cur = 1;
    for (let i = 1; i < activeDays.length; i++) {
      const diffDays = (new Date(activeDays[i]).getTime() - new Date(activeDays[i - 1]).getTime()) / (1000 * 60 * 60 * 24);
      if (diffDays === 1) { cur += 1; max = Math.max(max, cur); } else { cur = 1; }
    }
    return max;
  }, [workoutsByDay, daysInMonth, viewMonth.year, viewMonth.month]);

  const currentStreak = useMemo(() => {
    const monthPrefix = `${String(viewMonth.year).padStart(4, "0")}-${String(viewMonth.month + 1).padStart(2, "0")}`;
    const now = new Date();
    if (now.getFullYear() !== viewMonth.year || now.getMonth() !== viewMonth.month) return 0;
    let streak = 0, d = now.getDate();
    while (d >= 1) {
      const key = `${monthPrefix}-${String(d).padStart(2, "0")}`;
      if (workoutsByDay.has(key)) { streak += 1; d -= 1; } else { break; }
    }
    return streak;
  }, [workoutsByDay, viewMonth.year, viewMonth.month]);

  const prevMonth = useCallback(() => {
    setViewMonth((prev) => prev.month === 0 ? { year: prev.year - 1, month: 11 } : { year: prev.year, month: prev.month - 1 });
  }, []);

  const nextMonth = useCallback(() => {
    setViewMonth((prev) => prev.month === 11 ? { year: prev.year + 1, month: 0 } : { year: prev.year, month: prev.month + 1 });
  }, []);

  const isMonthViewable = useMemo(() => {
    const now = new Date();
    return viewMonth.year < now.getFullYear() || (viewMonth.year === now.getFullYear() && viewMonth.month <= now.getMonth());
  }, [viewMonth.year, viewMonth.month]);

  const monthLabel = `${MONTH_NAMES_PT[viewMonth.month]} ${viewMonth.year}`;

  const [hoverDay, setHoverDay] = useState<string | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const formatKm = (meters: number) => `${(meters / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} km`;
  const formatDuration = (seconds: number | null) => {
    if (!seconds || seconds <= 0) return "—";
    const h = Math.floor(seconds / 3600), m = Math.floor((seconds % 3600) / 60);
    return h > 0 ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}min`;
  };

  return (
    <section className="rounded-xl border border-border bg-surface-1 overflow-hidden">
      <div className="px-6 py-4 border-b border-border bg-surface-1/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button type="button" onClick={prevMonth} disabled={!isMonthViewable} className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-muted-foreground hover:bg-surface-2 disabled:opacity-30 disabled:pointer-events-none transition-colors" aria-label="Mês anterior"><ChevronLeft className="size-4" /></button>
          <h3 className="text-sm font-semibold text-foreground tabular-nums">{monthLabel}</h3>
          <button type="button" onClick={nextMonth} disabled={!isMonthViewable} className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-muted-foreground hover:bg-surface-2 disabled:opacity-30 disabled:pointer-events-none transition-colors" aria-label="Próximo mês"><ChevronRight className="size-4" /></button>
        </div>
        <div className="flex items-center gap-2"><Flame className="size-4 text-warning" /><span className="text-xs font-medium text-muted-foreground tabular-nums">{activeDaysCount} dias ativos</span></div>
      </div>

      <div className="px-6 py-4 border-b border-border bg-surface-1/30 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-orange-500/10 text-warning"><Flame className="size-5" /></div>
          <div><p className="text-[11px] uppercase tracking-wider text-subtle-foreground">Sequência atual</p><p className="text-sm font-bold tabular-nums text-foreground">{currentStreak} dia{currentStreak !== 1 ? "s" : ""}</p></div>
        </div>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-brand-blue/10 text-brand-blue"><TimerIcon className="size-5" /></div>
          <div><p className="text-[11px] uppercase tracking-wider text-subtle-foreground">Total de sessões</p><p className="text-sm font-bold tabular-nums text-foreground">{totalWorkoutsInMonth}</p></div>
        </div>
        <div className="flex items-center gap-3 ml-auto"><div className="p-2 rounded-lg bg-surface-2 text-muted-foreground"><MapPin className="size-5" /></div><div><p className="text-[11px] uppercase tracking-wider text-subtle-foreground">Maior sequência</p><p className="text-sm font-bold tabular-nums text-foreground">{maxStreak} dia{maxStreak !== 1 ? "s" : ""}</p></div></div>
      </div>

      <div className="px-6 py-4">
        <div className="grid grid-cols-7 text-[10px] uppercase font-semibold text-subtle-foreground mb-2">{WEEKDAY_LABELS.map((label) => (<div key={label} className="text-center">{label}</div>))}</div>
        <div className="grid grid-cols-7 gap-1">
          {[...Array(firstDayMondayIndex)].map((_, idx) => (<div key={`empty-${idx}`} className="aspect-square" />))}
          {[...Array(daysInMonth)].map((_, i) => {
            const day = i + 1;
            const dayKey = `${String(viewMonth.year).padStart(4, "0")}-${String(viewMonth.month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const dayWorkouts = workoutsByDay.get(dayKey) ?? [];
            const hasWorkout = dayWorkouts.length > 0;
            const isToday = dayKey === todayKey;
            const dateObj = new Date(viewMonth.year, viewMonth.month, day);
            const isFuture = dateObj < new Date(todayKey);
            const isPast = !isFuture && !isToday;
            return (
              <button key={day} type="button" aria-label={hasWorkout ? `${day} - ${dayWorkouts.length} treino(s)` : String(day)} onMouseEnter={() => setHoverDay(hasWorkout ? dayKey : null)} onMouseLeave={() => setHoverDay(null)} className={`relative aspect-square rounded-lg flex items-center justify-center text-xs font-medium transition-all duration-200 ${hasWorkout ? "bg-brand-blue text-white" : isToday ? "ring-2 ring-brand-blue text-foreground" : isPast ? "text-muted-foreground hover:bg-surface-2" : "text-surface-2/30"}`}>{day}{hasWorkout && dayWorkouts.length > 1 && (<span className="absolute top-1 right-1 px-1 py-0.5 rounded text-[9px] font-bold bg-white/20 backdrop-blur">+{dayWorkouts.length - 1}</span>)}</button>
            );
          })}
        </div>
        {hoverDay && workoutsByDay.has(hoverDay) && (
          <div ref={tooltipRef} className="fixed z-50 px-3 py-2 rounded-lg bg-background border border-border shadow-lg pointer-events-none">
            <div className="flex items-center gap-2 mb-1"><span className="text-[10px] font-bold text-muted-foreground">{hoverDay.split("-").reverse().join("/")}</span></div>
            {workoutsByDay.get(hoverDay)?.map((w) => (<div key={w.id} className="flex items-start gap-2 text-xs text-muted-foreground"><span className="shrink-0 w-16 truncate">{w.name}</span><span className="flex items-center gap-1"><MapPin className="size-3 shrink-0" /><span>{formatKm(Number(w.distance || 0))}</span></span><span className="flex items-center gap-1 ml-1"><TimerIcon className="size-3 shrink-0" /><span>{formatDuration(w.movingTime)}</span></span></div>))}
          </div>
        )}
      </div>
    </section>
  );
}