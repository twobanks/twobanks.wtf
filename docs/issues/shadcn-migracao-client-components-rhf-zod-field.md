# 🧩 Migração dos Client Components (Livros, Blog, Fotos Admin) para RHF + Zod + Field

## Contexto e Origem na Auditoria Pós-#390

Os client components `BooksClient.tsx`, `BlogClient.tsx` e `FotosAdminClient.tsx` usam `useState` manual para controle de formulários de cadastro (livros, posts de blog, fotos), sem `react-hook-form`, sem `zod` e sem o componente `Field`. A Issue #388 já mapeou esses 3 componentes como Fase 3 (prioridade baixa), dependendo do piloto de login e da fase de carteira.

## Arquivos e Componentes Envolvidos

- `src/app/admin/livros/BooksClient.tsx` — formulário de cadastro de livro
- `src/app/admin/blog/BlogClient.tsx` — formulário de cadastro de post
- `src/app/admin/fotos/FotosAdminClient.tsx` — formulário de upload/dados de foto
- `src/components/Forms/BookForm.tsx` — formulário de livro (referência)
- `src/components/Forms/PostForm.tsx` — formulário de post (referência)
- `src/components/ui/field.tsx` e sub-componentes (já existentes)
- `src/components/ui/input.tsx`, `button.tsx`, `select.tsx`, `textarea.tsx` — inputs base-nova

## Escopo Exato da Alteração

- [ ] Migrar `BooksClient.tsx` para `useForm` + `zodResolver` + `Field`/`FieldLabel`/`FieldError`
- [ ] Migrar `BlogClient.tsx` para `useForm` + `zodResolver` + `Field`/`FieldLabel`/`FieldError`
- [ ] Migrar `FotosAdminClient.tsx` para `useForm` + `zodResolver` + `Field`/`FieldLabel`/`FieldError`
- [ ] Criar schemas Zod para livro, post e foto em `src/lib/validations/`
- [ ] Preservar comportamento de submissão, upload e redirecionamento de cada client component

## O que Preservar Intencionalmente

- Lógica de upload de fotos (não é reescrita)
- Ações de servidor associadas a livros, posts e fotos
- Fluxo de navegação do admin (livros, blog, fotos)

## Riscos e Estimativa de Esforço

- **Risco:** Baixo/Médio. Client components isolados, mas com upload de fotos que exige cuidado ao migrar o estado.
- **Esforço:** Pequeno/Médio (3–4 horas). 3 componentes, schemas novos.
- **Dependência:** Piloto de login e fase de carteira concluídas.

## Critérios de Aceite

- [ ] `BooksClient.tsx`, `BlogClient.tsx`, `FotosAdminClient.tsx` refatorados para `useForm` + `zodResolver` + `Field`
- [ ] 3 schemas Zod criados (livro, post, foto)
- [ ] Comportamento de submissão/upload preservado
- [ ] `npx tsc --noEmit` → 0 erros
- [ ] `yarn lint` → 0 erros
- [ ] `yarn test` → todos os testes Vitest passando
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros
