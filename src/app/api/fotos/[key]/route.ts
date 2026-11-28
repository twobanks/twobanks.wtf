import { NextResponse } from "next/server";
import { r2Delete } from "@/lib/r2";
import { auth } from "@/auth";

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

    await r2DecodeKey(key);
    await r2Delete(decodeURIComponent(key));

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[API/fotos/[key]] Erro ao excluir:", error);
    return NextResponse.json(
      { error: "Falha ao excluir fotografia." },
      { status: 500 }
    );
  }
}

async function r2DecodeKey(key: string): Promise<void> {
  // Valida que a chave começa com o prefixo esperado
  if (!key.startsWith("fotos/")) {
    throw new Error("Chave inválida.");
  }
}
