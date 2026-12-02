# 🪟 Instalação de Overlays, Menus e Navegação Estrutural (Lote 2)

## Contexto e Objetivo

Instalar o segundo lote de componentes do shadcn/ui focado em sobreposições (overlays), menus e navegação estrutural. Inclui: `Dialog`, `Drawer`, `Dropdown Menu`, `Menubar`, `Navigation Menu`, `Pagination`, `Popover`, `Resizable`, `Scroll Area`, `Select`, `Sheet`, `Sidebar`.

O objetivo é mapear onde cada componente será aplicado no projeto (ex.: `Sidebar` e `Breadcrumb` para `/admin` e `/admin/carteira`; `Sheet`/`Drawer`/`Dialog` para modais e filtros responsivos), diferenciando o que já existe do que precisa ser adicionado.

---

## Diagnóstico Atual no Repositório

### Componentes já instalados em `src/components/ui/`

| Componente | Status | Implementação | Base |
|------------|--------|--------------|------|
| `Dialog` | ❌ Não existe | — | — |
| `Drawer` | ✅ Existe | `drawer.tsx` | `@base-ui/react/drawer` |
| `Dropdown Menu` | ✅ Existe | `dropdown-menu.tsx` | `@base-ui/react/menu` |
| `Menubar` | ❌ Não existe | — | — |
| `Navigation Menu` | ✅ Existe | `navigation-menu.tsx` | `@base-ui/react/navigation-menu` |
| `Pagination` | ✅ Existe (custom) | `pagination.tsx` | Puro React |
| `Popover` | ✅ Existe (custom) | `popover.tsx` | Puro React |
| `Resizable` | ❌ Não existe | — | — |
| `Scroll Area` | ❌ Não existe | — | — |
| `Select` | ✅ Existe | `select.tsx` | `@base-ui/react/select` |
| `Sheet` | ✅ Existe | `sheet.tsx` | Puro React |
| `Sidebar` | ✅ Existe | `sidebar.tsx` | Puro React (usa `SidebarProvider` de `@/components/ui/sidebar`) |

### Implementações customizadas existentes no projeto

- **`AppSidebar.tsx`** (`src/components/AppSidebar.tsx`): Sidebar admin customizado com 7404 bytes, usado em `src/app/admin/layout.tsx` via `<AppSidebar variant="inset" />`.
- **`SidebarProvider` / `SidebarInset`**: importados de `@/components/ui/sidebar` no `admin/layout.tsx`.
- **Drawers customizados** (`src/components/Drawers/`): 17 arquivos incluindo `AccountDrawer`, `PostDrawer`, `ExpenseDrawer`, `TransferDrawer`, `CreditCardDrawer`, `AssetDrawer`, `IncomeDrawer`, `CategoryDrawer`, `BookDrawer`, `KanbanTaskDrawer`, `RecurringExpenseDrawer`, `InvestmentTransactionDrawer`, `PurchaseDrawer`, `ExpenseForm`, `KanbanTaskForm`, `GlobalDrawersHost`, `drawer-shell`, `carteira-drawers-host`.
- **`Sheet` customizado**: `src/components/ui/sheet.tsx` (puro React, não base-ui).
- **`Popover` customizado**: `src/components/ui/popover.tsx` (puro React).
- **`Pagination` customizado**: `src/components/ui/pagination.tsx` (puro React).

### Telas onde serão aplicados (mapeamento)

| Componente | Onde aplicar | Arquivo alvo |
|------------|-------------|--------------|
| `Sidebar` | `/admin`, `/admin/carteira` | `src/components/AppSidebar.tsx`, `src/app/admin/layout.tsx` |
| `Breadcrumb` | `/admin`, `/admin/carteira` | `src/components/AppBreadcrumb.tsx` (já existe customizado) |
| `Sheet` / `Drawer` / `Dialog` | Modais e filtros responsivos | `src/components/Drawers/*`, páginas de cadastro |
| `Dropdown Menu` | Menus de usuário, ações em tabelas | `src/components/SiteHeader.tsx`, tabelas admin |
| `Navigation Menu` | Navegação principal admin | `src/app/admin/layout.tsx` |
| `Pagination` | Listagens tabulares | Tabelas de `/admin/carteira`, `/treinos` |
| `Popover` | Tooltips ricos, conteúdos flutuantes | Ícones, botões de ação |
| `Select` | Filtros de formulário | Formulários admin, filtros de período |
| `Resizable` | Painéis redimensionáveis | Drawers, layouts admin |
| `Scroll Area` | Conteúdo com scroll interno | Drawers, modais, sidebars |

---

## Pontos de Alteração e Plano Técnico

### Comandos planejados (não executar nesta etapa)

```bash
# Componentes que já existem — revisão/diff
npx shadcn@latest add drawer dropdown-menu navigation-menu pagination popover select sheet sidebar

# Componentes a serem adicionados do zero
npx shadcn@latest add dialog menubar resizable scroll-area
```

### Telas alvo detalhadas

1. **`/admin`** (`src/app/admin/page.tsx`): Dashboard com sumários, sidebar, header.
2. **`/admin/carteira`** (`src/app/admin/carteira/page.tsx` e sub-rotas): Listagens financeiras, tabelas, filtros, drawers de transação.
3. **`/admin/equipamentos`**: Cadastro de equipamentos (rota a ser criada).
4. **`/treinos`** (`src/app/(public)/treinos/page.tsx`): Filtros, visualizações de atividades.

### Arquivos afetados

- `src/components/ui/drawer.tsx`, `dropdown-menu.tsx`, `navigation-menu.tsx`, `pagination.tsx`, `popover.tsx`, `select.tsx`, `sheet.tsx`, `sidebar.tsx` (revisão).
- Novos: `src/components/ui/dialog.tsx`, `menubar.tsx`, `resizable.tsx`, `scroll-area.tsx`.
- `src/components/AppSidebar.tsx` (leitura, mapeamento apenas).
- `src/app/admin/layout.tsx` (leitura, mapeamento apenas).

**Nenhum código de aplicação será alterado nesta issue.**

---

## Estimativa de Esforço e Riscos

- **Esforço**: Médio (5–7 horas para revisar 8 componentes + adicionar 4 novos).
- **Riscos**: Médio. `Drawer` e `Sheet` já têm implementações customizadas extensas (17 arquivos de drawers). Migrar para componentes oficiais pode exigir refatoração significativa nos drawers existentes.
- **Dependências**: `@base-ui/react` ^1.7.0 (já instalado). `vaul` pode ser alternativa para `Drawer`/`Sheet` — verificar recomendação da CLI.
- **Impacto de bundle**: Médio. Overlays e menus adicionam dependências de positioning e portal.

---

## Critérios de Aceite

- [ ] Todos os componentes do Lote 2 estão presentes em `src/components/ui/` (existentes revisados ou novos adicionados).
- [ ] `Dialog`, `Menubar`, `Resizable`, `Scroll Area` adicionados via `npx shadcn@latest add`.
- [ ] `Drawer`, `Dropdown Menu`, `Navigation Menu`, `Pagination`, `Popover`, `Select`, `Sheet`, `Sidebar` tiveram diff revisado contra a versão oficial do shadcn/ui.
- [ ] Mapeamento documentado de onde cada componente será aplicado (`/admin`, `/admin/carteira`, `/treinos`, drawers existentes).
- [ ] Verificada alternativa `vaul` vs `@base-ui/react` para `Drawer`/`Sheet`.
- [ ] `npx tsc --noEmit` → 0 erros.
- [ ] `yarn lint` → 0 erros.
- [ ] `yarn test` → todos os testes Vitest passando.
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros.

---

## Arquivos Envolvidos

- `src/components/ui/drawer.tsx`
- `src/components/ui/dropdown-menu.tsx`
- `src/components/ui/navigation-menu.tsx`
- `src/components/ui/pagination.tsx`
- `src/components/ui/popover.tsx`
- `src/components/ui/select.tsx`
- `src/components/ui/sheet.tsx`
- `src/components/ui/sidebar.tsx`
- Novos: `src/components/ui/dialog.tsx`, `menubar.tsx`, `resizable.tsx`, `scroll-area.tsx`
- `src/components/AppSidebar.tsx` (mapeamento)
- `src/app/admin/layout.tsx` (mapeamento)

---

## Referências

- https://ui.shadcn.com/docs/components/dialog
- https://ui.shadcn.com/docs/components/drawer
- https://ui.shadcn.com/docs/components/dropdown-menu
- https://ui.shadcn.com/docs/components/menubar
- https://ui.shadcn.com/docs/components/navigation-menu
- https://ui.shadcn.com/docs/components/pagination
- https://ui.shadcn.com/docs/components/popover
- https://ui.shadcn.com/docs/components/select
- https://ui.shadcn.com/docs/components/sheet
- https://ui.shadcn.com/docs/components/sidebar
- Branch alvo: `banks`

---

## Estimativa e Prioridade

- **Prioridade:** Alta (navegação e overlays são críticos para o admin)
- **Complexidade:** Média/Alta (devido aos drawers customizados existentes)
- **Pontos/story points:** a definir

---
*Issue gerada como especificação (RFC) para implementação. Não contém código de implementação — apenas requisitos, escopo e critérios de aceite.*

