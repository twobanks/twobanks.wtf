import { z } from "zod"

/**
 * Esquemas de validação Zod para os formulários de carteira (admin/carteira).
 * Cobre todas as entidades: categoria, conta, cartão, ajuste de fatura,
 * despesa recorrente, ativo e transação de investimento.
 */

export const categoriaSchema = z.object({
  name: z.string().min(1, "Informe o nome da categoria."),
  type: z.enum(["expense", "income"]),
})

export const contaSchema = z.object({
  name: z.string().min(1, "Informe o nome da conta."),
  type: z.enum(["checking", "savings", "cash", "investment", "other"]),
  initialBalance: z
    .string()
    .min(1, "Informe o saldo inicial.")
    .refine(
      (val) => !isNaN(Number(val)),
      "Saldo inicial deve ser um número válido.",
    ),
})

export const cartaoSchema = z.object({
  name: z.string().min(1, "Informe o nome do cartão."),
  brand: z.string().optional(),
  lastFourDigits: z
    .string()
    .max(4, "Máximo de 4 dígitos.")
    .regex(/^\d*$/, "Apenas dígitos numéricos.")
    .optional()
    .or(z.literal("")),
})

export const ajusteFaturaSchema = z.object({
  type: z.enum(["refund", "cashback", "fee"]),
  description: z.string().min(1, "Informe a descrição."),
  amount: z
    .string()
    .min(1, "Informe o valor.")
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0,
      "Valor deve ser maior que zero.",
    ),
  date: z.string().min(1, "Informe a data."),
})

export const recorrenteSchema = z.object({
  name: z.string().min(1, "Informe o nome da despesa."),
  amount: z
    .string()
    .min(1, "Informe o valor.")
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0,
      "Valor deve ser maior que zero.",
    ),
  dueDay: z
    .string()
    .min(1, "Informe o dia do vencimento.")
    .refine((val) => {
      const n = Number(val)
      return !isNaN(n) && n >= 1 && n <= 31
    }, "Dia do vencimento deve estar entre 1 e 31."),
  categoryId: z.string().optional().or(z.literal("")),
  accountId: z.string().optional().or(z.literal("")),
  frequency: z.string().min(1, "Selecione a frequência."),
  active: z.boolean().default(true),
  startMonth: z.string().optional(),
})

export const ativoSchema = z.object({
  name: z.string().min(1, "Informe o nome do ativo."),
  ticker: z.string().optional(),
  type: z.enum(["stock", "fii", "crypto", "fixed_income", "other"]),
  currentPrice: z
    .string()
    .min(1, "Informe o preço atual.")
    .refine((val) => !isNaN(Number(val)), "Preço atual deve ser um número."),
  quantity: z
    .string()
    .min(1, "Informe a quantidade.")
    .refine((val) => !isNaN(Number(val)), "Quantidade deve ser um número."),
  averagePrice: z
    .string()
    .min(1, "Informe o preço médio.")
    .refine((val) => !isNaN(Number(val)), "Preço médio deve ser um número."),
})

export const transacaoInvestimentoSchema = z.object({
  assetId: z.string().min(1, "Selecione o ativo."),
  type: z.enum(["buy", "sell", "contribution", "withdrawal", "dividend", "jcp"]),
  date: z.string().min(1, "Informe a data."),
  quantity: z
    .string()
    .optional()
    .refine((val) => !val || !isNaN(Number(val)), "Quantidade deve ser um número."),
  price: z
    .string()
    .optional()
    .refine((val) => !val || !isNaN(Number(val)), "Preço deve ser um número."),
  amount: z
    .string()
    .min(1, "Informe o valor total.")
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0,
      "Valor total deve ser maior que zero.",
    ),
  fees: z
    .string()
    .min(1, "Informe as taxas.")
    .refine((val) => !isNaN(Number(val)), "Taxas deve ser um número."),
  notes: z.string().optional(),
})

export type CategoriaFormValues = z.infer<typeof categoriaSchema>
export type ContaFormValues = z.infer<typeof contaSchema>
export type CartaoFormValues = z.infer<typeof cartaoSchema>
export type AjusteFaturaFormValues = z.infer<typeof ajusteFaturaSchema>
export type RecorrenteFormValues = z.infer<typeof recorrenteSchema>
export type AtivoFormValues = z.infer<typeof ativoSchema>
export type TransacaoInvestimentoFormValues = z.infer<
  typeof transacaoInvestimentoSchema
>
