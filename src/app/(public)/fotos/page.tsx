import { FotografiasView } from "@/components/FotografiasView";
import type { Metadata } from "next";
import type { PhotoItem } from "@/data/fotografias";
import { getPhotosByDestination } from "@/actions/fotos";

export const metadata: Metadata = {
  title: "Fotos",
  description: "Portfólio de fotografias de trilhas, ciclismo e paisagens.",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/fotos",
    title: "Fotos",
    description: "Portfólio de fotografias de trilhas, ciclismo e paisagens.",
    siteName: "BANKS",
  },
  twitter: {
    card: "summary",
    title: "Fotos",
    description: "Portfólio de fotografias de trilhas, ciclismo e paisagens.",
  },
};

export default async function FotosPage() {
  const records = await getPhotosByDestination("fotos");

  const photos: PhotoItem[] = records.map((r) => ({
    id: r.id,
    title: r.title,
    imageUrl: r.imageUrl,
    width: undefined,
    height: undefined,
    capturedAt: r.createdAt.toISOString().split("T")[0],
    camera: {
      model: r.camera ?? "Desconhecida",
      lens: r.lens ?? undefined,
      focalLength: undefined,
      aperture: r.aperture ?? undefined,
      shutterSpeed: r.shutterSpeed ?? undefined,
      iso: r.iso ? Number(r.iso) : undefined,
    },
    location: {
      name: r.location ?? "",
      region: "",
      latitude: 0,
      longitude: 0,
    },
  }));

  return <FotografiasView photos={photos} />;
}