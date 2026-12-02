import { z } from "zod"

/**
 * Esquema de validação Zod para o formulário de login (piloto).
 *
 * Cobre as duas etapas do fluxo:
 * 1. Envio de email (identificador) — solicita o código OTP.
 * 2. Verificação do código OTP (6 dígitos) — autentica via next-auth.
 */
export const loginSchema = z.object({
  identifier: z.string().email("E-mail inválido.").min(1, "Informe seu e-mail."),
})

export const otpSchema = z.object({
  otp: z.string().min(6, "O código deve ter 6 dígitos.").max(6, "O código deve ter 6 dígitos.").regex(/^\d{6}$/, "O código deve conter apenas dígitos."),
})

export type LoginFormValues = z.infer<typeof loginSchema>
export type OtpFormValues = z.infer<typeof otpSchema>
