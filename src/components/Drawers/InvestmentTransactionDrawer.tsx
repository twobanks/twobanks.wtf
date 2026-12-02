/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { createInvestmentTransaction } from "@/actions/investments"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { FloatingAlert } from "@/components/ui/floating-alert"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FieldLabel, FieldError } from "@/components/ui/field"
import type { InvestmentTransactionDrawerProps } from "@/utils/types"
import { Controller, useForm } from "react-hook-form"
import { useState } from "react"
import { transacaoInvestimentoSchema } from "@/lib/validations/carteira"
import type { z } from "zod"

export function InvestmentTransactionDrawer({
  assets,
  selectedAssetId,
  onSuccess,
}: InvestmentTransactionDrawerProps) {
  const [open, setOpen] = useState(false)
  const [floatingAlert, setFloatingAlert] = useState<{
    type: "success" | "error"
    message: string
  } | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<z.infer<typeof transacaoInvestimentoSchema>>({
    resolver: zodResolver(transacaoInvestimentoSchema),
    defaultValues: {
      assetId: String(selectedAssetId || ""),
      type: "buy",
      date: "",
      quantity: "",
      price: "",
      amount: "",
      fees: "",
      notes: "",
    },
  })

  const onSubmit = async (values: z.infer<typeof transacaoInvestimentoSchema>) => {
    setIsSubmitting(true)
    try {
      const formData = new FormData()
      formData.append("assetId", values.assetId)
      formData.append("type", values.type)
      formData.append("date", values.date)
      if (values.quantity) formData.append("quantity", values.quantity.toString())
      if (values.price) formData.append("price", values.price.toString())
      formData.append("amount", values.amount.toString())
      if (values.fees !== undefined) formData.append("fees", values.fees.toString())
      if (values.notes) formData.append("notes", values.notes)

      await createInvestmentTransaction(formData)
      setOpen(false)
      setFloatingAlert({
        type: "success",
        message: "Transação lançada com sucesso!",
      })
      onSuccess?.()
    } catch (_error) {
      setFloatingAlert({
        type: "error",
        message: "Não foi possível lançar a transação.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger className="inline-flex items-center gap-2 bg-surface-2 hover:bg-black px-4 py-2 rounded-lg transition-colors">
          + Lançar Transação
        </DrawerTrigger>
        <DrawerContent className="bg-surface-1 border-t border-border rounded-t-2xl p-6 shadow-xl">
          <DrawerHeader>
            <DrawerTitle className="text-xl font-semibold text-foreground">
              Lançar Transação de Investimento
            </DrawerTitle>
            <DrawerDescription className="text-sm text-subtle-foreground mb-4">
              Informe os dados da transação
            </DrawerDescription>
          </DrawerHeader>

          <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FieldLabel>Ativo</FieldLabel>
            <Controller
              name="assetId"
              control={form.control}
              render={({ field }) => (
                <>
                  <Select
                    {...field}
                    required
                  >
                    <SelectTrigger className="bg-surface-2 border border-border p-3 rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <SelectValue placeholder="Selecione o ativo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Selecione o ativo</SelectItem>
                      {assets.map((asset) => (
                        <SelectItem key={asset.id} value={asset.id}>
                          {asset.name} ({asset.ticker || asset.type})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldError>{form.getFieldState("assetId").error?.message}</FieldError>
                </>
              )}
            />
            <FieldLabel>Tipo</FieldLabel>
            <Controller
              name="type"
              control={form.control}
              render={({ field }) => (
                <>
                  <Select {...field} required>
                    <SelectTrigger className="bg-surface-2 border border-border p-3 rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <SelectValue placeholder="Selecione o tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="buy">Compra</SelectItem>
                      <SelectItem value="sell">Venda</SelectItem>
                      <SelectItem value="contribution">Aporte</SelectItem>
                      <SelectItem value="withdrawal">Retirada</SelectItem>
                      <SelectItem value="dividend">Dividendo</SelectItem>
                      <SelectItem value="jcp">JCP</SelectItem>
                    </SelectContent>
                  </Select>
                  <FieldError>{form.getFieldState("type").error?.message}</FieldError>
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
                    className="bg-surface-2 border border-border p-3 rounded-lg text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <FieldError>{form.getFieldState("date").error?.message}</FieldError>
                </>
              )}
            />
            <FieldLabel>Quantidade</FieldLabel>
            <Controller
              name="quantity"
              control={form.control}
              render={({ field }) => (
                <>
                  <Input
                    {...field}
                    type="number"
                    step="0.01"
                    placeholder="Quantidade (se aplicável)"
                    className="bg-surface-2 border border-border p-3 rounded-lg placeholder:text-subtle-foreground text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <FieldError>{form.getFieldState("quantity").error?.message}</FieldError>
                </>
              )}
            />
            <FieldLabel>Preço unitário</FieldLabel>
            <Controller
              name="price"
              control={form.control}
              render={({ field }) => (
                <>
                  <Input
                    {...field}
                    type="number"
                    step="0.01"
                    placeholder="Preço unitário (se aplicável)"
                    className="bg-surface-2 border border-border p-3 rounded-lg placeholder:text-subtle-foreground text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <FieldError>{form.getFieldState("price").error?.message}</FieldError>
                </>
              )}
            />
            <FieldLabel>Valor total</FieldLabel>
            <Controller
              name="amount"
              control={form.control}
              render={({ field }) => (
                <>
                  <Input
                    {...field}
                    type="number"
                    step="0.01"
                    placeholder="Valor total (R$)"
                    required
                    className="bg-surface-2 border border-border p-3 rounded-lg placeholder:text-subtle-foreground text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <FieldError>{form.getFieldState("amount").error?.message}</FieldError>
                </>
              )}
            />
            <FieldLabel>Taxas</FieldLabel>
            <Controller
              name="fees"
              control={form.control}
              render={({ field }) => (
                <>
                  <Input
                    {...field}
                    type="number"
                    step="0.01"
                    placeholder="Taxas (R$)"
                    defaultValue="0"
                    className="bg-surface-2 border border-border p-3 rounded-lg placeholder:text-subtle-foreground text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <FieldError>{form.getFieldState("fees").error?.message}</FieldError>
                </>
              )}
            />
            <FieldLabel>Observações</FieldLabel>
            <Controller
              name="notes"
              control={form.control}
              render={({ field }) => (
                <>
                  <Textarea
                    {...field}
                    placeholder="Observações"
                    rows={2}
                    className="md:col-span-2 bg-surface-2 border border-border p-3 rounded-lg placeholder:text-subtle-foreground text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <FieldError>{form.getFieldState("notes").error?.message}</FieldError>
                </>
              )}
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="md:col-span-2 bg-blue-600 hover:bg-blue-500 text-white font-medium p-3 rounded-lg transition-colors disabled:opacity-50"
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