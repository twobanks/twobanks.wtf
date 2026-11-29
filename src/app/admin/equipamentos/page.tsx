import { auth } from "@/auth";
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { toggleGearStatus, fetchGear } from "@/actions/gear";
import { getGearCategoryInfo } from "@/lib/gear";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";

const GEAR_CATEGORIES: { key: string; label: string; icon: string }[] = [
  { key: "watch", label: "Relógio", icon: "⌚" },
  { key: "shoe", label: "Tênis", icon: "👟" },
  { key: "bike", label: "Bicicleta", icon: "🚴" },
];

export const metadata: Metadata = {
  title: "Equipamentos",
};

export default async function EquipamentosPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userId = session.user.id;

  const allGear = await fetchGear({ userId });

  const handleToggle = async (gearId: string) => {
    const result = await toggleGearStatus(gearId);
    if (!result.ok) {
      alert(result.message);
    }
  };

  const handleSync = async () => {
    try {
      const res = await fetch("/api/sync-gears");
      if (res.ok) {
        // Gear data will be refetched on next load
      }
    } catch (_error) {
      alert("Erro ao sincronizar com Strava.");
    }
  };

  return (
    <main className="min-h-screen bg-background text-foreground p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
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
            <Button onClick={handleSync}>
              <RefreshCw className="size-4 mr-2" />
              Sincronizar Strava
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-12">
          {/* Filtros */}
          <div className="md:col-span-3 space-y-4">
            <div className="p-4 rounded-xl border bg-card border-border">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-subtle-foreground mb-4">
                Filtrar por categoria
              </h3>
              <div className="space-y-2">
                {GEAR_CATEGORIES.map((cat) => (
                  <button
                    key={cat.key}
                    onClick={() => {}}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-border bg-surface-1 text-sm font-medium text-foreground hover:bg-surface-2 transition-colors"
                  >
                    <span>{cat.icon} {cat.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Lista de equipamentos */}
          <div className="md:col-span-9">
            {allGear.length === 0 ? (
              <div className="p-8 text-center text-subtle-foreground">
                Nenhum equipamento cadastrado. Sincronize com o Strava para importar seus equipamentos automaticamente.
              </div>
            ) : (
              <div className="space-y-3">
                {allGear.map((item) => {
                  const info = getGearCategoryInfo(item.category);
                  const isActive = item.status === "active";
                  return (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl border bg-card border-border flex justify-between items-center hover:bg-surface-2/50 transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{info.icon}</span>
                        <div>
                          <p className="font-medium text-foreground">
                            {item.name}
                          </p>
                          <p className="text-xs text-muted-foreground truncate max-w-xs">
                            {item.brandName || ""} {item.modelName || ""}
                            {item.distanceKm != null
                              ? ` • ${item.distanceKm.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 2 })} km`
                              : ""}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            isActive
                              ? "bg-success-subtle text-success border success/20"
                              : "bg-muted text-muted-foreground border border-muted/30"
                          }`}
                        >
                          {isActive ? "Ativo" : "Aposentado"}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggle(item.id)}
                          className="px-2 py-1.5 text-xs"
                        >
                          {isActive ? "Aposentar" : "Reativar"}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}