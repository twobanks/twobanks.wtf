import { auth } from "@/auth";
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { fetchGames, fetchGamesKpis } from "@/actions/games";
import GamesAdminClient from "@/components/admin/GamesAdminClient";

export const metadata: Metadata = {
  title: "Jogos",
};

export default async function AdminGamesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userId = session.user.id;

  const gamesResult = await fetchGames({ userId, platform: "all" });
  const kpis = await fetchGamesKpis({ userId, platform: "all" });

  return (
    <main className="min-h-screen bg-background text-foreground p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        <GamesAdminClient
          initialGames={gamesResult.items}
          initialKpis={kpis}
          userId={userId}
        />
      </div>
    </main>
  );
}
