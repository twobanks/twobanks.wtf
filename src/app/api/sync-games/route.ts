import { auth } from "@/auth";
import { NextRequest, NextResponse } from "next/server";
import { syncGames } from "@/actions/games";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const platform = (request.nextUrl.searchParams.get("platform") ?? "all") as
    | "steam"
    | "psn"
    | "all";

  if (!["steam", "psn", "all"].includes(platform)) {
    return NextResponse.json({ error: "Platforma inválida." }, { status: 400 });
  }

  try {
    const result = await syncGames(platform);
    if (!result.ok) {
      return NextResponse.json({ error: result.message }, { status: 400 });
    }
    return NextResponse.json({
      success: true,
      platform,
      message: result.message,
      synced: (result.steam?.synced ?? 0) + (result.psn?.synced ?? 0),
      steam: result.steam,
      psn: result.psn,
    });
  } catch (_error) {
    console.error("Erro ao sincronizar games:", _error);
    return NextResponse.json(
      { ok: false, message: "Falha ao sincronizar games" },
      { status: 500 },
    );
  }
}
