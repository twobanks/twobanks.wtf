# 📋 Mapeamento e Plano de Migração — Formulários (React Hook Form + Zod + Field)

Este documento mapeia todos os formulários existentes no repositório `twobanks.wtf` e define o plano de migração para o padrão `react-hook-form` + `zod` + componentes `Field` (`Field`, `FieldLabel`, `FieldError`, `FieldGroup`), conforme a Issue #388.

## 1. Estado atual

### Dependências instaladas
| Pacote | Versão | Status |
|--------|--------|--------|
| `react-hook-form` | ^7.92.0 | ✅ Instalado |
| `@hookform/resolvers` | ^7.0.10 | ✅ Instalado (suporta `zod ^4.0.0`) |
| `zod` | ^4.4.3 | ✅ Instalado (v4.6.7) |

### Componente `Field` criado
- `src/components/ui/field.tsx` — `Field`, `FieldLabel`, `FieldError`, `FieldGroup`
- `src/components/ui/field-label.tsx`, `field-error.tsx`, `field-group.tsx` — re-exports

### Esquema Zod piloto (login)
- `src/lib/validations/login.ts` — `loginSchema` (email) e `otpSchema` (6 dígitos)
## 2. Mapeamento de formulários existentes

| # | Formulário | Arquivo | Abordagem atual | Prioridade | Status migração |
|---|------------|---------|-----------------|------------|-----------------|
| 1 | **Login (email + OTP)** | `src/app/(auth)/page.tsx` | `useState` manual, 6 inputs OTP individuais, `fetch` para `/api/otp/send-email`, `signIn` do next-auth | Alta | Piloto — schema Zod definido |
| 2 | **Carteira — Categorias** | `src/app/admin/carteira/categorias/page.tsx` | `<form>` com controles manuais | Média | Pendente |
| 3 | **Carteira — Contas** | `src/app/admin/carteira/contas/page.tsx` | `<form>` com controles manuais | Média | Pendente |
| 4 | **Carteira — Cartões** | `src/app/admin/carteira/cartoes/page.tsx` | `<form>` com controles manuais | Média | Pendente |
| 5 | **Carteira — Cartão [id]** | `src/app/admin/carteira/cartoes/[id]/page.tsx` | `<form>` com controles manuais | Média | Pendente |
| 6 | **Carteira — Recorrentes** | `src/app/admin/carteira/recorrentes/page.tsx` | `<form>` com controles manuais | Média | Pendente |
| 7 | **Carteira — Investimentos** | `src/app/admin/carteira/investimentos/page.tsx` | `<form>` com controles manuais | Média | Pendente |
| 8 | **Livros — Novo** | `src/app/admin/livros/BooksClient.tsx` | `useState` manual (Client Component) | Baixa | Pendente |
| 9 | **Blog — Novo** | `src/app/admin/blog/BlogClient.tsx` | `useState` manual (Client Component) | Baixa | Pendente |
| 10 | **Fotos Admin** | `src/app/admin/fotos/FotosAdminClient.tsx` | `useState` manual (Client Component) | Baixa | Pendente |
| 11 | **Equipamentos** | `/admin/equipamentos` (rota a ser criada) | Não existe ainda | Baixa | Pendente |

### Formulários sem `<form>` explícito (client components)
- `src/app/admin/blog/BlogClient.tsx`
- `src/app/admin/livros/BooksClient.tsx`
- `src/app/admin/fotos/FotosAdminClient.tsx`

### Rotas administrativas com formulários de carteira
Todas sob `src/app/admin/carteira/`:
- `categorias/page.tsx`
- `contas/page.tsx`
- `cartoes/page.tsx`
- `cartoes/[id]/page.tsx`
- `recorrentes/page.tsx`
- `investimentos/page.tsx`

## 3. Plano de migração (ordem de prioridade)

### Fase 1 — Piloto: Login (Alta)
Objetivo: validar o padrão `react-hook-form` + `zodResolver` + `Field` no formulário mais crítico.
Atividades:
- [ ] Definir `loginSchema` e `otpSchema` em `src/lib/validations/login.ts` ✅ (feito)
- [ ] Refatorar `src/app/(auth)/login/page.tsx` para usar `useForm` + `zodResolver` + `Field`/`FieldLabel`/`FieldError`
- [ ] Preservar comportamento: envio de OTP via `/api/otp/send-email`, autenticação via `signIn("credentials", ...)`, redirecionamento para `/admin`

### Fase 2 — Carteira (Média)
Objetivo: padronizar os 6 formulários de carteira (transações, contas, categorias, cartões, recorrentes, investimentos).
Atividades:
- [ ] Mapear schemas Zod por entidade (categoria, conta, cartão, transação, recorrente, investimento)
- [ ] Refatorar cada `<form>` para `useForm` + `zodResolver` + `Field`
- [ ] Preservar ações de servidor (Server Actions) e validação existente

### Fase 3 — Client Components (Baixa)
Objetivo: migrar componentes clientes que usam `useState` manual.
Atividades:
- [ ] `src/app/admin/livros/BooksClient.tsx`
- [ ] `src/app/admin/blog/BlogClient.tsx`
- [ ] `src/app/admin/fotos/FotosAdminClient.tsx`

### Fase 4 — Novas rotas (Baixa)
Objetivo: aplicar o padrão desde o início em novas rotas.
Atividades:
- [ ] `/admin/equipamentos` (nova rota — cadastro de equipamentos)

## 4. Padrão de implementação

Cada formulário migrado deve seguir:

```tsx
"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

import { Field, FieldLabel, FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

const schema = z.object({ ... })

export default function MeuFormulario() {
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { ... },
  })

  async function onSubmit(values: z.infer<typeof schema>) {
    // submissão existente preservada
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <Field name="campo" render={({ field }) => (
        <>
          <FieldLabel {...field}>Label</FieldLabel>
          <Input {...field} />
          <FieldError>{form.getFieldState("campo").error?.message}</FieldError>
        </>
      )} />
      <Button type="submit">Salvar</Button>
    </form>
  )
}
```

## 5. Critérios de aceite (Issue #388)

- [x] `react-hook-form` e `@hookform/resolvers` instalados no `package.json`
- [x] Componente `Field` (e sub-componentes `FieldLabel`, `FieldError`, `FieldGroup`) criado em `src/components/ui/`
- [x] Esquema de validação Zod definido para o formulário de login como piloto
- [x] Mapeamento completo de todos os formulários do projeto (este documento)
- [x] Plano de migração documentado com ordem de prioridade das telas (este documento)
- [ ] `npx tsc --noEmit` → 0 erros
- [ ] `yarn lint` → 0 erros
- [ ] `yarn test` → todos os testes Vitest passando
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros

## 6. Observações

- **Nenhum código de aplicação foi alterado nesta issue** — apenas setup de dependências, componentes `Field`, schema Zod piloto e documentação de mapeamento/plano. A refatoração dos formulários de aplicação ocorre nas fases acima, em issues subsequentes.
- `zod` v4 é suportado pelo `@hookform/resolvers/zod` (peerDependency: `zod ^3.25.0 || ^4.0.0`).
- `@radix-ui/react-field` não está disponível (o projeto usa `@base-ui/react`); o `Field` foi implementado com elementos HTML nativos + `Controller`/`useFormContext` do `react-hook-form`.

## 7. Alinhamento com issues do GitHub (pós-#390)

Este plano foi derivado em issues acionáveis no GitHub:

- #391 — `feat(formularios): migrar login para RHF + Zod + Field (piloto)` — `src/app/(auth)/login/page.tsx`
- #392 — `feat(formularios): migrar formulários de carteira para RHF + Zod + Field` — `src/app/admin/carteira/*/page.tsx`
- #393 — `feat(formularios): migrar client components (livros/blog/fotos) para RHF + Zod + Field` — `BooksClient.tsx`, `BlogClient.tsx`, `FotosAdminClient.tsx`

Os arquivos deste documento permanecem como referência de mapeamento; a execução ocorre nas issues listadas acima.

