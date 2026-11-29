import { auth } from "@/auth";
import { NextResponse } from "next/server";
import { syncGamesFromSteam } from "@/actions/games";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const result = await syncGamesFromSteam();
    if (!result.ok) {
      return NextResponse.json({ error: result.message }, { status: 400 });
    }
    return NextResponse.json({
      success: true,
      message: result.message,
      synced: result.synced ?? 0,
    });
  } catch (_error) {
    console.error("Erro ao sincronizar games:", _error);
    return NextResponse.json(
      { ok: false, message: "Falha ao sincronizar games" },
      { status: 500 },
    );
  }
}
