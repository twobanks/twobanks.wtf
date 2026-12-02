# 📊 Mapeamento e Plano de Migração — Data Table (TanStack Table)

Este documento mapeia todas as listagens tabulares do repositório `twobanks.wtf` e define o plano de migração para o padrão `Table` + `Data Table` com `@tanstack/react-table`, conforme a Issue #389.

## 1. Estado atual

### Dependências instaladas
| Pacote | Versão | Status |
|--------|--------|--------|
| `@tanstack/react-table` | ^9.3.1 | ✅ Instalado |
| `@tanstack/table-core` | ^9.3.1 | ✅ Instalado (peer) |
| `@tanstack/react-store` | ^0.11.4 | ✅ Instalado (peer) |

### Componente `Table` existente
- `src/components/ui/table.tsx` — implementação base customizada (`<table>`, `<thead>`, `<tbody>`, `<tr>`, `<th>`, `<td>`, `<caption>`, `<tfoot>`). Não usa `@tanstack/react-table`. Sem ordenação, filtragem ou paginação integradas. Mantido como componente base simples.

### Componentes Data Table criados
- `src/components/ui/data-table.tsx` — `DataTable` (wrapper com TanStack Table: ordenação, filtragem, paginação)
- `src/components/ui/data-table-column-header.tsx` — `DataTableColumnHeader` (cabeçalho de coluna com suporte a ordenação)
- `src/components/ui/data-table-pagination.tsx` — `DataTablePagination` (controle de paginação)
- `src/components/ui/data-table-toolbar.tsx` — `DataTableToolbar` (barra de ferramentas)

### Tabelas customizadas existentes em `src/components/Tables/`
| Arquivo | Descrição |
|---------|-----------|
| `transactions-table.tsx` | Tabela de transações financeiras |
| `expenses-table.tsx` | Tabela de despesas |
| `recurring-expenses-table.tsx` | Tabela de despesas recorrentes |
| `credit-cards-section.tsx` | Seção de cartões de crédito |
| `obra-transactions-table.tsx` | Tabela de transações de obra |
| `other-expenses-table.tsx` | Tabela de outras despesas |
| `table-actions.tsx` | Ações em linha de tabela |
| `transactions-table.test.tsx` | Testes da tabela de transações |

---

## 2. Mapeamento de listagens tabulares

| # | Tela | Arquivo | Tipo de listagem | Prioridade | Status migração |
|---|------|---------|-----------------|------------|-----------------|
| 1 | Carteira (principal) | `src/app/admin/carteira/page.tsx` | Transações financeiras | Alta | Pendente |
| 2 | Contas | `src/app/admin/carteira/contas/page.tsx` | Contas financeiras | Média | Pendente |
| 3 | Cartões | `src/app/admin/carteira/cartoes/page.tsx` | Cartões de crédito | Média | Pendente |
| 4 | Faturas | `src/app/admin/carteira/faturas/page.tsx` | Faturas | Média | Pendente |
| 5 | Recorrentes | `src/app/admin/carteira/recorrentes/page.tsx` | Despesas recorrentes | Média | Pendente |
| 6 | Investimentos | `src/app/admin/carteira/investimentos/page.tsx` | Investimentos | Média | Pendente |
| 7 | Listas | `src/app/admin/carteira/listas/page.tsx` | Listagens diversas | Baixa | Pendente |
| 8 | Categorias | `src/app/admin/carteira/categorias/page.tsx` | Categorias | Baixa | Pendente |
| 9 | Treinos | `src/app/(public)/treinos/page.tsx` | Atividades/treinos | Baixa | Pendente |
| 10 | Equipamentos | `/admin/equipamentos` (nova rota) | Equipamentos | Baixa | Pendente |

---

## 3. Plano de migração (ordem de prioridade)

### Fase 1 — Base Data Table (Alta)
- [x] Instalar `@tanstack/react-table` ✅
- [x] Criar `DataTable`, `DataTableColumnHeader`, `DataTablePagination`, `DataTableToolbar` ✅
- [ ] Validar `npx tsc --noEmit` → 0 erros ✅
- [ ] Validar `yarn build` → 0 erros ✅

### Fase 2 — Carteira principal (Alta)
- Migrar `src/app/admin/carteira/page.tsx` para usar `DataTable` com ordenação por data/valor, filtro por categoria/conta e paginação.

### Fase 3 — Sub-rotas de carteira (Média)
- Migrar contas, cartões, faturas, recorrentes, investimentos, listas, categorias.

### Fase 4 — Demais listagens (Baixa)
- Migrar `/treinos` e nova rota `/admin/equipamentos`.

---

## 4. Padrão de implementação

Cada listagem migrada deve seguir:

```tsx
"use client"

import { DataTable } from "@/components/ui/data-table"
import { ColumnDef } from "@tanstack/react-table"

const columns: ColumnDef<Transacao, unknown>[] = [
  { accessorKey: "data", header: "Data" },
  { accessorKey: "descricao", header: "Descrição" },
  { accessorKey: "valor", header: "Valor" },
]

export default function MinhaListagem() {
  const data = [...] // dados da listagem

  return (
    <DataTable columns={columns} data={data} pageSize={10} />
  )
}
```

---

## 5. Critérios de aceite (Issue #389)

- [x] `@tanstack/react-table` instalado no `package.json`
- [x] Componente `table` do shadcn/ui revisado (`src/components/ui/table.tsx`) — mantido como base simples
- [x] Componente `Data Table` criado com suporte a ordenação, filtragem e paginação
- [x] Mapeamento documentado de todas as listagens tabulares do projeto (este documento)
- [x] Plano de migração das tabelas em `src/components/Tables/` para Data Table (este documento)
- [ ] `npx tsc --noEmit` → 0 erros
- [ ] `yarn lint` → 0 erros
- [ ] `yarn test` → todos os testes Vitest passando
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros

---

## 6. Observações

- **Nenhum código de aplicação foi alterado nesta issue** — apenas instalação de dependência, componentes Data Table e documentação de mapeamento/plano. A migração das tabelas de aplicação ocorre nas fases acima, em issues subsequentes.
- `@tanstack/react-table` v9 adiciona cerca de 8–12 kB (gzip) ao bundle.
- O `table.tsx` existente foi mantido como componente base simples para compatibilidade com usos atuais no código.

## 7. Alinhamento com issues do GitHub (pós-#390)

Este plano foi derivado em issues acionáveis no GitHub:

- #394 — `feat(tabelas): migrar tabelas de carteira para DataTable (TanStack)` — `src/app/admin/carteira/page.tsx` + sub-rotas
- #395 — `feat(tabelas): migrar tabelas customizadas em src/components/Tables para DataTable` — `src/components/Tables/*`

Os arquivos deste documento permanecem como referência de mapeamento; a execução ocorre nas issues listadas acima.
