# 🔐 Migração do Formulário de Login para React Hook Form + Zod + Field (Piloto)

## Contexto e Origem na Auditoria Pós-#390

A Issue #388 (`shadcn-formularios-react-hook-form-zod.md`) definiu o padrão `react-hook-form` + `zod` + componente `Field` (`Field`, `FieldLabel`, `FieldError`, `FieldGroup`) e instalou as dependências (`react-hook-form` ^7.92.0, `@hookform/resolvers` ^7.0.10, `zod` ^4.4.3). O componente `Field` foi criado em `src/components/ui/field.tsx` e o schema Zod piloto em `src/lib/validations/login.ts`. No entanto, o formulário de login em `src/app/(auth)/login/page.tsx` continua usando `useState` manual (6 inputs OTP individuais, `fetch` direto, `signIn` do next-auth) — ou seja, a migração efetiva do código de aplicação ainda não foi feita.

Este issue é o piloto da migração de formulários: valida o padrão no formulário mais crítico do projeto antes de escalar para carteira e client components.

## Arquivos e Componentes Envolvidos

- `src/app/(auth)/login/page.tsx` — formulário de login (email + OTP 6 dígitos) a ser refatorado
- `src/components/ui/field.tsx` — `Field`, `FieldLabel`, `FieldError`, `FieldGroup` (já existente, a ser reutilizado)
- `src/components/ui/input.tsx` — `Input` base-nova (já existente)
- `src/components/ui/button.tsx` — `Button` base-nova (já existente)
- `src/lib/validations/login.ts` — `loginSchema` e `otpSchema` (já existentes, a serem consumidos)
- `src/app/(auth)/page.tsx` — rota pai (confirmação de caminho do login)

## Escopo Exato da Alteração

Refatorar `src/app/(auth)/login/page.tsx` para:

- [ ] Substituir `useState` manual de `identifier`, `otp`, `step`, `message`, `isLoading` por `useForm` + `zodResolver` (`loginSchema` para email, `otpSchema` para OTP)
- [ ] Usar `<Field>`, `<FieldLabel>`, `<FieldError>` e `<Input>` do padrão `base-nova`
- [ ] Preservar comportamento: envio de OTP via `fetch("/api/otp/send-email")`, autenticação via `signIn("credentials", { identifier, otp, redirect: false })`, redirecionamento para `/admin` no sucesso, estado de carregamento e mensagens de erro
- [ ] Manter a etapa OTP com 6 dígitos e submissão automática ao completar
- [ ] Não alterar rotas, APIs, Server Actions ou componentes de aplicação fora do login

## O que Preservar Intencionalmente

- Fluxo de duas etapas (email → OTP)
- Endpoint `/api/otp/send-email` e `signIn` do next-auth (não são tocados)
- Redirecionamento `window.location.href = "/admin"` (mantido conforme padrão atual, sem quebrar comportamento)

## Riscos e Estimativa de Esforço

- **Risco:** Médio. Mudar o controle de estado do formulário pode afetar a submissão automática do OTP (6 dígitos) e o redirecionamento. É preciso preservar o comportamento exato.
- **Esforço:** Pequeno (1–2 horas). É um único formulário piloto com schema já definido.
- **Complexidade:** Baixa.

## Critérios de Aceite

- [ ] `src/app/(auth)/login/page.tsx` refatorado para `useForm` + `zodResolver` + `Field`/`FieldLabel`/`FieldError` + `Input`
- [ ] Comportamento preservado: envio de OTP, autenticação via `signIn`, redirecionamento para `/admin`, estados de loading e erro
- [ ] Nenhuma outra rota/componente de aplicação alterada
- [ ] `npx tsc --noEmit` → 0 erros
- [ ] `yarn lint` → 0 erros
- [ ] `yarn test` → todos os testes Vitest passando
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros
