import { NextResponse } from "next/server";
import { getPhotosByTrip } from "@/actions/fotos";

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ tripSlug: string }> }
) {
  try {
    const { tripSlug } = await params;
    const { searchParams } = new URL(req.url);
    const daySlug = searchParams.get("daySlug") || undefined;

    const photos = await getPhotosByTrip(tripSlug, daySlug);

    return NextResponse.json({ photos });
  } catch (error) {
    console.error("[API/fotos/trip] Erro ao listar fotos da viagem:", error);
    return NextResponse.json(
      { error: "Falha ao listar fotografias da viagem." },
      { status: 500 }
    );
  }
}
