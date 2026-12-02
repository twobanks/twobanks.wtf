"use client"

import { useState } from "react"
import Image from "next/image"
import { Plus, Trash2, Image as ImageIcon } from "lucide-react"
import { DrawerShell } from "@/components/Drawers/drawer-shell"
import { createPhoto, deletePhoto } from "@/actions/fotos"
import { useRouter } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

import { FieldLabel, FieldError } from "@/components/ui/field"
import { Controller } from "react-hook-form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { drawerFieldClass } from "@/components/Drawers/drawer-shell"
import { photoSchema } from "@/lib/validations/cms"

export interface PhotoItem {
  id: string
  title: string
  description?: string
  imageUrl: string
  width: number
  height: number
  capturedAt: string
  camera: { model: string }
  location: { name: string; region: string }
  key: string
  size: number
  uploadedAt: string
  displayDestinations: "fotos" | "viagens" | "both"
  tripSlug?: string | null
  tripDaySlug?: string | null
}

interface FotosDrawerProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
}

function FotosDrawer({ open, onClose, onSuccess }: FotosDrawerProps) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [capturedAt, setCapturedAt] = useState("")

  const form = useForm<z.infer<typeof photoSchema>>({
    resolver: zodResolver(photoSchema),
    defaultValues: {
      title: "",
      description: "",
      displayDestinations: "fotos",
      tripSlug: "",
      tripDaySlug: "",
    },
  })

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] ?? null
    setFile(selectedFile)
    if (selectedFile) {
      form.setValue(
        "title",
        selectedFile.name.replace(/\.[^/.]+$/, ""),
        { shouldValidate: true },
      )
    }
  }

  const onSubmit = async (_formData: FormData) => {
    const selectedFile = file
    if (!selectedFile) return
    if (!(await form.trigger())) return

    setUploading(true)
    setError(null)

    try {
      const ext = selectedFile.name.split(".").pop()?.toLowerCase() ?? "jpg"
      const values = form.getValues()
      const title = values.title
      const displayDestinations = values.displayDestinations
      const tripSlug = values.tripSlug
      const tripDaySlug = values.tripDaySlug

      const key = `fotos/${Date.now()}-${title
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "")}.${ext}`

      const presRes = await fetch("/api/fotos/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, contentType: selectedFile.type }),
      })
      if (!presRes.ok) throw new Error("Falha ao obter URL de upload")
      const { uploadUrl } = await presRes.json()

      const putRes = await fetch(uploadUrl, {
        method: "PUT",
        body: selectedFile,
        headers: { "Content-Type": selectedFile.type },
      })
      if (!putRes.ok) throw new Error("Falha ao enviar imagem para o R2")

      await createPhoto({
        key,
        title,
        imageUrl: `https://visao.twobanks.wtf/${key}`,
        camera: "Desconhecida",
        location: "",
        displayDestinations,
        tripSlug: tripSlug || undefined,
        tripDaySlug: tripDaySlug || undefined,
      })

      form.reset({
        title: "",
        description: "",
        displayDestinations: "fotos",
        tripSlug: "",
        tripDaySlug: "",
      })
      setFile(null)
      setCapturedAt("")
      onSuccess()
      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao enviar foto")
    } finally {
      setUploading(false)
    }
  }

  const displayDestinations = useWatch({
    control: form.control,
    name: "displayDestinations",
  })
  const showTripFields =
    displayDestinations === "viagens" || displayDestinations === "both"

  return (
    <DrawerShell
      open={open}
      onClose={onClose}
      title="Nova Fotografia"
      description="Envie uma imagem e defina onde ela será exibida."
      onSubmit={onSubmit}
      isSubmitting={uploading}
      submitLabel="Enviar Foto"
      submitLabelLoading="Enviando..."
      footerExtra={
        error && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-800">
            {error}
          </div>
        )
      }
    >
      <div className="space-y-2">
        <FieldLabel>Arquivo de imagem</FieldLabel>
        <input
          name="file"
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:opacity-90"
          required
        />
      </div>

      <div className="space-y-2">
        <FieldLabel>Título</FieldLabel>
        <Controller
          name="title"
          control={form.control}
          render={({ field }) => (
            <>
              <Input
                {...field}
                placeholder="Título da fotografia"
                required
                className={drawerFieldClass}
              />
              <FieldError>{form.getFieldState("title").error?.message}</FieldError>
            </>
          )}
        />
      </div>

      <div className="md:col-span-2 space-y-2">
        <FieldLabel>Descrição</FieldLabel>
        <Controller
          name="description"
          control={form.control}
          render={({ field }) => (
            <>
              <textarea
                {...field}
                placeholder="Descrição da fotografia..."
                rows={3}
                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
              <FieldError>{form.getFieldState("description").error?.message}</FieldError>
            </>
          )}
        />
      </div>

      <div className="md:col-span-2 space-y-2">
        <FieldLabel>Data da captura</FieldLabel>
        <input
          name="capturedAt"
          type="date"
          defaultValue=""
          onChange={(e) => setCapturedAt(e.target.value)}
          value={capturedAt}
          className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        />
      </div>

      <div className="md:col-span-2 space-y-2">
        <FieldLabel>Exibir em</FieldLabel>
        <Controller
          name="displayDestinations"
          control={form.control}
          render={({ field }) => (
            <>
              <Select {...field}>
                <SelectTrigger className={drawerFieldClass}>
                  <SelectValue placeholder="Selecione o destino" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fotos">Apenas /fotos</SelectItem>
                  <SelectItem value="viagens">Apenas /viagens</SelectItem>
                  <SelectItem value="both">Ambos (/fotos e /viagens)</SelectItem>
                </SelectContent>
              </Select>
              <FieldError>{form.getFieldState("displayDestinations").error?.message}</FieldError>
            </>
          )}
        />
      </div>

      {showTripFields ? (
        <>
          <div className="md:col-span-2 space-y-2">
            <FieldLabel>Slug da Viagem (opcional)</FieldLabel>
            <Controller
              name="tripSlug"
              control={form.control}
              render={({ field }) => (
                <>
                  <Input
                    {...field}
                    placeholder="ex: nordiminas-grande-sertao"
                    className={drawerFieldClass}
                  />
                  <FieldError>{form.getFieldState("tripSlug").error?.message}</FieldError>
                </>
              )}
            />
          </div>
          <div className="md:col-span-2 space-y-2">
            <FieldLabel>Slug do Dia da Viagem (opcional)</FieldLabel>
            <Controller
              name="tripDaySlug"
              control={form.control}
              render={({ field }) => (
                <>
                  <Input
                    {...field}
                    placeholder="ex: dia-01"
                    className={drawerFieldClass}
                  />
                  <FieldError>{form.getFieldState("tripDaySlug").error?.message}</FieldError>
                </>
              )}
            />
          </div>
        </>
      ) : null}
    </DrawerShell>
  )
}

export function FotosAdminClient({ initialPhotos }: { initialPhotos: PhotoItem[] }) {
  const [photos, setPhotos] = useState<PhotoItem[]>(initialPhotos)
  const [openUpload, setOpenUpload] = useState(false)
  const router = useRouter()

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza de que deseja excluir esta fotografia?")) return
    try {
      await deletePhoto(id)
      setPhotos((prev) => prev.filter((p) => p.id !== id))
      router.refresh()
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erro ao excluir foto")
    }
  }

  const handleUploadSuccess = () => {
    setOpenUpload(false)
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Gerenciamento de Fotos</h1>
          <p className="text-sm text-muted-foreground">
            Fotos armazenadas no Cloudflare R2 (bucket twobanks).
          </p>
        </div>
        <button
          onClick={() => setOpenUpload(true)}
          className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="h-4 w-4" /> Nova Foto
        </button>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="p-6">
          {!photos || photos.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground flex flex-col items-center gap-2">
              <ImageIcon className="h-8 w-8 opacity-40" />
              <p>Nenhuma fotografia encontrada.</p>
              <p className="text-xs text-muted-foreground">
                Envie sua primeira foto pelo botão acima.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {photos.map((photo) => (
                <div key={photo.id} className="py-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="relative p-2 rounded-lg bg-surface-1/50">
                      <Image
                        src={photo.imageUrl}
                        alt={photo.title}
                        width={64}
                        height={64}
                        className="h-16 w-24 object-cover rounded-lg"
                        loading="lazy"
                      />
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-semibold text-sm">{photo.title}</p>
                      <p className="text-xs text-muted-foreground truncate max-w-xs">
                        {photo.key} • {photo.size} bytes
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {photo.capturedAt} • {photo.location.name}
                      </p>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          photo.displayDestinations === "both"
                            ? "bg-blue-50 text-blue-700 border border-blue-200"
                            : photo.displayDestinations === "viagens"
                            ? "bg-purple-50 text-purple-700 border border-purple-200"
                            : "bg-gray-50 text-gray-700 border border-gray-200"
                        }`}
                      >
                        {photo.displayDestinations}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleDelete(photo.id)}
                      className="p-2 rounded-lg text-muted-foreground hover:bg-red-50 hover:text-red-600 transition-colors"
                      aria-label="Excluir foto"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <FotosDrawer
        open={openUpload}
        onClose={() => setOpenUpload(false)}
        onSuccess={handleUploadSuccess}
      />
    </div>
  )
}
