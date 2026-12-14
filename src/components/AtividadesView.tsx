"use client";

import {
  fetchAllWorkoutsForYear,
  fetchRaceWorkouts,
  fetchWorkoutsPage,
  PaginatedWorkoutsResult,
  RaceWorkoutItem,
  TabType,
  WorkoutSummaryItem,
} from "@/actions/atividades";
import { fetchGear, GearItem } from "@/actions/gear";
import { ActivityHeatmap } from "@/components/atividades/ActivityHeatmap";
import { RoutePolyline } from "@/components/atividades/RoutePolyline";
import { ModalityIcon } from "@/components/atividades/ModalityIcon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowUpRight,
  BarChart3,
  Calendar,
  ChevronLeft,
  ChevronsUpDown,
  ChevronRight,
  Check as CheckIcon,
  List,
  MapPin,
  Mountain,
  Timer,
  Trophy,
  Watch,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";

export type SectionTab = "informacoes" | "equipamentos" | "atividades" | "provas";

export interface ModalityDataset {
  totalMeters: number;
  maxMeters: number;
  maxActivityId: string | null;
  maxActivityName: string | null;
  maxActivityDistance: number | null;
  maxActivityAverageSpeed: string | null;
  maxActivityMovingTime: number | null;
  maxActivityElapsedTime: number | null;
  maxActivityTotalElevationGain: number | null;
  maxActivityStartDate: string | null;
  maxActivityMapPolyline: string | null;
  metersByYear: Record<string, number>;
}

interface AtividadesViewProps {
  availableYears: string[];
  defaultYear: string;
  bikeData: ModalityDataset;
  runData: ModalityDataset;
  initialWorkoutsPage: PaginatedWorkoutsResult;
  initialRaceWorkouts: RaceWorkoutItem[];
  allWorkouts: WorkoutSummaryItem[];
  userId: string;
  initialGear?: GearItem[];
}

const BIKE_TYPE_ICONS: Record<string, string> = {
  Ride: "/icons/bike.svg",
  MountainBikeRide: "/icons/bike.svg",
  GravelRide: "/icons/bike.svg",
  VirtualRide: "/icons/bike.svg",
  EBikeRide: "/icons/bike.svg",
};

const RUN_TYPE_ICONS: Record<string, string> = {
  Running: "/icons/running.svg",
  Run: "/icons/running.svg",
  VirtualRun: "/icons/running.svg",
  TrailRunning: "/icons/running.svg",
  TrailRun: "/icons/running.svg",
};

const BIKE_TYPES = Object.keys(BIKE_TYPE_ICONS);

const MODALITY_OPTIONS: {
  key: TabType;
  label: string;
  type: string | null;
}[] = [
  { key: "todas", label: "Todas", type: null },
  { key: "bike", label: "Pedalando", type: "Ride" },
  { key: "corrida", label: "Correndo", type: "Run" },
];

const RUN_TYPES = ["Run", "TrailRun", "VirtualRun"];

function isBikeType(type: string | null) {
  if (!type) return false;
  if (BIKE_TYPES.includes(type)) return true;
  const lower = type.toLowerCase();
  return lower.includes("bike") || lower.includes("ride");
}

function getActivityIconSrc(type: string | null) {
  if (!type) return RUN_TYPE_ICONS.Running;

  const normalized = type.trim();
  if (BIKE_TYPE_ICONS[normalized]) {
    return BIKE_TYPE_ICONS[normalized];
  }
  if (RUN_TYPE_ICONS[normalized]) {
    return RUN_TYPE_ICONS[normalized];
  }

  const lower = normalized.toLowerCase();
  if (lower.includes("mountainbike")) return "/icons/bike.svg";
  if (lower.includes("bike") || lower.includes("ride")) return "/icons/bike.svg";
  if (lower.includes("trail")) return "/icons/running.svg";
  return "/icons/running.svg";
}

function CustomSvgIcon({
  src,
  className = "size-4",
  invertInLight = true,
}: {
  src: string;
  className?: string;
  invertInLight?: boolean;
}) {
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      className={`${className} object-contain brightness-0 ${
        invertInLight ? "invert" : "dark:invert"
      }`}
    />
  );
}

function formatKm(meters: number) {
  return `${(meters / 1000).toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} km`;
}

function formatDuration(seconds: number | null) {
  if (!seconds || seconds <= 0) return "—";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}min`;
}

function formatPaceOrSpeed(averageSpeed: string | null, isBike: boolean) {
  const speedMs = Number(averageSpeed || 0);
  if (!speedMs || speedMs <= 0) return "--";

  if (isBike) {
    return `${(speedMs * 3.6).toFixed(1).replace(".", ",")} km/h`;
  }

  const totalSecondsPerKm = Math.round(1000 / speedMs);
  const mins = Math.floor(totalSecondsPerKm / 60);
  const secs = totalSecondsPerKm % 60;
  return `${mins}:${String(secs).padStart(2, "0")} /km`;
}

function formatDate(isoOrDate: string) {
  const datePart = isoOrDate.split("T")[0];
  const [y, m, d] = datePart.split("-");
  if (!y || !m || !d) return isoOrDate;
  return `${d}/${m}/${y}`;
}


function ActivityRowItem({
  href,
  name,
  type,
  startDate,
  distanceMeters,
  averageSpeed,
  movingTime,
  totalElevationGain,
  isBike,
  accent = "orange",
}: {
  href: string;
  name: string;
  type: string | null;
  startDate: string;
  distanceMeters: number;
  averageSpeed: string | null;
  movingTime: number | null;
  totalElevationGain: number;
  isBike: boolean;
  accent?: "orange" | "amber";
}) {
  const hoverTitleClass =
    accent === "amber"
      ? "group-hover:text-warning"
      : "group-hover:text-orange-500";
  const hoverArrowClass =
    accent === "amber"
      ? "group-hover:text-warning"
      : "group-hover:text-foreground";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center justify-between gap-4 px-4 py-3.5 hover:bg-surface-2/60 transition-colors"
    >
      <div className="flex items-center gap-3 min-w-0">
        <span className="shrink-0">
          <CustomSvgIcon src={getActivityIconSrc(type)} className="size-4" />
        </span>

        <div className="min-w-0">
          <p
            className={`font-medium text-sm text-foreground truncate transition-colors ${hoverTitleClass}`}
          >
            {name}
          </p>
          <p className="inline-flex items-center gap-1 text-xs text-subtle-foreground mt-0.5">
            <Calendar className="size-3 text-subtle-foreground" />
            <span>{formatDate(startDate)}</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5 shrink-0 text-xs sm:text-sm tabular-nums">
        {/* Distância */}
        <span className="font-semibold text-foreground w-18 sm:w-20 text-right">
          {formatKm(distanceMeters)}
        </span>

        {/* Ritmo / Velocidade */}
        <span className="inline-flex items-center justify-end gap-1 text-muted-foreground w-22 sm:w-26">
          <MapPin className="size-3.5 text-subtle-foreground shrink-0" />
          <span>{formatPaceOrSpeed(averageSpeed, isBike)}</span>
        </span>

        {/* Tempo */}
        <span className="hidden sm:inline-flex items-center justify-end gap-1 text-subtle-foreground w-20">
          <Timer className="size-3.5 text-subtle-foreground shrink-0" />
          <span>{formatDuration(movingTime)}</span>
        </span>

        {/* Elevação */}
        <span className="hidden md:inline-flex items-center justify-end gap-1 text-subtle-foreground w-20">
          <Mountain className="size-3.5 text-subtle-foreground shrink-0" />
          <span>+{Math.round(totalElevationGain)} m</span>
        </span>

        <ArrowUpRight
          className={`size-4 text-subtle-foreground transition-colors shrink-0 ${hoverArrowClass}`}
        />
      </div>
    </a>
  );
}

/**
 * Card de recorde de uma modalidade (MAIOR PEDAL / MAIOR CORRIDA).
 * Segue o padrão visual do sistema (Card/CardContent): cabeçalho com o
 * título alinhado à direita acompanhado do ícone da modalidade,
 * rota tracejada (GPX/polyline) do treino recorde abaixo do cabeçalho e
 * todas as métricas da atividade mantidas, com link direto para o Strava.
 */
function ModalityRecordCard({
  label,
  type,
  isBike,
  distanceMeters,
  averageSpeed,
  elapsedTime,
  totalElevationGain,
  startDate,
  activityId,
  mapPolyline,
  _activityName,
}: {
  label: string;
  type: string | null;
  isBike: boolean;
  distanceMeters: number | null;
  averageSpeed: string | null;
  elapsedTime: number | null;
  totalElevationGain: number | null;
  startDate: string | null;
  activityId: string | null;
  mapPolyline: string | null;
  _activityName: string | null;
}) {
  const hasRecord = Boolean(activityId && distanceMeters && distanceMeters > 0);
  const stravaUrl = activityId
    ? `https://www.strava.com/activities/${activityId}`
    : null;
  const title = label.charAt(0) + label.slice(1).toLowerCase();

  const metricRows = [
    {
      label: "Data",
      value: hasRecord ? formatDate(startDate || "") : "—",
      icon: (
        <Calendar className="size-3.5 shrink-0 text-subtle-foreground" />
      ),
    },
    {
      label: "Distância",
      value: hasRecord ? formatKm(distanceMeters ?? 0) : "0 km",
    },
    {
      label: "Ritmo / Velocidade",
      value: hasRecord ? formatPaceOrSpeed(averageSpeed, isBike) : "—",
      icon: (
        <MapPin className="size-3.5 shrink-0 text-subtle-foreground" />
      ),
    },
    {
      label: "Tempo",
      value: hasRecord ? formatDuration(elapsedTime) : "—",
      icon: (
        <Timer className="size-3.5 shrink-0 text-subtle-foreground" />
      ),
    },
    {
      label: "Elevação",
      value: hasRecord
        ? `+${Math.round(totalElevationGain ?? 0)} m`
        : "—",
      icon: (
        <Mountain className="size-3.5 shrink-0 text-subtle-foreground" />
      ),
    },
  ];

  return (
    <Card surface={1} className="overflow-hidden p-0 rounded-xl">
      <CardContent className="px-0 pt-0 pb-0">
        {/* Rota do percurso no topo: full-bleed 100% largura, sem borda, encosta no topo do card */}
        <RoutePolyline
          mapPolyline={mapPolyline}
          borderless
          className="mt-0 rounded-none"
        />

        <div className="px-5 pb-5 pt-4">
          {/* Cabeçalho: título e ícone da modalidade em linha com justify-between */}
          <div className="flex items-center justify-between gap-2 mt-4 mb-4">
            <span className="font-semibold text-sm text-foreground leading-none">
              {title}
            </span>
            <ModalityIcon type={type} className="size-5 shrink-0" />
          </div>

          {/* Métricas da atividade (lista com apenas bordas superior e inferior) */}
          <div className="divide-y divide-border border-y border-border">
            {metricRows.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-2 px-0 py-2.5"
              >
                <div className="flex items-center gap-1.5">
                  {row.icon}
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {row.label}
                  </span>
                </div>
                <span className="font-semibold text-foreground tabular-nums text-right">
                  {row.value}
                </span>
              </div>
            ))}
          </div>

          {/* Link do Strava alinhado à direita na base */}
          <div className="mt-4 flex justify-end">
            {stravaUrl ? (
              <a
                href={stravaUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Ver atividade ${title} no Strava`}
                className="inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-wider transition-colors hover:text-brand-blue"
              >
                Ver atividade no Strava
                <ArrowUpRight className="size-3.5" />
              </a>
            ) : (
              <p className="mt-4 text-[11px] text-muted-foreground uppercase tracking-wider">
                Sem registro de atividade
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}


export function AtividadesView({
  availableYears,
  defaultYear,
  bikeData,
  runData,
  initialWorkoutsPage,
  initialRaceWorkouts,
  allWorkouts,
  userId,
  initialGear,
}: AtividadesViewProps) {
  const [activeSection, setActiveSection] =
    useState<SectionTab>("informacoes");
  const [modality, setModality] = useState<TabType>("todas");
  const [selectedYear, setSelectedYear] = useState<string>(defaultYear);
  const currentYear = String(new Date().getFullYear());
  const years = availableYears;
  const [fetchedWorkouts, setFetchedWorkouts] =
    useState<WorkoutSummaryItem[] | null>(null);
  const [fetchedYear, setFetchedYear] = useState<string>(currentYear);

  // Durante a renderização, escolhe quais treinos o heatmap exibe: ano
  // corrente reusa os já carregados pelo servidor; outro ano usa o último
  // resultado buscado (ou fallback enquanto carrega).
  const heatmapWorkouts = useMemo(() => {
    const workoutsForYear =
      selectedYear === currentYear
        ? allWorkouts
        : fetchedYear === selectedYear && fetchedWorkouts
          ? fetchedWorkouts
          : allWorkouts;

    // Aplica o filtro de modalidade quando não é "todas".
    if (modality === "todas") return workoutsForYear;
    const types =
      modality === "bike" ? BIKE_TYPES : modality === "corrida" ? RUN_TYPES : [];
    return workoutsForYear.filter((w) => types.includes(w.type ?? ""));
  }, [selectedYear, currentYear, allWorkouts, fetchedYear, fetchedWorkouts, modality]);
  const [workoutsPage, setWorkoutsPage] =
    useState<PaginatedWorkoutsResult>(initialWorkoutsPage);
  const [raceWorkouts, setRaceWorkouts] =
    useState<RaceWorkoutItem[]>(initialRaceWorkouts);
  const [gearItems, setGearItems] = useState<GearItem[]>(
    initialGear ?? []
  );
  const [gearTab, setGearTab] = useState<"active" | "retired">("active");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [isLoadingRaces, startRaceTransition] = useTransition();
  const workoutsSectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!initialGear) {
      fetchGear({ userId }).then(setGearItems);
    }
  }, [userId, initialGear]);

  // Busca os treinos de anos diferentes do corrente, apenas quando o seletor
  // muda. As atualizações de estado acontecem dentro de promises (assíncronas),
  // evitando setState síncrono dentro do effect.
  useEffect(() => {
    if (selectedYear === currentYear) return;
    if (fetchedYear === selectedYear && fetchedWorkouts) return;
    fetchAllWorkoutsForYear({ year: selectedYear, userId })
      .then((data) => {
        setFetchedWorkouts(data);
        setFetchedYear(selectedYear);
      })
      .catch(() => {
        setFetchedWorkouts([]);
        setFetchedYear(selectedYear);
      });
  }, [selectedYear, userId, currentYear, fetchedYear, fetchedWorkouts]);

  // Consolida "Kalii" (ativa) e "Kali" (aposentada): mesma bicicleta,
  // apenas troca de relação. Soma a distância de Kali na ativa Kalii e
  // remove Kali da exibição para unificar a distância total real da bike.
  const gearWithKaliConsolidated = gearItems.map((g) => {
    const isKaliiActive = g.status === "active" && g.category === "bike" && g.name.trim().toLowerCase() === "kalii";
    if (!isKaliiActive) return g;
    const kaliDistanceKm = gearItems.some(
      (x) => x.status === "retired" && x.category === "bike" && x.name.trim().toLowerCase() === "kali"
    )
      ? gearItems
          .filter(
            (x) =>
              x.status === "retired" &&
              x.category === "bike" &&
              x.name.trim().toLowerCase() === "kali"
          )
          .reduce((acc, x) => acc + (Number(x.distanceKm) || 0), 0)
      : 0;
    return {
      ...g,
      distanceKm: (Number(g.distanceKm) || 0) + kaliDistanceKm,
    };
  });

  const activeGear = gearWithKaliConsolidated.filter((g) => {
    if (g.status !== "active") return false;
    // Remove "Kali" (aposentada) da exibição ativa (já consolidada em Kalii).
    if (g.category === "bike" && g.name.trim().toLowerCase() === "kali") {
      return false;
    }
    // Apenas o relógio "COROS APEX Pro" permanece ativo entre os relógios;
    // tênis e bicicletas ativos são preservados normalmente.
    if (g.category === "watch") {
      return Boolean(
        g.name && g.name.toUpperCase().includes("COROS APEX PRO")
      );
    }
    return true;
  });
  const retiredGear = gearWithKaliConsolidated.filter(
    (g) =>
      g.status === "retired" &&
      !(g.category === "bike" && g.name.trim().toLowerCase() === "kali")
  );

  function loadWorkouts(
    nextModality: TabType,
    nextYear: string,
    nextPage: number,
    scroll = false
  ) {
    startTransition(async () => {
      const result = await fetchWorkoutsPage({
        tab: nextModality,
        year: nextYear,
        page: nextPage,
        userId,
      });
      setWorkoutsPage(result);
      if (scroll) {
        workoutsSectionRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    });
  }

  function loadRaces(nextModality: TabType) {
    startRaceTransition(async () => {
      const results = await fetchRaceWorkouts({ tab: nextModality, userId });
      setRaceWorkouts(results);
    });
  }



  function handlePageChange(nextPage: number) {
    if (
      nextPage < 1 ||
      nextPage > workoutsPage.totalPages ||
      nextPage === workoutsPage.page
    ) {
      return;
    }
    loadWorkouts(modality, selectedYear, nextPage, true);
  }

  const sectionTabs: {
    key: SectionTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { key: "informacoes", label: "Informações", icon: BarChart3 },
    {
      key: "equipamentos",
      label: "Equipamentos",
      icon: Watch,
      badge: gearItems.length,
    },
    {
      key: "atividades",
      label: "Atividades",
      icon: List,
      badge: workoutsPage.totalCount,
    },
    {
      key: "provas",
      label: "Provas",
      icon: Trophy,
      badge: raceWorkouts.length,
    },
  ];

  const startItem =
    workoutsPage.totalCount === 0
      ? 0
      : (workoutsPage.page - 1) * workoutsPage.pageSize + 1;
  const endItem = Math.min(
    workoutsPage.page * workoutsPage.pageSize,
    workoutsPage.totalCount
  );

  // Valores do ano selecionado para a aba Informações
  const selectedYearBikeMeters = bikeData.metersByYear[selectedYear] ?? 0;
  const selectedYearRunMeters = runData.metersByYear[selectedYear] ?? 0;
  const selectedYearTotalMeters =
    selectedYearBikeMeters + selectedYearRunMeters;

  return (
    <div className="w-full">
      {/* Barra fixa abaixo do Header */}
      {/* Cápsula do cabeçalho: título + dropdown único com seções e filtros */}
      <div className="sticky top-28 sm:top-36 z-30 bg-background/95 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3">
          <div className="flex items-center justify-between gap-4 w-full sm:w-auto">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              Treinos
            </h1>
            <DropdownMenu
              onOpenChange={setIsMenuOpen}
            >
              <DropdownMenuTrigger
                aria-label="Navegação e filtros"
                className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface-1 p-1.5 min-h-11 transition-colors hover:border-border/80 cursor-pointer"
              >
                {(() => {
                  const tab = sectionTabs.find((t) => t.key === activeSection);
                  const activeModality = MODALITY_OPTIONS.find((m) => m.key === modality);
                  const modBadge =
                    tab && typeof tab.badge === "number" ? (
                      <span className="px-1.5 py-0.5 rounded-full text-[10px] tabular-nums font-semibold text-white bg-brand-blue">
                        {tab.badge}
                      </span>
                    ) : null;
                  const showFilters = activeSection !== "equipamentos" && (modality !== "todas" || selectedYear !== defaultYear);
                  return (
                    <>
                      {/* Cápsula interna com a seção selecionada */}
                      {tab && (
                        <div className="inline-flex items-center gap-1.5 rounded-lg bg-surface-2 px-3 py-1.5 text-xs font-medium text-foreground shadow-xs">
                          <tab.icon className="size-4 shrink-0 text-brand-blue" />
                          <span className="whitespace-nowrap">{tab.label}</span>
                          {modBadge}
                        </div>
                      )}
                      {/* Área complementar à direita (apenas quando não é Equipamentos) */}
                      {showFilters && (
                        <>
                          <div className="flex items-center gap-1">
                            {modality !== "todas" && activeModality && (
                              <ModalityIcon
                                type={activeModality.type}
                                className="size-4 shrink-0 text-brand-blue"
                              />
                            )}
                            {modality !== "todas" && (
                              <span className="whitespace-nowrap text-xs font-medium text-brand-blue truncate sm:max-w-[80px]">
                                {activeModality?.label}
                              </span>
                            )}
                            {selectedYear !== defaultYear && (
                              <>
                                <Calendar className="size-4 shrink-0 text-subtle-foreground" />
                                <span className="whitespace-nowrap text-xs font-medium tabular-nums text-foreground">
                                  {selectedYear}
                                </span>
                              </>
                            )}
                          </div>
                          <ChevronsUpDown className={`size-4 text-subtle-foreground shrink-0 mr-1.5 transition-transform duration-200 ${isMenuOpen ? "rotate-180" : ""}`} />
                        </>
                      )}
                      {/* Apenas o Chevron quando Equipamentos ou sem filtros */}
                      {!(showFilters) && (
                        <ChevronsUpDown className={`size-4 text-subtle-foreground shrink-0 ml-1 transition-transform duration-200 ${isMenuOpen ? "rotate-180" : ""}`} />
                      )}
                    </>
                  );
                })()}
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {/* Grupo 1: Visualização / Seções */}
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="px-2 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Visualização
                  </DropdownMenuLabel>
                  {sectionTabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeSection === tab.key;
                    const badge =
                      typeof tab.badge === "number" ? (
                        <span className="ml-1 px-1 py-0.5 rounded-full text-[10px] font-semibold text-white bg-brand-blue">
                          {tab.badge}
                        </span>
                      ) : null;
                    return (
                      <DropdownMenuItem
                        key={tab.key}
                        onClick={() => {
                          setActiveSection(tab.key);
                          if (tab.key === "equipamentos" || tab.key === "provas") {
                            // mantém selectedYear mas não aplica
                          }
                        }}
                        className={`flex items-center gap-2 ${isActive ? "bg-brand-blue/10 text-brand-blue" : ""}`}
                      >
                        <Icon className="size-3.5 shrink-0" />
                        <span className="whitespace-nowrap">{tab.label}{badge}</span>
                        {isActive && <span className="ml-auto size-3.5 text-brand-blue"><CheckIcon /></span>}
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuGroup>
                {activeSection !== "equipamentos" && (
                  <>
                    <DropdownMenuSeparator className="my-1" />
                    {/* Grupo 2: Filtros */}
                    <DropdownMenuGroup>
                      <DropdownMenuLabel className="px-2 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Filtros
                      </DropdownMenuLabel>
                      {/* Modalidade */}
                      <DropdownMenuLabel className="px-2 py-1 text-xs font-medium text-subtle-foreground">Modalidade</DropdownMenuLabel>
                      {MODALITY_OPTIONS.map((opt) => {
                        const isActive = modality === opt.key;
                        return (
                          <DropdownMenuItem
                            key={opt.key}
                            onClick={() => {
                              setModality(opt.key);
                              loadWorkouts(opt.key, selectedYear, 1);
                              loadRaces(opt.key);
                            }}
                            className={`flex items-center gap-2 ${isActive ? "bg-brand-blue/10 text-brand-blue" : ""}`}
                          >
                            <ModalityIcon
                              type={opt.type}
                              className={`size-3.5 shrink-0 ${isActive ? "opacity-100" : "opacity-60"}`}
                            />
                            <span className="whitespace-nowrap">{opt.label}</span>
                            {isActive && <span className="ml-auto size-3.5 text-brand-blue"><CheckIcon /></span>}
                          </DropdownMenuItem>
                        );
                      })}
                      {/* Período / Ano */}
                      <DropdownMenuLabel className="px-2 py-1 text-xs font-medium text-subtle-foreground mt-2">Período</DropdownMenuLabel>
                      <DropdownMenuSub>
                        <DropdownMenuSubTrigger className="flex items-center gap-2 px-2 py-1.5 text-sm text-foreground">
                          <Calendar className="size-3.5 shrink-0 text-subtle-foreground" />
                          <span className="whitespace-nowrap">{selectedYear}</span>
                          <ChevronRight className="ml-auto size-3.5 shrink-0 text-subtle-foreground" />
                        </DropdownMenuSubTrigger>
                        <DropdownMenuSubContent>
                          {years.map((yr) => {
                            const isActive = selectedYear === yr;
                            return (
                              <DropdownMenuItem
                                key={yr}
                                onClick={() => {
                                  setSelectedYear(yr);
                                  loadWorkouts(modality, yr, 1);
                                }}
                                className={`flex items-center gap-2 ${isActive ? "bg-brand-blue/10 text-brand-blue" : ""}`}
                              >
                                <span className="whitespace-nowrap">{yr}</span>
                                {isActive && <span className="ml-auto size-3.5 text-brand-blue"><CheckIcon /></span>}
                              </DropdownMenuItem>
                            );
                          })}
                        </DropdownMenuSubContent>
                      </DropdownMenuSub>
                    </DropdownMenuGroup>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-4">
        {/* TAB 1: INFORMAÇÕES */}
        {/* TAB 1: INFORMAÇÕES */}
        {activeSection === "informacoes" && (
          <section className="space-y-6">
            {/* Box único na linha: Distância Total Acumulada + Resumo do ano */}
            <Card className="w-full border border-border p-0">
              <CardContent className="px-0 pt-0 pb-0">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                  {/* Bloco 1: Distância Total Acumulada + progresso */}
                  <div className="p-6">
                    <div className="flex items-end gap-4 mb-6">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Distância Total Acumulada
                        </p>
                        <p className="mt-1 text-4xl sm:text-5xl font-bold tracking-tight tabular-nums text-foreground">
                          {formatKm(bikeData.totalMeters + runData.totalMeters)}
                        </p>
                      </div>
                    </div>
                    {(() => {
                      const total =
                        bikeData.totalMeters + runData.totalMeters || 1;
                      const bikePct = (bikeData.totalMeters / total) * 100;
                      const runPct = (runData.totalMeters / total) * 100;

                      return (
                        <div className="space-y-3">
                          <div className="h-2.5 w-full rounded-full bg-surface-2 overflow-hidden flex gap-0.5">
                            <div
                              style={{ width: `${bikePct}%` }}
                              className="bg-brand-blue transition-all duration-500"
                            />
                            <div
                              style={{ width: `${runPct}%` }}
                              className="bg-warning transition-all duration-500"
                            />
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-4 text-sm tabular-nums">
                            <div className="flex items-center gap-2">
                              <span className="size-2.5 rounded-full bg-brand-blue" />
                              <span className="text-subtle-foreground">
                                Pedalando:
                              </span>
                              <span className="font-bold text-foreground">
                                {formatKm(bikeData.totalMeters)}
                              </span>
                              <span className="text-xs text-subtle-foreground">
                                ({bikePct.toFixed(0)}%)
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="size-2.5 rounded-full bg-warning" />
                              <span className="text-subtle-foreground">
                                Correndo:
                              </span>
                              <span className="font-bold text-foreground">
                                {formatKm(runData.totalMeters)}
                              </span>
                              <span className="text-xs text-subtle-foreground">
                                ({runPct.toFixed(0)}%)
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Bloco 2: Resumo do Ano Selecionado */}
                  <div className="p-6 border-t lg:border-t-0 lg:border-l border-border pt-6 lg:pt-0 lg:pl-8">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-subtle-foreground mb-4">
                      Resumo de {selectedYear}
                    </h3>
                    <div className="space-y-3">
                      {modality !== "corrida" && (
                        <div className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                          <span className="text-sm font-medium text-muted-foreground">
                            Pedalando em {selectedYear}
                          </span>
                          <span className="text-lg font-bold tabular-nums text-foreground">
                            {formatKm(selectedYearBikeMeters)}
                          </span>
                        </div>
                      )}

                      {modality !== "bike" && (
                        <div className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                          <span className="text-sm font-medium text-muted-foreground">
                            Correndo em {selectedYear}
                          </span>
                          <span className="text-lg font-bold tabular-nums text-foreground">
                            {formatKm(selectedYearRunMeters)}
                          </span>
                        </div>
                      )}

                      {modality === "todas" && (
                        <div className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                          <span className="text-sm font-semibold text-foreground">
                            Total em {selectedYear}
                          </span>
                          <span className="text-lg font-bold tabular-nums text-brand-blue">
                            {formatKm(selectedYearTotalMeters)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>


            {/* 3. Recordes: MAIOR PEDAL e MAIOR CORRIDA como cards com rota GPX */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ModalityRecordCard
                label="MAIOR PEDAL"
                type="Ride"
                isBike={true}
                distanceMeters={bikeData.maxActivityDistance}
                averageSpeed={bikeData.maxActivityAverageSpeed}
                elapsedTime={bikeData.maxActivityElapsedTime}
                totalElevationGain={bikeData.maxActivityTotalElevationGain}
                startDate={bikeData.maxActivityStartDate}
                activityId={bikeData.maxActivityId}
                mapPolyline={bikeData.maxActivityMapPolyline}
                _activityName={bikeData.maxActivityName}
              />
              <ModalityRecordCard
                label="MAIOR CORRIDA"
                type="Run"
                isBike={false}
                distanceMeters={runData.maxActivityDistance}
                averageSpeed={runData.maxActivityAverageSpeed}
                elapsedTime={runData.maxActivityElapsedTime}
                totalElevationGain={runData.maxActivityTotalElevationGain}
                startDate={runData.maxActivityStartDate}
                activityId={runData.maxActivityId}
                mapPolyline={runData.maxActivityMapPolyline}
                _activityName={runData.maxActivityName}
              />
            </div>
          </section>
        )}

        {/* TAB 2: ATIVIDADES */}
        {activeSection === "atividades" && (
          <section ref={workoutsSectionRef} className="space-y-5 scroll-mt-48">
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                Treinos de {selectedYear}
              </h2>
              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-surface-2 text-subtle-foreground tabular-nums">
                {workoutsPage.totalCount}
              </span>
            </div>

            {/* Heatmap de atividades realizado (estilo GitHub) */}
            <div className="w-full">
              <ActivityHeatmap workouts={heatmapWorkouts} year={selectedYear} modality={modality} />
            </div>

            <div
              className={`divide-y divide-border rounded-2xl border border-border bg-surface-1 overflow-hidden transition-opacity ${
                isPending ? "opacity-60 pointer-events-none" : "opacity-100"
              }`}
            >
              {workoutsPage.items.length === 0 ? (
                <p className="p-8 text-center text-sm text-subtle-foreground">
                  Nenhum treino encontrado em {selectedYear}.
                </p>
              ) : (
                workoutsPage.items.map((workout) => (
                  <ActivityRowItem
                    key={workout.id}
                    href={`https://www.strava.com/activities/${workout.id}`}
                    name={workout.name}
                    type={workout.type}
                    startDate={workout.startDate}
                    distanceMeters={Number(workout.distance || 0)}
                    averageSpeed={workout.averageSpeed}
                    movingTime={workout.movingTime}
                    totalElevationGain={Number(workout.totalElevationGain || 0)}
                    isBike={isBikeType(workout.type)}
                    accent="orange"
                  />
                ))
              )}
            </div>

            {workoutsPage.totalPages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1 text-xs text-subtle-foreground">
                <p className="tabular-nums">
                  Mostrando{" "}
                  <span className="font-semibold text-muted-foreground">
                    {startItem}–{endItem}
                  </span>{" "}
                  de{" "}
                  <span className="font-semibold text-muted-foreground">
                    {workoutsPage.totalCount}
                  </span>{" "}
                  treinos
                </p>

                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    disabled={workoutsPage.page <= 1 || isPending}
                    onClick={() => handlePageChange(workoutsPage.page - 1)}
                    className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface-1 px-3 py-1.5 font-medium text-muted-foreground hover:bg-surface-2 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="size-3.5 text-subtle-foreground" />
                    Anterior
                  </button>

                  <span className="px-2 font-medium tabular-nums text-subtle-foreground">
                    Página {workoutsPage.page} de {workoutsPage.totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={
                      workoutsPage.page >= workoutsPage.totalPages || isPending
                    }
                    onClick={() => handlePageChange(workoutsPage.page + 1)}
                    className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface-1 px-3 py-1.5 font-medium text-muted-foreground hover:bg-surface-2 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
                  >
                    Próxima
                    <ChevronRight className="size-3.5 text-subtle-foreground" />
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* TAB EQUIPAMENTOS */}
        {activeSection === "equipamentos" && (
          <section className="space-y-5 scroll-mt-48">
            <div className="w-full">
              <GearTabsSection
                activeGear={activeGear}
                retiredGear={retiredGear}
                gearTab={gearTab}
                setGearTab={setGearTab}
              />
            </div>
          </section>
        )}

        {/* TAB 3: PROVAS */}
        {activeSection === "provas" && (
          <section className="space-y-5">
            <div className="flex items-center gap-2.5">
              <Trophy className="size-4 text-warning" />
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                Provas Realizadas
              </h2>
              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-surface-2 text-subtle-foreground tabular-nums">
                {raceWorkouts.length}
              </span>
            </div>

            <div
              className={`divide-y divide-border rounded-2xl border border-border bg-surface-1 overflow-hidden transition-opacity ${
                isLoadingRaces ? "opacity-60 pointer-events-none" : "opacity-100"
              }`}
            >
              {raceWorkouts.length === 0 ? (
                <p className="p-8 text-center text-sm text-subtle-foreground">
                  Nenhuma prova encontrada na base de atividades para este filtro.
                </p>
              ) : (
                raceWorkouts.map((race) => (
                  <ActivityRowItem
                    key={race.id}
                    href={race.stravaUrl}
                    name={race.name}
                    type={race.type}
                    startDate={race.startDate}
                    distanceMeters={race.distanceMeters}
                    averageSpeed={race.averageSpeed}
                    movingTime={race.movingTime}
                    totalElevationGain={race.totalElevationGain}
                    isBike={race.modality === "bike"}
                    accent="amber"
                  />
                ))
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function GearTabsSection({
  activeGear,
  retiredGear,
  gearTab,
  setGearTab,
}: {
  activeGear: GearItem[];
  retiredGear: GearItem[];
  gearTab: "active" | "retired";
  setGearTab: (tab: "active" | "retired") => void;
}) {
  const currentGear = gearTab === "active" ? activeGear : retiredGear;

  const CATEGORY_ICONS: Record<string, React.ReactNode> = {
    watch: <Watch className="size-4 shrink-0" />,
    shoe: <ModalityIcon type="Run" className="size-4 shrink-0" />,
    bike: <ModalityIcon type="Ride" className="size-4 shrink-0" />,
  };

  const CATEGORY_LABELS: Record<string, string> = {
    watch: "Relógio",
    shoe: "Tênis",
    bike: "Bicicleta",
  };

  const formatDistanceKm = (km: number | null) => {
    if (!km) return "0 km";
    return km.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 2 }) + " km";
  };

  return (
    <div className="space-y-4">
      <div className="inline-flex items-center p-1 rounded-lg bg-surface-1 border border-border">
        <button
          type="button"
          onClick={() => setGearTab("active")}
          aria-pressed={gearTab === "active"}
          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
            gearTab === "active"
              ? "bg-surface-2 text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          ATIVO ({activeGear.length})
        </button>
        <button
          type="button"
          onClick={() => setGearTab("retired")}
          aria-pressed={gearTab === "retired"}
          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
            gearTab === "retired"
              ? "bg-surface-2 text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          APOSENTADO ({retiredGear.length})
        </button>
      </div>

      {currentGear.length === 0 ? (
        <p className="text-xs text-subtle-foreground text-center py-4">
          Nenhum equipamento{" "}
          {gearTab === "active" ? "ativo" : "aposentado"} cadastrado.
        </p>
      ) : (
        <div className="divide-y divide-border rounded-xl border bg-card">
          {currentGear.map((item) => {
            const catInfo = CATEGORY_ICONS[item.category];
            const catLabel = CATEGORY_LABELS[item.category] || item.category;

            return (
              <div key={item.id} className="flex items-center justify-between gap-3 p-3">
                <div className="flex items-center gap-2">
                  {catInfo}
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {catLabel}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {item.category !== "watch" && (
                    <div className="text-right hidden sm:block">
                      <p className="text-sm font-bold tabular-nums text-foreground">
                        {formatDistanceKm(item.distanceKm)}
                      </p>
                      <p className="text-[10px] text-subtle-foreground">
                        km acumulados
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}