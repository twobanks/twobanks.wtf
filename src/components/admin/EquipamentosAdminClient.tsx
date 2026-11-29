"use client";

import { toggleGearStatus } from "@/actions/gear";
import { getGearCategoryInfo, GearItem } from "@/lib/gear";
import { Button } from "@/components/ui/button";
import { Bike, Footprints, RefreshCw, Watch } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMemo, useState } from "react";

const CATEGORY_OPTIONS: { key: string; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "all", label: "Todas", icon: RefreshCw },
  { key: "watch", label: "Relógio", icon: Watch },
  { key: "shoe", label: "Tênis", icon: Footprints },
  { key: "bike", label: "Bicicleta", icon: Bike },
];

const STATUS_OPTIONS: { key: string; label: string }[] = [
  { key: "all", label: "Todos" },
  { key: "active", label: "Ativos" },
  { key: "retired", label: "Aposentados" },
];

interface EquipamentosAdminClientProps {
  allGear: GearItem[];
}

export default function EquipamentosAdminClient({
  allGear,
}: EquipamentosAdminClientProps) {
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [toggling, setToggling] = useState<Set<string>>(new Set());

  const filteredGear = useMemo(() => {
    return allGear.filter((item) => {
      const matchCategory =
        categoryFilter === "all" || item.category === categoryFilter;
      const matchStatus =
        statusFilter === "all" || item.status === statusFilter;
      return matchCategory && matchStatus;
    });
  }, [allGear, categoryFilter, statusFilter]);

  const countsByCategory = useMemo(() => {
    const counts: Record<string, number> = { all: allGear.length };
    for (const item of allGear) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [allGear]);

  const countsByStatus = useMemo(() => {
    const counts: Record<string, number> = { all: allGear.length };
    for (const item of allGear) {
      counts[item.status] = (counts[item.status] || 0) + 1;
    }
    return counts;
  }, [allGear]);

  const handleToggle = async (gearId: string) => {
    setToggling((prev) => new Set([...prev, gearId]));
    try {
      const result = await toggleGearStatus(gearId);
      if (!result.ok) {
        alert(result.message);
      }
    } finally {
      setToggling((prev) => {
        const next = new Set(prev);
        next.delete(gearId);
        return next;
      });
    }
  };

  const handleSync = async () => {
    try {
      const res = await fetch("/api/sync-gears");
      if (!res.ok) {
        alert("Erro ao sincronizar com Strava.");
      }
    } catch (_error) {
      alert("Erro ao sincronizar com Strava.");
    }
  };

  const formatDistanceKm = (km: number | null) => {
    if (!km) return "0 km";
    return km.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 2 }) + " km";
  };

  const isToggling = (id: string) => toggling.has(id);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Equipamentos
          </h1>
          <p className="text-sm text-muted-foreground">
            Gerencie seus relógios, tênis e bicicletas. Sincronize com o Strava para importar automaticamente.
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleSync} disabled={isToggling("sync")}>
            <RefreshCw className="size-4 mr-2" />
            Sincronizar Strava
          </Button>
        </div>
      </div>

      {filteredGear.length === 0 ? (
        <div className="p-8 text-center text-subtle-foreground">
          Nenhum equipamento cadastrado. Sincronize com o Strava para importar seus equipamentos automaticamente.
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <Tabs defaultValue="all" onValueChange={setCategoryFilter}>
                <TabsList className="inline-flex w-auto max-w-full flex-wrap h-auto gap-2">
                  {CATEGORY_OPTIONS.map((cat) => {
                const IconComponent = cat.icon;
                return (
                    <TabsTrigger
                      key={cat.key}
                      value={cat.key}
                      className={`px-3 py-2 text-sm font-medium border border-transparent whitespace-nowrap transition-colors cursor-pointer ${
                        categoryFilter === cat.key
                          ? "bg-surface-2 text-foreground shadow-sm"
                          : "text-muted-foreground hover:bg-surface-2"
                      }`}
                    >
                    <IconComponent className="size-4 shrink-0 mr-1" />
                    {cat.label} ({countsByCategory[cat.key] || 0})
                    </TabsTrigger>
                );
              })}
                </TabsList>
              </Tabs>
            </div>

            <div className="min-w-0">
              <Tabs defaultValue="all" onValueChange={setStatusFilter}>
                <TabsList className="inline-flex w-auto max-w-full flex-wrap h-auto gap-2">
                  {STATUS_OPTIONS.map((st) => (
                    <TabsTrigger
                      key={st.key}
                      value={st.key}
                      className={`px-3 py-2 text-sm font-medium border border-transparent whitespace-nowrap transition-colors cursor-pointer ${
                        statusFilter === st.key
                          ? "bg-surface-2 text-foreground shadow-sm"
                          : "text-muted-foreground hover:bg-surface-2"
                      }`}
                    >
                      {st.label} ({countsByStatus[st.key] || 0})
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </div>
          </div>

          <div className="rounded-xl border bg-card border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-24">Categoria</TableHead>
                  <TableHead>Nome / Marca / Modelo</TableHead>
                  <TableHead className="text-right w-24">Quilometragem</TableHead>
                  <TableHead className="w-20">Status</TableHead>
                  <TableHead className="w-20">Ação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredGear.map((item) => {
                  const info = getGearCategoryInfo(item.category);
                  const isActive = item.status === "active";
                  return (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium text-foreground">
                        <span className="text-lg">{info.icon}</span>{" "}
                        {info.label}
                      </TableCell>
                      <TableCell className="font-medium text-foreground truncate max-w-xs">
                        {item.name}
                        {item.brandName || item.modelName ? (
                          <p className="text-xs text-muted-foreground mt-0.5 truncate">
                            {item.brandName || ""} {item.modelName || ""}
                          </p>
                        ) : null}
                      </TableCell>
                      <TableCell className="text-right text-sm font-medium tabular-nums text-foreground">
                        {formatDistanceKm(item.distanceKm)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            isActive ? "success" : "outline"
                          }
                          className={`text-xs ${
                            isActive
                              ? "bg-success-subtle text-success border-success/20"
                              : "bg-muted text-muted-foreground border border-muted/30"
                          }`}
                        >
                          {isActive ? "Ativo" : "Aposentado"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggle(item.id)}
                          disabled={isToggling(item.id)}
                          className="px-2 py-1 text-xs"
                        >
                          {isToggling(item.id)
                            ? "…"
                            : isActive
                              ? "Aposentar"
                              : "Reativar"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </>
      )}
    </div>
  );
}