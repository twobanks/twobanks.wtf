/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { createCreditCardAdjustment } from "@/actions/wallet"
import { zodResolver } from "@hookform/resolvers/zod"
import { DrawerAlert, DrawerShell, drawerFieldClass, drawerSelectContentClass, drawerSelectItemClass, drawerSelectTriggerClass } from "@/components/Drawers/drawer-shell"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FieldLabel, FieldError } from "@/components/ui/field"
import { Plus } from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import { useState } from "react"
import { ajusteFaturaSchema } from "@/lib/validations/carteira"
import type { z } from "zod"

export function CreditCardAdjustmentDrawer({ creditCardId }: { creditCardId: number }) {
  const [open, setOpen] = useState(false)
  const [alert, setAlert] = useState<DrawerAlert>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<z.infer<typeof ajusteFaturaSchema>>({
    resolver: zodResolver(ajusteFaturaSchema),
    defaultValues: {
      type: "refund",
      description: "",
      amount: "",
      date: "",
    },
  })

  const handleSubmit = async (formData: FormData) => {
    const isValid = await form.trigger()
    if (!isValid) return

    setIsSubmitting(true)
    formData.append("creditCardId", String(creditCardId))
    try {
      await createCreditCardAdjustment(formData)
      setAlert({ type: "success", message: "Ajuste lançado com sucesso!" })
      setOpen(false)
    } catch (_error) {
      setAlert({ type: "error", message: "Erro ao lançar ajuste." })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <DrawerShell
      open={open}
      onClose={() => setOpen(false)}
      title="Lançar Ajuste na Fatura"
      description="Registre estornos, cashbacks ou taxas avulsas."
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
      submitLabel="Salvar Ajuste"
      alert={alert}
      onAlertClose={() => setAlert(null)}
      trigger={
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 bg-surface-2 hover:bg-surface-3 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} /> Lançar Estorno/Taxa
        </button>
      }
    >
      <div className="md:col-span-2">
        <FieldLabel>Tipo de Ajuste</FieldLabel>
        <Controller
          name="type"
          control={form.control}
          render={({ field }) => (
            <>
              <Select
                {...field}
                defaultValue="refund"
              >
                <SelectTrigger className={drawerSelectTriggerClass}>
                  <SelectValue placeholder="Tipo de Ajuste" />
                </SelectTrigger>
                <SelectContent className={drawerSelectContentClass}>
                  <SelectItem value="refund" className={drawerSelectItemClass}>Estorno de Compra (Crédito)</SelectItem>
                  <SelectItem value="cashback" className={drawerSelectItemClass}>Cashback (Crédito)</SelectItem>
                  <SelectItem value="fee" className={drawerSelectItemClass}>Taxa / Anuidade (Débito)</SelectItem>
                </SelectContent>
              </Select>
              <FieldError>{form.getFieldState("type").error?.message}</FieldError>
            </>
          )}
        />
      </div>

      <FieldLabel>Descrição</FieldLabel>
      <Controller
        name="description"
        control={form.control}
        render={({ field }) => (
          <>
            <Input
              {...field}
              placeholder="Descrição (Ex: Estorno Uber)"
              required
              className={`md:col-span-2 ${drawerFieldClass}`}
            />
            <FieldError>{form.getFieldState("description").error?.message}</FieldError>
          </>
        )}
      />

      <FieldLabel>Valor</FieldLabel>
      <Controller
        name="amount"
        control={form.control}
        render={({ field }) => (
          <>
            <Input
              {...field}
              type="number"
              step="0.01"
              placeholder="Valor (R$)"
              required
              className={drawerFieldClass}
            />
            <FieldError>{form.getFieldState("amount").error?.message}</FieldError>
          </>
        )}
      />

      <FieldLabel>Data</FieldLabel>
      <Controller
        name="date"
        control={form.control}
        render={({ field }) => (
          <>
            <Input
              {...field}
              type="date"
              required
              className={drawerFieldClass}
            />
            <FieldError>{form.getFieldState("date").error?.message}</FieldError>
          </>
        )}
      />
    </DrawerShell>
  )
}
