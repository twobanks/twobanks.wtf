# 💳 Migração dos Formulários de Carteira para React Hook Form + Zod + Field

## Contexto e Origem na Auditoria Pós-#390

A Issue #388 definiu o padrão `react-hook-form` + `zod` + `Field` e o piloto de login. Os formulários de carteira (categorias, contas, cartões, recorrentes, investimentos) continuam usando `<form>` com controles manuais, sem `react-hook-form`, sem `zodResolver` e sem o componente `Field`. Este issue migra os 6 formulários de carteira para o padrão padronizado, após a validação do piloto de login.

## Arquivos e Componentes Envolvidos

- `src/app/admin/carteira/categorias/page.tsx` — formulário de categoria
- `src/app/admin/carteira/contas/page.tsx` — formulário de conta
- `src/app/admin/carteira/cartoes/page.tsx` — formulário de cartão
- `src/app/admin/carteira/cartoes/[id]/page.tsx` — formulário de edição de cartão
- `src/app/admin/carteira/recorrentes/page.tsx` — formulário de despesa recorrente
- `src/app/admin/carteira/investimentos/page.tsx` — formulário de investimento
- `src/components/ui/field.tsx`, `field-label.tsx`, `field-error.tsx`, `field-group.tsx` — componentes Field (já existentes)
- `src/components/ui/input.tsx`, `button.tsx`, `select.tsx`, `native-select.tsx` — inputs base-nova
- `src/lib/validations/` — novos schemas Zod por entidade (a criar)

## Escopo Exato da Alteração

Para cada formulário de carteira:

- [ ] Criar schema Zod por entidade (categoria, conta, cartão, recorrente, investimento) em `src/lib/validations/`
- [ ] Substituir controles manuais (`useState`, `onChange` individuais) por `useForm` + `zodResolver`
- [ ] Usar `<Field>`, `<FieldLabel>`, `<FieldError>`, `<FieldGroup>` + `Input`/`Select`/`NativeSelect` base-nova
- [ ] Preservar ações de servidor (Server Actions) existentes e validação atual
- [ ] Manter comportamento de submissão, redirecionamento e mensagens de erro

## O que Preservar Intencionalmente

- Server Actions de carteira (não são reescritas, apenas chamadas via `form.handleSubmit`)
- Validação de negócio existente (reaproveitada nos schemas Zod)
- Fluxo de navegação e redirecionamento das rotas de carteira

## Riscos e Estimativa de Esforço

- **Risco:** Médio. 6 formulários com lógica de validação distinta; cada schema Zod deve refletir as regras atuais sem quebrar submissões.
- **Esforço:** Médio (4–6 horas). Requer criação de 5 schemas Zod + refatoração de 6 páginas.
- **Dependência:** Issue piloto de login (`shadcn-migracao-formulario-login-rhf-zod-field`) deve estar concluída primeiro.

## Critérios de Aceite

- [ ] 6 formulários de carteira refatorados para `useForm` + `zodResolver` + `Field`
- [ ] 5 schemas Zod criados em `src/lib/validations/` (categoria, conta, cartão, recorrente, investimento)
- [ ] Comportamento de submissão e validação preservado
- [ ] `npx tsc --noEmit` → 0 erros
- [ ] `yarn lint` → 0 erros
- [ ] `yarn test` → todos os testes Vitest passando
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros
