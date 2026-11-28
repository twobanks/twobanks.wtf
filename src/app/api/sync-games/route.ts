import { auth } from "@/auth";
import { NextResponse } from "next/server";
import { syncGamesAction } from "@/actions/sync-games";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const result = await syncGamesAction();
    return NextResponse.json(result, { status: result.ok ? 200 : 207 });
  } catch (_error) {
    console.error("Erro ao sincronizar games:", _error);
    return NextResponse.json(
      { ok: false, message: "Falha ao sincronizar games" },
      { status: 500 },
    );
  }
}
