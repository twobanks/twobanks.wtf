/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { createRecurringExpense, updateRecurringExpense } from "@/actions/recurringExpenses"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { FloatingAlert } from "@/components/ui/floating-alert"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { FieldLabel, FieldError } from "@/components/ui/field"
import { Controller, useForm } from "react-hook-form"
import { useState } from "react"
import { useDrawer } from "@/contexts/DrawerContext"
import type { RecurringExpenseDrawerProps } from "@/utils/types"
import { recorrenteSchema } from "@/lib/validations/carteira"
import type { z } from "zod"

export function RecurringExpenseDrawer({
  categories,
  accounts,
  recurringExpense,
  onSuccess,
}: RecurringExpenseDrawerProps) {
  const { activeDrawer, openDrawer, closeDrawer } = useDrawer()
  const [floatingAlert, setFloatingAlert] = useState<{
    type: "success" | "error"
    message: string
  } | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm({
    resolver: zodResolver(recorrenteSchema),
    defaultValues: {
      name: recurringExpense?.name ?? "",
      amount: recurringExpense?.amount?.toString() ?? "",
      dueDay: recurringExpense?.dueDay?.toString() ?? "",
      categoryId: recurringExpense?.categoryId?.toString() ?? "",
      accountId: recurringExpense?.accountId?.toString() ?? "",
      frequency: recurringExpense?.frequency ?? "monthly",
      active: Boolean(recurringExpense?.active),
      startMonth: "",
    },
  })

  const openDrawerState = activeDrawer === "recurring"

  const defaultStartMonth = (() => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
  })()

  const handleSubmit = async (formData: FormData) => {
    const isValid = await form.trigger()
    if (!isValid) return

    setIsSubmitting(true)
    try {
      const values = form.getValues()
      formData.append("name", values.name)
      formData.append("amount", values.amount)
      formData.append("dueDay", values.dueDay)
      if (values.categoryId) formData.append("categoryId", values.categoryId)
      if (values.accountId) formData.append("accountId", values.accountId)
      formData.append("frequency", values.frequency)
      formData.append("active", values.active ? "true" : "false")
      if (!recurringExpense && values.startMonth) {
        formData.append("startMonth", values.startMonth)
      }

      if (recurringExpense) {
        formData.append("id", String(recurringExpense.id))
        await updateRecurringExpense(formData)
      } else {
        await createRecurringExpense(formData)
      }
      closeDrawer()
      setFloatingAlert({
        type: "success",
        message: recurringExpense ? "Despesa atualizada!" : "Despesa criada!",
      })
      onSuccess?.()
    } catch (_error) {
      setFloatingAlert({
        type: "error",
        message: "Não foi possível salvar a despesa.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => openDrawer("recurring")}
        className="inline-flex items-center gap-2 bg-surface-2 hover:bg-surface-3 text-foreground px-4 py-2 rounded-lg transition-colors"
      >
        {recurringExpense ? "Editar" : "+ Nova Despesa"}
      </button>

      <Drawer
        open={openDrawerState}
        onOpenChange={(isOpen) => {
          if (!isOpen) closeDrawer()
        }}
      >
        <DrawerContent className="bg-background border-t border-border rounded-t-2xl p-6 shadow-xl">
          <DrawerHeader>
            <DrawerTitle className="text-xl font-semibold text-foreground">
              {recurringExpense ? "Editar Despesa Recorrente" : "Nova Despesa Recorrente"}
            </DrawerTitle>
            <DrawerDescription className="text-sm text-subtle-foreground mb-4">
              Informe os dados da despesa fixa
            </DrawerDescription>
          </DrawerHeader>

          <form onSubmit={(e) => {
            e.preventDefault()
            const formData = new FormData(e.currentTarget as HTMLFormElement)
            handleSubmit(formData)
          }} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FieldLabel>Nome</FieldLabel>
            <Controller
              name="name"
              control={form.control}
              render={({ field }: { field: any }) => (
                <>
                  <Input
                    {...field}
                    placeholder="Nome (ex: Aluguel)"
                    required
                    className="bg-surface-2 border border-border p-3 rounded-lg placeholder:text-subtle-foreground text-foreground focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                  />
                  <FieldError>{form.getFieldState("name").error?.message}</FieldError>
                </>
              )}
            />

            <FieldLabel>Valor</FieldLabel>
            <Controller
              name="amount"
              control={form.control}
              render={({ field }: { field: any }) => (
                <>
                  <Input
                    {...field}
                    type="number"
                    step="0.01"
                    placeholder="Valor"
                    required
                    className="bg-surface-2 border border-border p-3 rounded-lg placeholder:text-subtle-foreground text-foreground focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                  />
                  <FieldError>{form.getFieldState("amount").error?.message}</FieldError>
                </>
              )}
            />

            <FieldLabel>Dia do vencimento</FieldLabel>
            <Controller
              name="dueDay"
              control={form.control}
              render={({ field }: { field: any }) => (
                <>
                  <Input
                    {...field}
                    type="number"
                    min="1"
                    max="31"
                    placeholder="Dia do vencimento"
                    required
                    className="bg-surface-2 border border-border p-3 rounded-lg placeholder:text-subtle-foreground text-foreground focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                  />
                  <FieldError>{form.getFieldState("dueDay").error?.message}</FieldError>
                </>
              )}
            />

            {!recurringExpense && (
              <>
                <FieldLabel>Mês inicial</FieldLabel>
                <Controller
                  name="startMonth"
                  control={form.control}
                  render={({ field }: { field: any }) => (
                    <>
                      <Input
                        {...field}
                        type="month"
                        defaultValue={defaultStartMonth}
                        required
                        className="bg-surface-2 border border-border p-3 rounded-lg placeholder:text-subtle-foreground text-foreground focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                      />
                      <FieldError>{form.getFieldState("startMonth").error?.message}</FieldError>
                    </>
                  )}
                />
              </>
            )}

            <FieldLabel>Categoria</FieldLabel>
            <Controller
              name="categoryId"
              control={form.control}
              render={({ field }: { field: any }) => (
                <>
                  <Select {...field}>
                    <SelectTrigger className="bg-surface-2 border border-border p-3 rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-brand-blue/30">
                      <SelectValue placeholder="Sem categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Sem categoria</SelectItem>
                      {categories?.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldError>{form.getFieldState("categoryId").error?.message}</FieldError>
                </>
              )}
            />

            <FieldLabel>Conta</FieldLabel>
            <Controller
              name="accountId"
              control={form.control}
              render={({ field }: { field: any }) => (
                <>
                  <Select {...field}>
                    <SelectTrigger className="bg-surface-2 border border-border p-3 rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-brand-blue/30">
                      <SelectValue placeholder="Sem conta" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Sem conta</SelectItem>
                      {accounts?.map((acc) => (
                        <SelectItem key={acc.id} value={acc.id}>
                          {acc.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldError>{form.getFieldState("accountId").error?.message}</FieldError>
                </>
              )}
            />

            <FieldLabel>Frequência</FieldLabel>
            <Controller
              name="frequency"
              control={form.control}
              render={({ field }: { field: any }) => (
                <>
                  <Select {...field}>
                    <SelectTrigger className="bg-surface-2 border border-border p-3 rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-brand-blue/30">
                      <SelectValue placeholder="Selecione a frequência" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Mensal</SelectItem>
                      <SelectItem value="quarterly">Trimestral</SelectItem>
                      <SelectItem value="semiannual">Semestral</SelectItem>
                      <SelectItem value="annual">Anual</SelectItem>
                    </SelectContent>
                  </Select>
                  <FieldError>{form.getFieldState("frequency").error?.message}</FieldError>
                </>
              )}
            />

            <FieldLabel>Ativa</FieldLabel>
            <Controller
              name="active"
              control={form.control}
              render={({ field }: { field: any }) => {
                const { value, ...fieldProps } = field
                return (
                  <>
                    <label className="md:col-span-2 flex items-center gap-2 text-sm text-foreground">
                      <input
                        type="checkbox"
                        {...fieldProps}
                        defaultChecked={recurringExpense?.active ?? true}
                        className="rounded border-border bg-surface-2"
                      />
                      Ativa
                    </label>
                    <FieldError>{form.getFieldState("active").error?.message}</FieldError>
                  </>
                )
              }}
            />

            <button
              type="submit"
              disabled={isSubmitting}
              className="md:col-span-2 bg-primary hover:brightness-110 text-primary-foreground font-medium p-3 rounded-lg transition-all disabled:opacity-50"
            >
              {isSubmitting ? "Salvando..." : "Salvar"}
            </button>
          </form>
        </DrawerContent>
      </Drawer>

      {floatingAlert && (
        <FloatingAlert
          type={floatingAlert.type}
          message={floatingAlert.message}
          onClose={() => setFloatingAlert(null)}
        />
      )}
    </>
  )
}
