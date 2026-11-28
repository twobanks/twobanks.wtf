import { NextResponse } from "next/server";
import { r2Delete } from "@/lib/r2";
import { auth } from "@/auth";
import { db } from "@/db";
import { photos } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ key: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const { key } = await params;
    if (!key) {
      return NextResponse.json({ error: "Chave não informada." }, { status: 400 });
    }

    if (!key.startsWith("fotos/")) {
      throw new Error("Chave inválida.");
    }

    const decodedKey = decodeURIComponent(key);

    // Exclui do banco de dados
    await db.delete(photos).where(eq(photos.r2Key, decodedKey));

    // Exclui do R2
    await r2Delete(decodedKey);

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[API/fotos/[key]] Erro ao excluir:", error);
    return NextResponse.json(
      { error: "Falha ao excluir fotografia." },
      { status: 500 }
    );
  }
}
