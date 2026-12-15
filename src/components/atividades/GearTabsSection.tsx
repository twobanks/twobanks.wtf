"use client";

import { GearItem } from "@/actions/gear";
import { EmptyState } from "@/components/patterns";
import { ModalityIcon } from "@/components/atividades/ModalityIcon";
import { Watch } from "lucide-react";

interface GearTabsSectionProps {
  activeGear: GearItem[];
  retiredGear: GearItem[];
  gearTab: "active" | "retired";
  setGearTab: (tab: "active" | "retired") => void;
}

export function GearTabsSection({
  activeGear,
  retiredGear,
  gearTab,
  setGearTab,
}: GearTabsSectionProps) {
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
        <EmptyState
          icon={Watch}
          title={`Nenhum equipamento ${gearTab === "active" ? "ativo" : "aposentado"} cadastrado.`}
        />
      ) : (
        <div className="divide-y divide-border border-border bg-background">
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