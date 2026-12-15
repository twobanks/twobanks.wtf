import { NotFound } from "@/components/patterns";

export default function PublicNotFound() {
  return (
    <NotFound
      title="Página não encontrada"
      description="O endereço acessado não existe ou foi removido."
      homeHref="/"
    />
  );
}
