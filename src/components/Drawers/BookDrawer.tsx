// ==========================================
// Arquivo: src/components/Drawers/BookDrawer.tsx
// ==========================================

"use client"

import { saveBook } from "@/actions/books"
import { zodResolver } from "@hookform/resolvers/zod"
import { DrawerAlert, DrawerShell, drawerFieldClass } from "@/components/Drawers/drawer-shell"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FieldLabel, FieldError } from "@/components/ui/field"
import { Controller, useForm } from "react-hook-form"
import { useState } from "react"
import { bookSchema } from "@/lib/validations/cms"
import type { z } from "zod"

interface BookDrawerProps {
  open: boolean
  onClose: () => void
  book?: { id: string; title: string; author: string; status: string } | null
  onSuccess?: () => void
}

export function BookDrawer({ open, onClose, book, onSuccess }: BookDrawerProps) {
  const [alert, setAlert] = useState<DrawerAlert>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<z.infer<typeof bookSchema>>({
    resolver: zodResolver(bookSchema),
    defaultValues: {
      title: book?.title ?? "",
      author: book?.author ?? "",
      status: (book?.status ?? "planning") as z.infer<typeof bookSchema>["status"],
    },
  })

  const onSubmit = async (_formData: FormData) => {
    if (!(await form.trigger())) return
    setIsSubmitting(true)
    try {
      const values = form.getValues()
      const formData = new FormData()
      formData.append("title", values.title)
      formData.append("author", values.author)
      formData.append("status", values.status)
      if (book?.id) {
        formData.append("id", book.id)
      }
      await saveBook(formData)
      setAlert({
        type: "success",
        message: book ? "Livro atualizado com sucesso" : "Livro cadastrado com sucesso",
      })
      onSuccess?.()
      onClose()
    } catch (_error) {
      setAlert({ type: "error", message: "Erro ao salvar o livro." })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <DrawerShell
      open={open}
      onClose={onClose}
      title={book ? "Editar Livro" : "Novo Livro"}
      description="Preencha os dados da obra literária"
      onSubmit={onSubmit}
      isSubmitting={isSubmitting}
      submitLabel="Salvar"
      alert={alert}
      onAlertClose={() => setAlert(null)}
    >
      <FieldLabel>Título do livro</FieldLabel>
      <Controller
        name="title"
        control={form.control}
        render={({ field }) => (
          <>
            <Input
              {...field}
              placeholder="Título do Livro"
              required
              autoFocus
              className={`md:col-span-2 ${drawerFieldClass}`}
            />
            <FieldError>{form.getFieldState("title").error?.message}</FieldError>
          </>
        )}
      />
      <FieldLabel>Autor</FieldLabel>
      <Controller
        name="author"
        control={form.control}
        render={({ field }) => (
          <>
            <Input
              {...field}
              placeholder="Autor"
              required
              className={`md:col-span-2 ${drawerFieldClass}`}
            />
            <FieldError>{form.getFieldState("author").error?.message}</FieldError>
          </>
        )}
      />
      <div className="md:col-span-2">
        <FieldLabel>Status da leitura</FieldLabel>
        <Controller
          name="status"
          control={form.control}
          render={({ field }) => (
            <>
              <Select {...field} required>
                <SelectTrigger className={`!h-[52px] ${drawerFieldClass}`}>
                  <SelectValue placeholder="Status da Leitura" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="planning">Planejado</SelectItem>
                  <SelectItem value="reading">Lendo</SelectItem>
                  <SelectItem value="completed">Concluído</SelectItem>
                </SelectContent>
              </Select>
              <FieldError>{form.getFieldState("status").error?.message}</FieldError>
            </>
          )}
        />
      </div>
    </DrawerShell>
  )
}
