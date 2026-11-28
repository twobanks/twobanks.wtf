import { NextResponse } from "next/server";
import {
  r2ListPhotos,
  r2SaveMetadata,
  r2PublicUrl,
  r2Delete,
} from "@/lib/r2";
import { auth } from "@/auth";
import { db } from "@/db";
import { photos } from "@/db/schema";
import { getPhotosByDestination } from "@/actions/fotos";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const session = await auth();
    const { searchParams } = new URL(req.url);
    const destination = (searchParams.get("destination") as
      | "fotos"
      | "viagens"
      | "both") ?? "fotos";

    // Busca fotos do banco de dados filtrando por destino
    const photos = await getPhotosByDestination(destination);

    return NextResponse.json({ photos });
  } catch (error) {
    console.error("[API/fotos] Erro ao listar fotos:", error);
    return NextResponse.json(
      { error: "Falha ao listar fotografias." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const {
      key,
      title,
      description,
      width,
      height,
      capturedAt,
      camera,
      location,
      displayDestinations = "fotos",
      tripSlug,
      tripDaySlug,
    } = body;

    if (!key) {
      return NextResponse.json({ error: "Chave do objeto é obrigatória." }, { status: 400 });
    }

    const metadata = {
      id: key.replace("fotos/", "").replace(/\.[^/.]+$/, ""),
      title,
      description,
      imageUrl: r2PublicUrl(key),
      width: width || 0,
      height: height || 0,
      capturedAt: capturedAt || new Date().toISOString().split("T")[0],
      camera: camera || { model: "Desconhecida" },
      location: location || { name: "", region: "", latitude: 0, longitude: 0 },
      key,
      contentType: "image/jpeg",
      size: 0,
      uploadedAt: new Date().toISOString(),
    };

    await r2SaveMetadata({ key, metadata });

    // Salva metadados no banco de dados com destino de exibição
    await db.insert(photos).values({
      title,
      imageUrl: r2PublicUrl(key),
      r2Key: key,
      camera: camera?.model ?? null,
      lens: camera?.lens ?? null,
      aperture: camera?.aperture ?? null,
      shutterSpeed: camera?.shutterSpeed ?? null,
      iso: camera?.iso ? String(camera.iso) : null,
      location: location?.name ?? null,
      displayDestinations,
      tripSlug: tripSlug ?? null,
      tripDaySlug: tripDaySlug ?? null,
      userId: session.user.id,
    });

    return NextResponse.json({ photo: metadata }, { status: 201 });
  } catch (error) {
    console.error("[API/fotos] Erro ao cadastrar foto:", error);
    return NextResponse.json(
      { error: "Falha ao cadastrar fotografia." },
      { status: 500 }
    );
  }
}
