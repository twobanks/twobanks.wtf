/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { createAccount, updateAccount } from "@/actions/accounts"
import { zodResolver } from "@hookform/resolvers/zod"
import { AccountDrawerProps } from "@/utils/types"
import { DrawerShell } from "./drawer-shell"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { FieldLabel, FieldError } from "@/components/ui/field"
import { Controller, useForm } from "react-hook-form"
import { useState } from "react"
import { contaSchema } from "@/lib/validations/carteira"
import type { z } from "zod"

export function AccountDrawer({ account, onSuccess }: AccountDrawerProps) {
  const [open, setOpen] = useState(false)
  const [floatingAlert, setFloatingAlert] = useState<{
    type: "success" | "error"
    message: string
  } | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<z.infer<typeof contaSchema>>({
    resolver: zodResolver(contaSchema),
    defaultValues: {
      name: account?.name ?? "",
      type: (account?.type ?? "checking") as z.infer<typeof contaSchema>["type"],
      initialBalance: account?.initialBalance?.toString() ?? "",
    },
  })

  const handleClose = () => setOpen(false)

  const handleSubmit = async (formData: FormData) => {
    const isValid = await form.trigger()
    if (!isValid) return

    setIsSubmitting(true)
    try {
      const values = form.getValues()
      formData.append("name", values.name)
      formData.append("type", values.type)
      formData.append("initialBalance", values.initialBalance.toString())
      if (account) {
        formData.append("id", String(account.id))
        await updateAccount(formData)
      } else {
        await createAccount(formData)
      }
      setOpen(false)
      setFloatingAlert({
        type: "success",
        message: account ? "Conta atualizada!" : "Conta criada!",
      })
      onSuccess?.()
    } catch (_error) {
      setFloatingAlert({
        type: "error",
        message: "Não foi possível salvar a conta.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <DrawerShell
        open={open}
        onClose={handleClose}
        title={account ? "Editar Conta" : "Nova Conta"}
        description={
          account ? "Atualize os dados da conta" : "Informe os dados da conta"
        }
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        submitLabel="Salvar"
        submitLabelLoading="Salvando..."
        alert={floatingAlert}
        onAlertClose={() => setFloatingAlert(null)}
      >
        <FieldLabel>Nome da conta</FieldLabel>
        <Controller
          name="name"
          control={form.control}
          render={({ field }: { field: any }) => (
            <>
              <Input
                {...field}
                placeholder="Nome da conta"
                required
                autoFocus
                className="bg-surface-2 border border-border p-3 rounded-lg placeholder:text-subtle-foreground text-foreground focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
              />
              <FieldError>{form.getFieldState("name").error?.message}</FieldError>
            </>
          )}
        />
        <FieldLabel>Tipo</FieldLabel>
        <Controller
          name="type"
          control={form.control}
          render={({ field }: { field: any }) => (
            <>
              <Select {...field} required>
                <option value="checking">Conta Corrente</option>
                <option value="savings">Poupança</option>
                <option value="cash">Dinheiro</option>
                <option value="investment">Investimento</option>
                <option value="other">Outro</option>
              </Select>
              <FieldError>{form.getFieldState("type").error?.message}</FieldError>
            </>
          )}
        />
        <FieldLabel>Saldo inicial</FieldLabel>
        <Controller
          name="initialBalance"
          control={form.control}
          render={({ field }: { field: any }) => (
            <>
              <Input
                {...field}
                type="number"
                step="0.01"
                placeholder="Saldo inicial"
                className="bg-surface-2 border border-border p-3 rounded-lg placeholder:text-subtle-foreground text-foreground focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
              />
              <FieldError>{form.getFieldState("initialBalance").error?.message}</FieldError>
            </>
          )}
        />
      </DrawerShell>

      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 bg-surface-2 hover:bg-surface-3 text-foreground px-4 py-2 rounded-lg transition-colors"
      >
        {account ? "Editar" : "+ Nova Conta"}
      </button>
    </>
  )
}
