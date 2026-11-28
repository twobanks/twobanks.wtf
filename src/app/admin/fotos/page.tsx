export const dynamic = "force-dynamic";

import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getAllPhotos } from "@/actions/fotos";
import type { PhotoItem } from "./FotosAdminClient";
import { FotosAdminClient } from "./FotosAdminClient";

export const metadata = {
  title: "Fotos",
};

export default async function AdminFotosPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/");
  }

  const records = await getAllPhotos();

  const initialPhotos: PhotoItem[] = records.map((r) => ({
    id: r.id,
    title: r.title,
    imageUrl: r.imageUrl,
    width: 0,
    height: 0,
    capturedAt: r.createdAt.toISOString().split("T")[0],
    camera: { model: r.camera ?? "Desconhecida" },
    location: {
      name: r.location ?? "",
      region: "",
      latitude: 0,
      longitude: 0,
    },
    key: r.r2Key ?? r.id,
    size: 0,
    uploadedAt: r.createdAt.toISOString(),
    displayDestinations: r.displayDestinations,
    tripSlug: r.tripSlug,
    tripDaySlug: r.tripDaySlug,
  }));

  return <FotosAdminClient initialPhotos={initialPhotos} />;
}
