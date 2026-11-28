"use server";

import { db } from "@/db";
import { photos } from "@/db/schema";
import { eq, or, and } from "drizzle-orm";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export type PhotoDestination = "fotos" | "viagens" | "both";

export interface PhotoRecord {
  id: string;
  title: string;
  imageUrl: string;
  r2Key?: string | null;
  camera?: string | null;
  lens?: string | null;
  aperture?: string | null;
  shutterSpeed?: string | null;
  iso?: string | null;
  location?: string | null;
  displayDestinations: PhotoDestination;
  tripSlug?: string | null;
  tripDaySlug?: string | null;
  createdAt: Date;
}

/**
 * Busca fotos filtrando por destino de exibição.
 * - "fotos": apenas fotos para a galeria /fotos
 * - "viagens": apenas fotos para viagens
 * - "both": fotos para ambos
 */
export async function getPhotosByDestination(
  destination: PhotoDestination
): Promise<PhotoRecord[]> {
  const session = await auth();
  const userId = session?.user?.id;

  const where = and(
    eq(photos.displayDestinations, destination),
    userId ? eq(photos.userId, userId) : undefined
  );

  const rows = await db
    .select()
    .from(photos)
    .where(where)
    .orderBy(photos.createdAt);

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    imageUrl: row.imageUrl,
    r2Key: row.r2Key ?? undefined,
    camera: row.camera ?? undefined,
    lens: row.lens ?? undefined,
    aperture: row.aperture ?? undefined,
    shutterSpeed: row.shutterSpeed ?? undefined,
    iso: row.iso ?? undefined,
    location: row.location ?? undefined,
    displayDestinations: row.displayDestinations as PhotoDestination,
    tripSlug: row.tripSlug ?? undefined,
    tripDaySlug: row.tripDaySlug ?? undefined,
    createdAt: row.createdAt,
  }));
}

/**
 * Busca todas as fotos do banco, ordenadas por mais recentes,
 * independente de displayDestinations.
 */
export async function getAllPhotos(): Promise<PhotoRecord[]> {
  const session = await auth();
  const userId = session?.user?.id;

  const where = userId ? eq(photos.userId, userId) : undefined;

  const rows = await db
    .select()
    .from(photos)
    .where(where)
    .orderBy(photos.createdAt);

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    imageUrl: row.imageUrl,
    r2Key: row.r2Key ?? undefined,
    camera: row.camera ?? undefined,
    lens: row.lens ?? undefined,
    aperture: row.aperture ?? undefined,
    shutterSpeed: row.shutterSpeed ?? undefined,
    iso: row.iso ?? undefined,
    location: row.location ?? undefined,
    displayDestinations: row.displayDestinations as PhotoDestination,
    tripSlug: row.tripSlug ?? undefined,
    tripDaySlug: row.tripDaySlug ?? undefined,
    createdAt: row.createdAt,
  }));
}

/**
 * Busca fotos associadas a uma viagem específica (e opcionalmente a um dia).
 */
export async function getPhotosByTrip(
  tripSlug: string,
  daySlug?: string
): Promise<PhotoRecord[]> {
  const session = await auth();
  const userId = session?.user?.id;

  const conditions = [
    eq(photos.tripSlug, tripSlug),
    or(
      eq(photos.displayDestinations, "viagens"),
      eq(photos.displayDestinations, "both")
    ),
  ];

  if (daySlug) {
    conditions.push(eq(photos.tripDaySlug, daySlug));
  }

  if (userId) {
    conditions.push(eq(photos.userId, userId));
  }

  const rows = await db
    .select()
    .from(photos)
    .where(and(...conditions))
    .orderBy(photos.createdAt);

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    imageUrl: row.imageUrl,
    r2Key: row.r2Key ?? undefined,
    camera: row.camera ?? undefined,
    lens: row.lens ?? undefined,
    aperture: row.aperture ?? undefined,
    shutterSpeed: row.shutterSpeed ?? undefined,
    iso: row.iso ?? undefined,
    location: row.location ?? undefined,
    displayDestinations: row.displayDestinations as PhotoDestination,
    tripSlug: row.tripSlug ?? undefined,
    tripDaySlug: row.tripDaySlug ?? undefined,
    createdAt: row.createdAt,
  }));
}

interface CreatePhotoInput {
  key: string;
  title: string;
  imageUrl: string;
  r2Key?: string;
  camera?: string;
  lens?: string;
  aperture?: string;
  shutterSpeed?: string;
  iso?: string;
  location?: string;
  displayDestinations: PhotoDestination;
  tripSlug?: string;
  tripDaySlug?: string;
}

/**
 * Cadastra uma nova foto no banco de dados.
 */
export async function createPhoto(input: CreatePhotoInput) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Não autorizado.");
  }

  const [row] = await db
    .insert(photos)
    .values({
      title: input.title,
      imageUrl: input.imageUrl,
      r2Key: input.key,
      camera: input.camera ?? null,
      lens: input.lens ?? null,
      aperture: input.aperture ?? null,
      shutterSpeed: input.shutterSpeed ?? null,
      iso: input.iso ?? null,
      location: input.location ?? null,
      displayDestinations: input.displayDestinations,
      tripSlug: input.tripSlug ?? null,
      tripDaySlug: input.tripDaySlug ?? null,
      userId: session.user.id,
    })
    .returning();

  revalidatePath("/admin/fotos");
  revalidatePath("/fotos");
  revalidatePath("/viagens", "layout");

  return {
    id: row.id,
    title: row.title,
    imageUrl: row.imageUrl,
    displayDestinations: row.displayDestinations as PhotoDestination,
  };
}

/**
 * Atualiza uma foto existente.
 */
export async function updatePhoto(
  id: string,
  input: Partial<CreatePhotoInput>
) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Não autorizado.");
  }

  const [row] = await db
    .update(photos)
    .set({
      ...input,
      ...(input.tripSlug !== undefined ? { tripSlug: input.tripSlug } : {}),
      ...(input.tripDaySlug !== undefined
        ? { tripDaySlug: input.tripDaySlug }
        : {}),
    })
    .where(eq(photos.id, id))
    .returning();

  revalidatePath("/admin/fotos");
  revalidatePath("/fotos");
  revalidatePath("/viagens", "layout");

  return row;
}

/**
 * Remove uma foto do banco de dados.
 */
export async function deletePhoto(id: string) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Não autorizado.");
  }

  await db.delete(photos).where(eq(photos.id, id));

  revalidatePath("/admin/fotos");
  revalidatePath("/fotos");
  revalidatePath("/viagens", "layout");
}

/**
 * Busca uma foto por ID.
 */
export async function getPhotoById(id: string): Promise<PhotoRecord | null> {
  const row = await db
    .select()
    .from(photos)
    .where(eq(photos.id, id))
    .limit(1);

  if (!row[0]) return null;

  const r = row[0];
  return {
    id: r.id,
    title: r.title,
    imageUrl: r.imageUrl,
    r2Key: r.r2Key ?? undefined,
    camera: r.camera ?? undefined,
    lens: r.lens ?? undefined,
    aperture: r.aperture ?? undefined,
    shutterSpeed: r.shutterSpeed ?? undefined,
    iso: r.iso ?? undefined,
    location: r.location ?? undefined,
    displayDestinations: r.displayDestinations as PhotoDestination,
    tripSlug: r.tripSlug ?? undefined,
    tripDaySlug: r.tripDaySlug ?? undefined,
    createdAt: r.createdAt,
  };
}
