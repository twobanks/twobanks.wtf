import { NextResponse } from "next/server";
import { r2PresignedUploadUrl } from "@/lib/r2";
import { auth } from "@/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const { key, contentType } = await req.json();

    if (!key || !contentType) {
      return NextResponse.json(
        { error: "Chave e contentType são obrigatórios." },
        { status: 400 }
      );
    }

    const uploadUrl = await r2PresignedUploadUrl({ key, contentType });

    return NextResponse.json({ uploadUrl });
  } catch (error) {
    console.error("[API/fotos/upload] Erro ao gerar presigned URL:", error);
    return NextResponse.json(
      { error: "Falha ao gerar URL de upload." },
      { status: 500 }
    );
  }
}
