// ==========================================
// Arquivo: src/components/Drawers/CreditCardDrawer.tsx (Corrigido)
// ==========================================

/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { createCreditCard, updateCreditCard } from "@/actions/creditCards"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  DrawerAlert,
  drawerFieldClass,
  DrawerShell,
} from "@/components/Drawers/drawer-shell"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { FieldLabel, FieldError } from "@/components/ui/field"
import { useDrawer } from "@/contexts/DrawerContext"
import { CreditCardDrawerProps } from "@/utils/types"
import { Pencil, Plus } from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import { useState } from "react"
import { cartaoSchema } from "@/lib/validations/carteira"
import type { z } from "zod"

export function CreditCardDrawer({ creditCard, onSuccess }: CreditCardDrawerProps) {
  const { activeDrawer, closeDrawer } = useDrawer()
  const [isOpenLocal, setIsOpenLocal] = useState(false)
  const [alert, setAlert] = useState<DrawerAlert>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<z.infer<typeof cartaoSchema>>({
    resolver: zodResolver(cartaoSchema),
    defaultValues: {
      name: creditCard?.name ?? "",
      brand: creditCard?.brand ?? "",
      lastFourDigits: creditCard?.lastFourDigits ?? "",
    },
  })

  const isGlobalOpen = !creditCard && activeDrawer === "creditCard"
  const isOpen = isOpenLocal || isGlobalOpen

  const handleClose = () => {
    setIsOpenLocal(false)
    closeDrawer()
  }

  const handleSubmit = async (formData: FormData) => {
    const isValid = await form.trigger()
    if (!isValid) return

    setIsSubmitting(true)
    try {
      const values = form.getValues()
      formData.append("name", values.name)
      formData.append("brand", values.brand ?? "")
      formData.append("lastFourDigits", values.lastFourDigits ?? "")
      if (creditCard) {
        formData.append("id", String(creditCard.id))
        await updateCreditCard(formData)
      } else {
        await createCreditCard(formData)
      }

      handleClose()
      setAlert({
        type: "success",
        message: creditCard ? "Cartão atualizado!" : "Cartão criado!",
      })
      onSuccess?.()
    } catch (_error) {
      setAlert({
        type: "error",
        message: "Não foi possível salvar o cartão.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const triggerButton = creditCard ? (
    <button
      onClick={() => setIsOpenLocal(true)}
      title="Editar cartão"
      className="inline-flex items-center justify-center text-subtle-foreground hover:text-foreground hover:bg-surface-2 p-2 rounded-lg transition-colors"
    >
      <Pencil size={18} />
      <span className="sr-only">Editar</span>
    </button>
  ) : (
    <button
      onClick={() => setIsOpenLocal(true)}
      className="inline-flex items-center gap-2 bg-surface-2 hover:bg-surface-3 text-foreground text-sm font-medium px-4 py-2 rounded-lg transition-colors"
    >
      <Plus size={16} />
      Novo Cartão
    </button>
  )

  return (
    <DrawerShell
      open={isOpen}
      onClose={handleClose}
      title={creditCard ? "Editar Cartão" : "Novo Cartão"}
      description="Informe os dados principais do cartão"
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
      submitLabel="Salvar Cartão"
      alert={alert}
      onAlertClose={() => setAlert(null)}
      trigger={triggerButton}
    >
      <FieldLabel>Nome do cartão</FieldLabel>
      <Controller
        name="name"
        control={form.control}
        render={({ field }) => (
          <>
            <Input
              {...field}
              placeholder="Nome do cartão (ex: Nubank, XP)"
              required
              className={`md:col-span-2 ${drawerFieldClass}`}
            />
            <FieldError>{form.getFieldState("name").error?.message}</FieldError>
          </>
        )}
      />

      <div className="md:col-span-2">
        <FieldLabel>Bandeira</FieldLabel>
        <Controller
          name="brand"
          control={form.control}
          render={({ field }) => (
            <>
              <Select
                {...field}
                defaultValue=""
              >
                <SelectTrigger className={`!h-[52px] ${drawerFieldClass}`}>
                  <SelectValue placeholder="Selecione a bandeira" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Mastercard">Mastercard</SelectItem>
                  <SelectItem value="Visa">Visa</SelectItem>
                  <SelectItem value="Alelo">Alelo</SelectItem>
                  <SelectItem value="Caju">Caju</SelectItem>
                </SelectContent>
              </Select>
              <FieldError>{form.getFieldState("brand").error?.message}</FieldError>
            </>
          )}
        />
      </div>

      <FieldLabel>Últimos dígitos</FieldLabel>
      <Controller
        name="lastFourDigits"
        control={form.control}
        render={({ field }) => (
          <>
            <Input
              {...field}
              placeholder="4 últimos números (ex: 1234)"
              maxLength={4}
              pattern="\\d{4}"
              title="Apenas os 4 últimos dígitos numéricos"
              className={`md:col-span-2 ${drawerFieldClass}`}
            />
            <FieldError>{form.getFieldState("lastFourDigits").error?.message}</FieldError>
          </>
        )}
      />
    </DrawerShell>
  )
}
