// ==========================================
// Arquivo: src/components/Drawers/PostDrawer.tsx
// ==========================================

"use client"

import { savePost } from "@/actions/blog"
import { zodResolver } from "@hookform/resolvers/zod"
import { DrawerAlert, DrawerShell, drawerFieldClass } from "@/components/Drawers/drawer-shell"
import { Input } from "@/components/ui/input"
import { FieldLabel, FieldError } from "@/components/ui/field"
import { Controller, useForm } from "react-hook-form"
import { useState } from "react"
import { postSchema } from "@/lib/validations/cms"
import type { z } from "zod"

interface PostDrawerProps {
  open: boolean
  onClose: () => void
  post?: {
    id: string
    title: string
    slug: string
    excerpt?: string | null
    content: string
    published: boolean
  } | null
  onSuccess?: () => void
}

export function PostDrawer({ open, onClose, post, onSuccess }: PostDrawerProps) {
  const [alert, setAlert] = useState<DrawerAlert>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<z.infer<typeof postSchema>>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      title: post?.title ?? "",
      slug: post?.slug ?? "",
      excerpt: post?.excerpt ?? "",
      content: post?.content ?? "",
      published: post?.published ?? false,
    },
  })

  const onSubmit = async (_formData: FormData) => {
    if (!(await form.trigger())) return
    setIsSubmitting(true)
    try {
      const values = form.getValues()
      const formData = new FormData()
      formData.append("title", values.title)
      formData.append("slug", values.slug)
      formData.append("excerpt", values.excerpt ?? "")
      formData.append("content", values.content)
      formData.append("published", values.published ? "true" : "false")
      if (post?.id) {
        formData.append("id", post.id)
      }
      await savePost(formData)
      setAlert({
        type: "success",
        message: post ? "Post atualizado com sucesso" : "Post criado com sucesso",
      })
      onSuccess?.()
      onClose()
    } catch (_error) {
      setAlert({ type: "error", message: "Não foi possível salvar o post." })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <DrawerShell
      open={open}
      onClose={onClose}
      title={post ? "Editar Post" : "Novo Post"}
      description="Preencha os campos abaixo para gerenciar o conteúdo do blog"
      onSubmit={onSubmit}
      isSubmitting={isSubmitting}
      submitLabel="Salvar Post"
      alert={alert}
      onAlertClose={() => setAlert(null)}
    >
      <FieldLabel>Título do artigo</FieldLabel>
      <Controller
        name="title"
        control={form.control}
        render={({ field }) => (
          <div>
            <Input
              {...field}
              placeholder="Título do Artigo"
              required
              autoFocus
              className={`md:col-span-2 ${drawerFieldClass}`}
            />
            <FieldError>{form.getFieldState("title").error?.message}</FieldError>
          </div>
        )}
      />
      <FieldLabel>Slug</FieldLabel>
      <Controller
        name="slug"
        control={form.control}
        render={({ field }) => (
          <>
            <Input
              {...field}
              placeholder="Slug (url-amigável)"
              required
              className={`md:col-span-2 ${drawerFieldClass}`}
            />
            <FieldError>{form.getFieldState("slug").error?.message}</FieldError>
          </>
        )}
      />
      <div className="md:col-span-2 space-y-1">
        <FieldLabel>Resumo / Excerpt</FieldLabel>
        <Controller
          name="excerpt"
          control={form.control}
          render={({ field }) => (
            <>
              <textarea
                {...field}
                placeholder="Breve descrição do post..."
                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-base sm:text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring min-h-[80px]"
              />
              <FieldError>{form.getFieldState("excerpt").error?.message}</FieldError>
            </>
          )}
        />
      </div>
      <div className="md:col-span-2 space-y-1">
        <FieldLabel>Conteúdo Completo</FieldLabel>
        <Controller
          name="content"
          control={form.control}
          render={({ field }) => (
            <>
              <textarea
                {...field}
                placeholder="Escreva o conteúdo do post..."
                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-base sm:text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring min-h-[150px]"
                required
              />
              <FieldError>{form.getFieldState("content").error?.message}</FieldError>
            </>
          )}
        />
      </div>
      <div className="md:col-span-2 flex items-center gap-2 pt-2">
        <Controller
          name="published"
          control={form.control}
          render={({ field }) => (
            <>
              <input
                type="checkbox"
                checked={field.value}
                onChange={(e) => field.onChange(e.target.checked)}
                className="rounded border-border bg-surface-2 h-4 w-4"
              />
              <label className="text-sm font-medium">Publicar imediatamente</label>
            </>
          )}
        />
      </div>
    </DrawerShell>
  )
}
