import { NotFound } from "@/components/patterns";

export default function AdminNotFound() {
  return (
    <div className="min-h-[400px] w-full flex flex-col items-center justify-center">
      <NotFound
        title="Página não encontrada"
        description="O endereço acessado não existe ou foi removido."
        homeHref="/admin"
      />
    </div>
  );
}
