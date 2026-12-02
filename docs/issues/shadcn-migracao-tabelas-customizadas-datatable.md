# 🗂️ Migração das Tabelas Customizadas (src/components/Tables) para DataTable

## Contexto e Origem na Auditoria Pós-#390

O diretório `src/components/Tables/` contém 7 tabelas customizadas (`transactions-table.tsx`, `expenses-table.tsx`, `recurring-expenses-table.tsx`, `credit-cards-section.tsx`, `obra-transactions-table.tsx`, `other-expenses-table.tsx`, `table-actions.tsx`) que não usam `@tanstack/react-table` nem o `DataTable` criado na Issue #389. Elas carecem de ordenação, filtragem e paginação integradas. Este issue cobre a migração dessas tabelas para o padrão `DataTable`.

## Arquivos e Componentes Envolvidos

- `src/components/Tables/transactions-table.tsx` — tabela de transações financeiras
- `src/components/Tables/expenses-table.tsx` — tabela de despesas
- `src/components/Tables/recurring-expenses-table.tsx` — tabela de despesas recorrentes
- `src/components/Tables/credit-cards-section.tsx` — seção de cartões de crédito
- `src/components/Tables/obra-transactions-table.tsx` — tabela de transações de obra
- `src/components/Tables/other-expenses-table.tsx` — tabela de outras despesas
- `src/components/Tables/table-actions.tsx` — ações em linha de tabela
- `src/components/Tables/transactions-table.test.tsx` — testes existentes (a preservar)
- `src/components/ui/data-table.tsx` e sub-componentes (já existentes)
- `src/components/ui/table.tsx` — Table base (mantido)

## Escopo Exato da Alteração

- [ ] Reescrever cada tabela de `src/components/Tables/` para usar `DataTable` (TanStack Table) com ordenação, filtragem e paginação quando aplicável
- [ ] Preservar `table-actions.tsx` (ações em linha) integrado ao `DataTable`
- [ ] Manter `transactions-table.test.tsx` passando (ajustar testes se a renderização mudar, sem remover cobertura)
- [ ] Manter `table.tsx` como componente base simples para usos pontuais

## O que Preservar Intencionalmente

- Dados e colunas exibidos por cada tabela
- Testes existentes de `transactions-table`
- Comportamento de ações em linha (`table-actions.tsx`)

## Riscos e Estimativa de Esforço

- **Risco:** Médio. Reescrita de 7 tabelas pode afetar renderização e testes existentes.
- **Esforço:** Médio (4–6 horas). Cada tabela precisa ser adaptada ao padrão `DataTable`.
- **Dependência:** Issue de tabelas de carteira (`shadcn-migracao-tabelas-carteira-datatable`) concluída ou em paralelo.

## Critérios de Aceite

- [ ] Todas as 7 tabelas de `src/components/Tables/` reescritas para usar `DataTable`
- [ ] `table-actions.tsx` integrado ao padrão `DataTable`
- [ ] `transactions-table.test.tsx` passando (cobertura preservada)
- [ ] `table.tsx` inalterado (compatibilidade com usos atuais)
- [ ] `npx tsc --noEmit` → 0 erros
- [ ] `yarn lint` → 0 erros
- [ ] `yarn test` → todos os testes Vitest passando
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros
