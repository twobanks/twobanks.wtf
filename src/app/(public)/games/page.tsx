import { getPublicOwnerId } from "@/lib/authz";
import { fetchGames } from "@/actions/games";
import { GamesView } from "@/components/games/GamesView";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Games",
  description:
    "Biblioteca de jogos sincronizada da Steam e PlayStation Network: horas jogadas, troféus e últimos títulos.",
  openGraph: {
    title: "Games",
    description:
      "Acompanhe sua biblioteca de jogos da Steam e PSN em um só lugar.",
    type: "website",
    url: "/games",
  },
  twitter: {
    card: "summary",
    title: "Games",
    description:
      "Acompanhe sua biblioteca de jogos da Steam e PSN em um só lugar.",
  },
};

export const dynamic = "force-dynamic";

export default async function GamesPage() {
  const userId = await getPublicOwnerId();

  // Inicializa com todos os jogos, sem filtro (filtros aplicados no cliente)
  const initialData = await fetchGames({
    userId,
    platform: "all",
    search: undefined,
  });

  return (
    <GamesView initialData={initialData} />
  );
}
