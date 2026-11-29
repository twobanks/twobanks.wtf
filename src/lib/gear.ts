export type GearCategory = "watch" | "shoe" | "bike";
export type GearStatus = "active" | "retired";

export interface GearItem {
  id: string;
  name: string;
  nickname: string | null;
  brandName: string | null;
  modelName: string | null;
  distance: string | null;
  distanceKm: number | null;
  category: GearCategory;
  status: GearStatus;
  resourceState: number | null;
  userId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export const CATEGORY_LABELS: Record<GearCategory, { label: string; icon: string }> = {
  watch: { label: "Relógio", icon: "⌚" },
  shoe: { label: "Tênis", icon: "👟" },
  bike: { label: "Bicicleta", icon: "🚴" },
};

export function getGearCategoryInfo(category: GearCategory) {
  return CATEGORY_LABELS[category];
}