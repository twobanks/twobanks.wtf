import { redirect } from "next/navigation";

// Mantido para compatibilidade: acessos à rota antiga /atividades são
// redirecionados para /treinos, preservando query strings (filtros, página, etc.).
export default async function AtividadesRedirectPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const query = new URLSearchParams(params as Record<string, string>).toString();
  redirect(`/treinos${query ? `?${query}` : ""}`);
}