"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Plus, Trash2, Image as ImageIcon, Loader2 } from "lucide-react";

interface PhotoItem {
  id: string;
  title: string;
  description?: string;
  imageUrl: string;
  width: number;
  height: number;
  capturedAt: string;
  camera: { model: string };
  location: { name: string; region: string };
  key: string;
  size: number;
  uploadedAt: string;
  displayDestinations: "fotos" | "viagens" | "both";
  tripSlug?: string | null;
  tripDaySlug?: string | null;
}

export function FotosAdminClient() {
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [openUpload, setOpenUpload] = useState(false);
  const [form, setForm] = useState({
    file: null as File | null,
    title: "",
    description: "",
    capturedAt: "",
    displayDestinations: "fotos" as "fotos" | "viagens" | "both",
    tripSlug: "",
    tripDaySlug: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fetchPhotos = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/fotos", { cache: "no-store" });
      if (!res.ok) throw new Error("Falha ao listar fotos");
      const data = await res.json();
      setPhotos(data.photos ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro desconhecido");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPhotos();
  }, [fetchPhotos]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setForm((prev) => ({ ...prev, file }));
    if (file) {
      setForm((prev) => ({
        ...prev,
        title: file.name.replace(/\.[^/.]+$/, ""),
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.file) return;

    setUploading(true);
    setError(null);
    setSuccess(null);

    try {
      const ext = form.file.name.split(".").pop()?.toLowerCase() ?? "jpg";
      const key = `fotos/${Date.now()}-${form.title
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "")}.${ext}`;

      const presRes = await fetch("/api/fotos/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, contentType: form.file.type }),
      });
      if (!presRes.ok) throw new Error("Falha ao obter URL de upload");
      const { uploadUrl } = await presRes.json();

      const putRes = await fetch(uploadUrl, {
        method: "PUT",
        body: form.file,
        headers: { "Content-Type": form.file.type },
      });
      if (!putRes.ok) throw new Error("Falha ao enviar imagem para o R2");

      const metaRes = await fetch("/api/fotos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key,
          title: form.title,
          description: form.description,
          width: 0,
          height: 0,
          capturedAt: form.capturedAt || new Date().toISOString().split("T")[0],
          camera: { model: "Desconhecida" },
          location: { name: "", region: "", latitude: 0, longitude: 0 },
          displayDestinations: form.displayDestinations,
          tripSlug: form.tripSlug || undefined,
          tripDaySlug: form.tripDaySlug || undefined,
        }),
      });
      if (!metaRes.ok) throw new Error("Falha ao salvar metadados");

      setSuccess("Foto enviada com sucesso.");
      setForm({
        file: null,
        title: "",
        description: "",
        capturedAt: "",
        displayDestinations: "fotos",
        tripSlug: "",
        tripDaySlug: "",
      });
      setOpenUpload(false);
      await fetchPhotos();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao enviar foto");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string, key: string) => {
    if (!confirm("Tem certeza de que deseja excluir esta fotografia?")) return;
    try {
      const res = await fetch(`/api/fotos/${encodeURIComponent(key)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Falha ao excluir");
      await fetchPhotos();
      setSuccess("Foto excluída.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao excluir foto");
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand-blue" />
      </div>
    );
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
          className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
          disabled={uploading}
        >
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Enviando...
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" /> Nova Foto
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-800">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-sm text-green-800 mb-4">
          {success}
        </div>
      )}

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
                      onClick={() => handleDelete(photo.id, photo.key)}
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

      <div
        className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm ${
          openUpload ? "" : "hidden"
        }`}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpenUpload(false);
        }}
      >
        <div className="bg-surface-1 rounded-xl border border-border p-6 max-w-md w-full shadow-xl">
          <h2 className="text-lg font-bold tracking-tight mb-4">Nova Fotografia</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Arquivo de imagem</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:opacity-90"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Título</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Título da fotografia"
                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Descrição</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Descrição da fotografia..."
                rows={3}
                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Data da captura</label>
              <input
                type="date"
                value={form.capturedAt}
                onChange={(e) => setForm((prev) => ({ ...prev, capturedAt: e.target.value }))}
                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Exibir em</label>
              <select
                value={form.displayDestinations}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    displayDestinations: e.target.value as "fotos" | "viagens" | "both",
                  }))
                }
                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="fotos">Apenas /fotos</option>
                <option value="viagens">Apenas /viagens</option>
                <option value="both">Ambos (/fotos e /viagens)</option>
              </select>
            </div>
            {form.displayDestinations === "viagens" || form.displayDestinations === "both" ? (
              <>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Slug da Viagem (opcional)</label>
                  <input
                    type="text"
                    value={form.tripSlug}
                    onChange={(e) => setForm((prev) => ({ ...prev, tripSlug: e.target.value }))}
                    placeholder="ex: nordiminas-grande-sertao"
                    className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Slug do Dia da Viagem (opcional)</label>
                  <input
                    type="text"
                    value={form.tripDaySlug}
                    onChange={(e) => setForm((prev) => ({ ...prev, tripDaySlug: e.target.value }))}
                    placeholder="ex: dia-01"
                    className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  />
                </div>
              </>
            ) : null}
            <div className="flex items-center justify-between pt-4">
              <button
                type="button"
                onClick={() => setOpenUpload(false)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-surface-2 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={uploading || !form.file}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {uploading ? "Enviando..." : "Enviar Foto"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}