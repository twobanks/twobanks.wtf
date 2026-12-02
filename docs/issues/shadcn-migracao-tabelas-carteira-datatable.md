# 📊 Migração das Tabelas de Carteira para DataTable (TanStack Table)

## Contexto e Origem na Auditoria Pós-#390

A Issue #389 instalou `@tanstack/react-table` ^9.3.1 e criou os componentes `DataTable`, `DataTableColumnHeader`, `DataTablePagination` e `DataTableToolbar` em `src/components/ui/`. No entanto, nenhuma tela de carteira foi migrada: `src/app/admin/carteira/page.tsx` e sub-rotas continuam usando as tabelas customizadas em `src/components/Tables/` (`transactions-table`, `expenses-table`, `obra-transactions-table`, `credit-cards-section`) sem ordenação, filtragem ou paginação integradas do TanStack Table.

## Arquivos e Componentes Envolvidos

- `src/app/admin/carteira/page.tsx` — tabela principal de transações (alvo primário)
- `src/app/admin/carteira/contas/page.tsx` — lista de contas
- `src/app/admin/carteira/cartoes/page.tsx` — lista de cartões
- `src/app/admin/carteira/faturas/page.tsx` — lista de faturas
- `src/app/admin/carteira/recorrentes/page.tsx` — lista de despesas recorrentes
- `src/app/admin/carteira/investimentos/page.tsx` — lista de investimentos
- `src/app/admin/carteira/listas/page.tsx` — listagens diversas
- `src/app/admin/carteira/categorias/page.tsx` — lista de categorias
- `src/components/ui/data-table.tsx`, `data-table-column-header.tsx`, `data-table-pagination.tsx`, `data-table-toolbar.tsx` — componentes Data Table (já existentes)
- `src/components/ui/table.tsx` — componente Table base (mantido para compatibilidade)
- `src/components/Tables/` — tabelas customizadas existentes (referência, não reescritas nesta issue)

## Escopo Exato da Alteração

- [ ] Migrar `src/app/admin/carteira/page.tsx` para usar `DataTable` com ordenação por data/valor, filtro por categoria/conta e paginação (fase 2, prioridade alta)
- [ ] Migrar sub-rotas de carteira (contas, cartões, faturas, recorrentes, investimentos, listas, categorias) para `DataTable` (fase 3, prioridade média)
- [ ] Manter `table.tsx` como componente base simples para usos que não exigem TanStack
- [ ] Não reescrever as tabelas em `src/components/Tables/` nesta issue (coberto por issue separada)

## O que Preservar Intencionalmente

- Dados e lógica de busca das rotas de carteira (Server Components não são alterados na lógica de dados, apenas na renderização da tabela)
- Comportamento de filtros existentes (mês, conta, categoria)
- Layout de cards e abas já existente em `/admin/carteira`

## Riscos e Estimativa de Esforço

- **Risco:** Médio. Migração de 8 telas de listagem; cada uma deve manter ordenação/filtro/paginação funcionais.
- **Esforço:** Médio (5–7 horas). Requer adaptação de cada tela para o padrão `DataTable`.
- **Dependência:** Issue #389 (base DataTable) já concluída.

## Critérios de Aceite

- [ ] `src/app/admin/carteira/page.tsx` usando `DataTable` com ordenação, filtro e paginação
- [ ] Sub-rotas de carteira (contas, cartões, faturas, recorrentes, investimentos, listas, categorias) usando `DataTable`
- [ ] `table.tsx` mantido como base simples (sem alterações que quebrem usos atuais)
- [ ] `npx tsc --noEmit` → 0 erros
- [ ] `yarn lint` → 0 erros
- [ ] `yarn test` → todos os testes Vitest passando
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros
