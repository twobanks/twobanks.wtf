"use server";

import { auth } from "@/auth";
import { db } from "@/db";
import { gear } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { fetchAndSaveAllGearDetails } from "@/lib/strava";
import { GearCategory, GearStatus } from "@/lib/gear";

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

export async function fetchGear({
  userId,
  status,
  category,
}: {
  userId: string;
  status?: GearStatus;
  category?: GearCategory;
}): Promise<GearItem[]> {
  try {
    const conditions = [eq(gear.userId, userId)];

    if (status) {
      conditions.push(eq(gear.status, status));
    }
    if (category) {
      conditions.push(eq(gear.category, category));
    }

    const rows = await db
      .select()
      .from(gear)
      .where(and(...conditions))
      .orderBy(gear.createdAt);

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      nickname: row.nickname ?? null,
      brandName: row.brandName ?? null,
      modelName: row.modelName ?? null,
      distance: row.distance ?? null,
      distanceKm: row.distanceKm ? Number(row.distanceKm) : null,
      category: row.category as GearCategory,
      status: row.status as GearStatus,
      resourceState: row.resourceState ?? null,
      userId: row.userId ?? null,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    }));
  } catch (_error) {
    console.warn("Erro ao buscar equipamentos:", _error);
    return [];
  }
}

export async function toggleGearStatus(gearId: string): Promise<{
  ok: boolean;
  message: string;
  newStatus?: GearStatus;
}> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, message: "Não autorizado." };
  }

  const [existing] = await db
    .select()
    .from(gear)
    .where(eq(gear.id, gearId))
    .limit(1);

  if (!existing) {
    return { ok: false, message: "Equipamento não encontrado." };
  }

  if (existing.userId && existing.userId !== session.user.id) {
    return { ok: false, message: "Não autorizado a modificar este equipamento." };
  }

  const newStatus: GearStatus = existing.status === "active" ? "retired" : "active";

  await db
    .update(gear)
    .set({ status: newStatus, updatedAt: new Date() })
    .where(eq(gear.id, gearId));

  revalidatePath("/atividades");
  revalidatePath("/admin/equipamentos");

  return {
    ok: true,
    message: `Equipamento marcado como ${newStatus === "active" ? "ativo" : "aposentado"}.`,
    newStatus,
  };
}

export async function syncGearFromStrava(): Promise<{
  ok: boolean;
  message: string;
}> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, message: "Não autorizado." };
  }

  try {
    await fetchAndSaveAllGearDetails();
    revalidatePath("/atividades");
    revalidatePath("/admin/equipamentos");
    return { ok: true, message: "Equipamentos sincronizados com o Strava." };
  } catch (_error) {
    return {
      ok: false,
      message:
        _error instanceof Error ? _error.message : "Erro ao sincronizar equipamentos.",
    };
  }
}

export async function upsertGear({
  id,
  name,
  category,
  status,
  distanceKm,
  brandName,
  modelName,
}: {
  id?: string;
  name: string;
  category: GearCategory;
  status?: GearStatus;
  distanceKm?: number | null;
  brandName?: string | null;
  modelName?: string | null;
}): Promise<{ ok: boolean; message: string; gearId?: string }> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, message: "Não autorizado." };
  }

  const now = new Date();

  if (id) {
    const [existing] = await db
      .select()
      .from(gear)
      .where(eq(gear.id, id))
      .limit(1);

    if (!existing) {
      return { ok: false, message: "Equipamento não encontrado." };
    }
    if (existing.userId && existing.userId !== session.user.id) {
      return { ok: false, message: "Não autorizado a modificar este equipamento." };
    }

    await db
      .update(gear)
      .set({
        name,
        category,
        status: status ?? existing.status,
        distanceKm: distanceKm != null ? String(distanceKm) : null,
        brandName: brandName ?? null,
        modelName: modelName ?? null,
        updatedAt: now,
      })
      .where(eq(gear.id, id));

    revalidatePath("/atividades");
    revalidatePath("/admin/equipamentos");

    return { ok: true, message: "Equipamento atualizado.", gearId: id };
  }

  const newId = crypto.randomUUID();

  const [inserted] = await db
    .insert(gear)
    .values({
      id: newId,
      name,
      category,
      status: status ?? "active",
      distanceKm: distanceKm != null ? String(distanceKm) : null,
      brandName: brandName ?? null,
      modelName: modelName ?? null,
      userId: session.user.id,
      createdAt: now,
      updatedAt: now,
    })
    .returning({ id: gear.id });

    revalidatePath("/atividades");
    revalidatePath("/admin/equipamentos");

    return {
      ok: true,
      message: "Equipamento criado com sucesso.",
      gearId: inserted.id,
    };
}