// ==========================================
// Arquivo: src/components/Drawers/CategoryDrawer.tsx
// ==========================================

/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { createCategory, updateCategory } from "@/actions/categories"
import { zodResolver } from "@hookform/resolvers/zod"
import { DrawerAlert, DrawerShell, drawerFieldClass, drawerSelectContentClass, drawerSelectItemClass, drawerSelectTriggerClass } from "@/components/Drawers/drawer-shell"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FieldLabel, FieldError } from "@/components/ui/field"
import { useDrawer } from "@/contexts/DrawerContext"
import { CategoryDrawerProps } from "@/utils/types"
import { Controller, useForm } from "react-hook-form"
import { useState } from "react"
import { categoriaSchema } from "@/lib/validations/carteira"
import type { z } from "zod"

export function CategoryDrawer({ category, onSuccess }: CategoryDrawerProps) {
  const { activeDrawer, closeDrawer } = useDrawer()
  const [alert, setAlert] = useState<DrawerAlert>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<z.infer<typeof categoriaSchema>>({
    resolver: zodResolver(categoriaSchema),
    defaultValues: {
      name: category?.name ?? "",
      type: (category?.type ?? "expense") as z.infer<typeof categoriaSchema>["type"],
    },
  })

  const isOpen = Boolean(category) || activeDrawer === "category"

  const handleClose = () => {
    closeDrawer()
  }

  const handleSubmit = async (formData: FormData) => {
    const isValid = await form.trigger()
    if (!isValid) return

    setIsSubmitting(true)
    try {
      const values = form.getValues()
      formData.append("name", values.name)
      formData.append("type", values.type)
      if (category) {
        formData.append("id", String(category.id))
        await updateCategory(formData)
      } else {
        await createCategory(formData)
      }
      handleClose()
      setAlert({
        type: "success",
        message: category ? "Categoria atualizada!" : "Categoria criada!",
      })
      onSuccess?.()
    } catch (_error) {
      setAlert({
        type: "error",
        message: "Não foi possível salvar a categoria.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <DrawerShell
      open={isOpen}
      onClose={handleClose}
      title={category ? "Editar Categoria" : "Nova Categoria"}
      description={category ? "Atualize os dados da categoria" : "Informe os dados da categoria"}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
      submitLabel="Salvar"
      alert={alert}
      onAlertClose={() => setAlert(null)}
    >
      <FieldLabel>Nome da categoria</FieldLabel>
      <Controller
        name="name"
        control={form.control}
        render={({ field }: { field: any }) => (
          <>
            <Input
              {...field}
              placeholder="Nome da categoria"
              required
              autoFocus
              className={`md:col-span-2 ${drawerFieldClass}`}
            />
            <FieldError>{form.getFieldState("name").error?.message}</FieldError>
          </>
        )}
      />
      <div className="md:col-span-2">
        <FieldLabel>Tipo</FieldLabel>
        <Controller
          name="type"
          control={form.control}
          render={({ field }: { field: any }) => (
            <>
              <Select
                {...field}
                required
              >
                <SelectTrigger className={drawerSelectTriggerClass}>
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent className={drawerSelectContentClass}>
                  <SelectItem value="expense" className={drawerSelectItemClass}>Despesa</SelectItem>
                  <SelectItem value="income" className={drawerSelectItemClass}>Receita</SelectItem>
                </SelectContent>
              </Select>
              <FieldError>{form.getFieldState("type").error?.message}</FieldError>
            </>
          )}
        />
      </div>
    </DrawerShell>
  )
}
