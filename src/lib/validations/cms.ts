import { z } from "zod"

/**
 * Esquemas de validação Zod para formulários de CMS (livros, posts, fotos).
 * Cobre todas as entidades: livro, post e foto.
 */

export const bookSchema = z.object({
  title: z.string().min(1, "Título é obrigatório."),
  author: z.string().min(1, "Autor é obrigatório."),
  status: z.enum(["planning", "reading", "completed"]),
})

export const postSchema = z.object({
  title: z.string().min(1, "Título é obrigatório."),
  slug: z.string().min(1, "Slug é obrigatório."),
  excerpt: z.string().optional(),
  content: z.string().min(1, "Conteúdo é obrigatório."),
  published: z.boolean().optional(),
})

export const photoSchema = z.object({
  title: z.string().min(1, "Título é obrigatório."),
  description: z.string().optional(),
  displayDestinations: z.enum(["fotos", "viagens", "both"]),
  tripSlug: z.string().optional(),
  tripDaySlug: z.string().optional(),
})

export type BookFormValues = z.infer<typeof bookSchema>
export type PostFormValues = z.infer<typeof postSchema>
export type PhotoFormValues = z.infer<typeof photoSchema>