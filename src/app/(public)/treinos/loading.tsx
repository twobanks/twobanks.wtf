import { Loader2 } from "lucide-react"

export default function TreinosLoading() {
  return (
    <div className="min-h-[calc(100vh-var(--header-height,4rem))] w-full flex flex-col items-center justify-center bg-background text-muted-foreground gap-4 px-4">
      <Loader2 className="size-8 animate-spin text-brand-blue" />
      <p className="animate-pulse">Carregando treinos...</p>
    </div>
  )
}
