import { getPublicOwnerId } from "@/lib/authz";
import { fetchGames } from "@/actions/games";
import GamesView from "@/components/games/GamesView";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Jogos",
  description:
    "Biblioteca de jogos sincronizada da Steam e PlayStation Network: horas jogadas, troféus e últimos títulos.",
  openGraph: {
    title: "Jogos",
    description:
      "Acompanhe sua biblioteca de jogos da Steam e PSN em um só lugar.",
    type: "website",
    url: "/games",
  },
  twitter: {
    card: "summary",
    title: "Jogos",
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
    <main className="min-h-screen w-full max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground mb-8">
        Jogos
      </h1>
      <GamesView initialData={initialData} />
    </main>
  );
}
