import { FotografiasView } from "@/components/FotografiasView";
import type { Metadata } from "next";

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
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL ?? ""}/api/fotos?destination=fotos`,
    { cache: "no-store" }
  );
  const photos = res.ok ? (await res.json()).photos ?? [] : [];

  return <FotografiasView photos={photos} />;
}