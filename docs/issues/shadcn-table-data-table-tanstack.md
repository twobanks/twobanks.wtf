# 📊 Implementação de `Table` e `Data Table` (`@tanstack/react-table`)

## Contexto e Objetivo

Implementar componentes de tabela do shadcn/ui (`table` e `data-table`) baseados em `@tanstack/react-table`, com suporte a ordenação, filtros e paginação. Referências: `table` e `data-table` da documentação oficial do shadcn/ui.

O objetivo é mapear as listagens tabulares do projeto (ex.: atividades em `/treinos`, lançamentos em `/admin/carteira`, registros administrativos) para adoção de `Data Table`, diferenciando o que já existe em `src/components/ui/table.tsx` e `src/components/Tables/` do que precisa ser adicionado.

---

## Diagnóstico Atual no Repositório

### Pacotes relacionados (package.json)

| Pacote | Versão | Status |
|--------|--------|--------|
| `@tanstack/react-table` | — | ❌ Não instalado |
| `@tanstack/react-core` | — | ❌ Não instalado (peer dependency do react-table) |

### Componente `Table` existente

- **`src/components/ui/table.tsx`**: Implementação customizada com `<table>`, `<thead>`, `<tbody>`, `<tr>`, `<th>`, `<td>`, `<caption>`, `<tfoot>`. Não usa `@tanstack/react-table`. Sem ordenação, filtragem ou paginação integradas.

### Tabelas customizadas em `src/components/Tables/`

| Arquivo | Descrição |
|---------|-----------|
| `transactions-table.tsx` | Tabela de transações financeiras |
| `expenses-table.tsx` | Tabela de despesas |
| `recurring-expenses-table.tsx` | Tabela de despesas recorrentes |
| `credit-cards-section.tsx | Seção de cartões de crédito |
| `obra-transactions-table.tsx` | Tabela de transações de obra |
| `other-expenses-table.tsx` | Tabela de outras despesas |
| `table-actions.tsx` | Ações em linha de tabela |

### Telas com listagens tabulares

| Tela | Arquivo | Tipo de listagem |
|------|---------|-----------------|
| `/admin/carteira` | `src/app/admin/carteira/page.tsx` | Transações financeiras |
| `/admin/carteira/contas` | `src/app/admin/carteira/contas/page.tsx` | Contas financeiras |
| `/admin/carteira/cartoes` | `src/app/admin/carteira/cartoes/page.tsx` | Cartões de crédito |
| `/admin/carteira/faturas` | `src/app/admin/carteira/faturas/page.tsx` | Faturas |
| `/admin/carteira/recorrentes` | `src/app/admin/carteira/recorrentes/page.tsx` | Despesas recorrentes |
| `/admin/carteira/investimentos` | `src/app/admin/carteira/investimentos/page.tsx` | Investimentos |
| `/admin/carteira/listas` | `src/app/admin/carteira/listas/page.tsx` | Listagens diversas |
| `/admin/carteira/categorias` | `src/app/admin/carteira/categorias/page.tsx` | Categorias |
| `/treinos` | `src/app/(public)/treinos/page.tsx` | Atividades/treinos |
| `/admin/equipamentos` | (nova rota) | Equipamentos |

---

## Pontos de Alteração e Plano Técnico

### Comandos planejados (não executar nesta etapa)

```bash
# Instalar dependência do TanStack Table
yarn add @tanstack/react-table

# Adicionar componente table do shadcn/ui
npx shadcn@latest add table
```

### Componentes Data Table a criar

| Componente | Descrição |
|------------|-----------|
| `DataTable` | Wrapper com `TanStack Table` (ordenação, filtragem, paginação) |
| `DataTableColumnHeader` | Cabeçalho de coluna com suporte a ordenação |
| `DataTablePagination` | Controle de paginação |
| `DataTableToolbar` | Barra de ferramentas (busca, filtros, exportar) |

### Telas alvo para adoção de Data Table

1. **`/admin/carteira`**: Tabela principal de transações — ordenação por data/valor, filtro por categoria/conta, paginação.
2. **`/admin/carteira/contas`**: Lista de contas financeiras.
3. **`/admin/carteira/cartoes`**: Lista de cartões e faturas.
4. **`/admin/carteira/recorrentes`**: Lista de despesas recorrentes.
5. **`/admin/carteira/investimentos`**: Lista de investimentos.
6. **`/treinos`**: Lista de atividades/treinos.
7. **`/admin/equipamentos`**: Lista de equipamentos (nova rota).

### Arquivos afetados

- `package.json` (adição de `@tanstack/react-table`).
- `src/components/ui/table.tsx` (revisão — pode ser mantido como componente base simples).
- Novos: `src/components/ui/data-table.tsx` e sub-componentes.
- `src/components/Tables/` (leitura, mapeamento apenas).

**Nenhum código de aplicação será alterado nesta issue.**

---

## Estimativa de Esforço e Riscos

- **Esforço**: Médio/Alto (6–8 horas para instalar TanStack Table, criar componente Data Table e mapear todas as tabelas existentes).
- **Riscos**: Médio. `@tanstack/react-table` é uma nova dependência significativa (~8–10 kB gzip). Migração de tabelas customizadas existentes (`src/components/Tables/`) para Data Table requer reescrita de lógica de ordenação/filtro/paginação.
- **Dependências**: `@tanstack/react-table` (nova), `@tanstack/react-core` (peer dependency).
- **Impacto de bundle**: `@tanstack/react-table` adiciona cerca de 8–12 kB (gzip).

---

## Critérios de Aceite

- [ ] `@tanstack/react-table` instalado no `package.json`.
- [ ] Componente `table` do shadcn/ui revisado (`src/components/ui/table.tsx`).
- [ ] Componente `Data Table` criado com suporte a ordenação, filtragem e paginação.
- [ ] Mapeamento documentado de todas as listagens tabulares do projeto.
- [ ] Plano de migração das tabelas em `src/components/Tables/` para Data Table.
- [ ] `npx tsc --noEmit` → 0 erros.
- [ ] `yarn lint` → 0 erros.
- [ ] `yarn test` → todos os testes Vitest passando.
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros.

---

## Arquivos Envolvidos

- `package.json` (adição de `@tanstack/react-table`)
- `src/components/ui/table.tsx` (revisão)
- Novos: `src/components/ui/data-table.tsx`, `data-table-column-header.tsx`, `data-table-pagination.tsx`, `data-table-toolbar.tsx`
- `src/components/Tables/transactions-table.tsx` (mapeamento)
- `src/components/Tables/expenses-table.tsx` (mapeamento)
- `src/components/Tables/recurring-expenses-table.tsx` (mapeamento)
- `src/components/Tables/credit-cards-section.tsx` (mapeamento)
- `src/components/Tables/obra-transactions-table.tsx` (mapeamento)
- `src/components/Tables/other-expenses-table.tsx` (mapeamento)
- `src/components/Tables/table-actions.tsx` (mapeamento)

---

## Referências

- https://ui.shadcn.com/docs/components/table
- https://ui.shadcn.com/docs/components/data-table
- https://tanstack.com/table/latest
- Branch alvo: `banks`

---

## Estimativa e Prioridade

- **Prioridade:** Alta (tabelas são centrais no admin/carteira)
- **Complexidade:** Média/Alta
- **Pontos/story points:** a definir

---
*Issue gerada como especificação (RFC) para implementação. Não contém código de implementação — apenas requisitos, escopo e critérios de aceite.*
