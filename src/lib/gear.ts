export type GearCategory = "watch" | "shoe" | "bike";
export type GearStatus = "active" | "retired";

export const CATEGORY_LABELS: Record<GearCategory, { label: string; icon: string }> = {
  watch: { label: "Relógio", icon: "⌚" },
  shoe: { label: "Tênis", icon: "👟" },
  bike: { label: "Bicicleta", icon: "🚴" },
};

export function getGearCategoryInfo(category: GearCategory) {
  return CATEGORY_LABELS[category];
}