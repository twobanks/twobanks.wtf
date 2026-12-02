# 📋 Padronização de Formulários com React Hook Form + `Field` + Zod

## Contexto e Objetivo

Padronizar todos os formulários do projeto usando `react-hook-form` + `zod` + o componente `Field` do shadcn/ui (`FieldGroup`, `FieldLabel`, `FieldError`), conforme referência: https://ui.shadcn.com/docs/forms/react-hook-form.

O objetivo é mapear os formulários existentes no projeto (`/login`, `/admin`, `/admin/carteira`, equipamentos, viagens/fotos) e definir o plano de migração para o padrão shadcn/ui, eliminando formulários manuais com `useState`.

---

## Diagnóstico Atual no Repositório

### Pacotes relacionados (package.json)

| Pacote | Versão | Status |
|--------|--------|--------|
| `react-hook-form` | — | ❌ Não instalado |
| `zod` | `^4.4.3` | ✅ Instalado |
| `@hookform/resolvers` | — | ❌ Não instalado (necessário para integrar RHF + Zod) |

### Formulários existentes com controles manuais

| Formulário | Arquivo | Abordagem atual |
|------------|---------|-----------------|
| **Login (email + OTP)** | `src/app/(auth)/login/page.tsx` | `useState` manual, 6 inputs individuais para OTP, `fetch` direto para API, `signIn` do next-auth |
| **Admin - Carteira** | `src/app/admin/carteira/page.tsx` e sub-rotas | Formulários de transação, contas, categorias (necessário inspecionar cada sub-rota) |
| **Admin - Equipamentos** | Rota `/admin/equipamentos` a ser criada | Não existe ainda |
| **Admin - Livros** | `src/app/admin/livros/novo/page.tsx`, `src/app/admin/livros/blog/novo/page.tsx` | Formulários de cadastro |
| **Admin - Blog** | `src/app/admin/blog/novo/page.tsx` | Formulário de cadastro de post |
| **Fotos / Viagens** | `src/app/(public)/viagens/`, `src/app/admin/fotos/` | Upload e formulários de viagem |

### Componente `Field` do shadcn/ui

Não existe no projeto. Precisa ser criado seguindo a referência oficial:
- `Field`, `FieldLabel`, `FieldError`, `FieldGroup` — componentes de wrapper para formulários compatíveis com `react-hook-form` + `zod`.

### Validação atual

- `zod` ^4.4.3 está instalado, mas não está sendo usado para validação de formulários em nenhum lugar verificado.
- Não há `@hookform/resolvers` instalado (necessário para usar `zodResolver` com `react-hook-form`).

---

## Pontos de Alteração e Plano Técnico

### Comandos planejados (não executar nesta etapa)

```bash
# Instalar dependências de formulário
yarn add react-hook-form @hookform/resolvers

# Adicionar componentes Field do shadcn/ui
npx shadcn@latest add field
```

### Componentes Field a criar (seguindo referência oficial shadcn/ui)

| Componente | Descrição |
|------------|-----------|
| `Field` | Wrapper principal que conecta `react-hook-form` `useField` com o DOM |
| `FieldLabel` | Label do campo com suporte a `required`, `aria-required` |
| `FieldError` | Exibição de erro de validação do Zod |
| `FieldGroup` | Agrupamento de label + input + error com layout flexível |

### Telas alvo para migração

1. **`/login`** (`src/app/(auth)/login/page.tsx`): Substituir `useState` manual por `react-hook-form` + `zod` schema para email e OTP.
2. **`/admin/carteira`**: Formulários de transação, contas, categorias — migrar para RHF + Zod + Field.
3. **`/admin/livros/novo`**: Formulário de cadastro de livro.
4. **`/admin/blog/novo`**: Formulário de cadastro de post.
5. **`/admin/equipamentos`** (nova rota): Cadastro de equipamentos.
6. **Viagens/Fotos**: Formulários de upload e dados de viagem.

### Arquivos afetados

- `package.json` (adição de `react-hook-form`, `@hookform/resolvers`).
- Novos: `src/components/ui/field.tsx` (e sub-componentes `field-label`, `field-error`, `field-group`).
- Formulários existentes (leitura, mapeamento apenas — nenhuma alteração nesta issue).

**Nenhum código de aplicação será alterado nesta issue.**

---

## Estimativa de Esforço e Riscos

- **Esforço**: Médio (3–5 horas para setup + criação do componente Field + mapeamento de formulários).
- **Riscos**: Médio. `zod` ^4.4.3 pode ter mudanças breaking em relação a versões anteriores — validar compatibilidade com `@hookform/resolvers`. Migração de formulários manuais para RHF requer reescrita de handlers de submit.
- **Dependências**: `react-hook-form` (nova), `@hookform/resolvers` (nova), `zod` ^4.4.3 (já instalado).
- **Impacto de bundle**: `react-hook-form` adiciona cerca de 12–15 kB (gzip). `@hookform/resolvers` adiciona cerca de 1–2 kB.

---

## Critérios de Aceite

- [ ] `react-hook-form` e `@hookform/resolvers` instalados no `package.json`.
- [ ] Componente `Field` (e sub-componentes `FieldLabel`, `FieldError`, `FieldGroup`) criado em `src/components/ui/` seguindo a referência oficial do shadcn/ui.
- [ ] Esquema de validação Zod definido para pelo menos o formulário de login como piloto.
- [ ] Mapeamento completo de todos os formulários do projeto (`/login`, `/admin/*`, equipamentos, viagens/fotos).
- [ ] Plano de migração documentado com ordem de prioridade das telas.
- [ ] `npx tsc --noEmit` → 0 erros.
- [ ] `yarn lint` → 0 erros.
- [ ] `yarn test` → todos os testes Vitest passando.
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros.

---

## Arquivos Envolvidos

- `package.json` (adição de dependências)
- Novos: `src/components/ui/field.tsx`, `field-label.tsx`, `field-error.tsx`, `field-group.tsx`
- `src/app/(auth)/login/page.tsx` (mapeamento, piloto)
- `src/app/admin/carteira/` (mapeamento)
- `src/app/admin/livros/` (mapeamento)
- `src/app/admin/blog/` (mapeamento)

---

## Referências

- https://ui.shadcn.com/docs/forms/react-hook-form
- https://react-hook-form.com/
- https://zod.dev/
- Branch alvo: `banks`

---

## Estimativa e Prioridade

- **Prioridade:** Alta (formulários são a base de interação do usuário)
- **Complexidade:** Média
- **Pontos/story points:** a definir

---
*Issue gerada como especificação (RFC) para implementação. Não contém código de implementação — apenas requisitos, escopo e critérios de aceite.*
