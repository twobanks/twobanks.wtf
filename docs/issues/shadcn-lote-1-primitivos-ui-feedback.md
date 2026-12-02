# 🧩 Instalação dos Primitivos UI Base e Feedback (Lote 1)

## Contexto e Objetivo

Instalar e revisar o primeiro lote de componentes primitivos de UI do shadcn/ui baseados em `@base-ui/react`, cobrindo componentes de layout, feedback e elementos base. Este lote inclui: `Accordion`, `Alert`, `Avatar`, `Badge`, `Breadcrumb`, `Button`, `Button Group`, `Card`, `Collapsible`, `Empty`, `Hover Card`, `Item`, `Label`, `Progress`, `Separator`, `Spinner`, `Tabs`, `Toast` e `Tooltip`.

O objetivo é diferenciar o que já existe em `src/components/ui/` (precisa apenas de revisão/diff contra a versão oficial do shadcn/ui) do que será adicionado do zero, garantindo consistência com `@base-ui/react` e os tokens CSS já definidos.

---

## Diagnóstico Atual no Repositório

### Componentes já instalados em `src/components/ui/`

| Componente | Status | Implementação | Base |
|------------|--------|--------------|------|
| `Accordion` | ✅ Existe | `accordion.tsx` | `@base-ui/react/accordion` |
| `Alert` | ✅ Existe (custom) | `alert.tsx` | Puro React/CVA (não base-ui) |
| `Avatar` | ✅ Existe | `avatar.tsx` | `@base-ui/react` (merge-props/use-render) |
| `Badge` | ✅ Existe | `badge.tsx` | `@base-ui/react` (merge-props/use-render) |
| `Breadcrumb` | ✅ Existe | `breadcrumb.tsx` | `@base-ui/react` (merge-props/use-render) |
| `Button` | ✅ Existe | `button.tsx` | `@base-ui/react/button` |
| `Button Group` | ❌ Não existe | — | — |
| `Card` | ✅ Existe (custom) | `card.tsx` | Puro React |
| `Collapsible` | ❌ Não existe | — | — |
| `Empty` | ❌ Não existe | — | — |
| `Hover Card` | ❌ Não existe | — | — |
| `Item` | ❌ Não existe | — | — |
| `Label` | ❌ Não existe | — | — |
| `Progress` | ❌ Não existe | — | — |
| `Separator` | ✅ Existe | `separator.tsx` | `@base-ui/react/separator` |
| `Spinner` | ✅ Existe | `spinner.tsx` | Puro React + lucide |
| `Tabs` | ✅ Existe | `tabs.tsx` | `@base-ui/react/tabs` |
| `Toast` | ✅ Existe | `toast.tsx` | `@base-ui/react` |
| `Tooltip` | ✅ Existe | `tooltip.tsx` | `@base-ui/react/tooltip` |

### Pacotes relacionados (package.json)

| Pacote | Versão | Status |
|--------|--------|--------|
| `@base-ui/react` | `^1.7.0` | ✅ Instalado |
| `sonner` | — | ❌ Não instalado (verificar se recomendado pela CLI atual para toast) |
| `tailwindcss-animate` | `^1.0.7` | ✅ Instalado (animações) |
| `class-variance-authority` | `^0.7.1` | ✅ Instalado |
| `lucide-react` | `^1.31.0` | ✅ Instalado |

### Observações sobre componentes customizados

- **`Alert`**: Implementado com CVA, sem base-ui primitive. Suporta variantes `default`, `destructive`, `success`, `warning`, `info` usando tokens semânticos (`--success`, `--warning`, `--info`). Pode precisar de revisão para alinhar com a versão oficial do shadcn/ui.
- **`Card`**: Implementação pura com React, sem base-ui. Pode precisar de revisão.
- **`Spinner`**: Implementação pura com `Loader2Icon` do lucide. Pode precisar de revisão.
- **`Toast`**: Implementado com `@base-ui/react`. Verificar se `sonner` é a recomendação atual da CLI do shadcn/ui para toast/notificações.

---

## Pontos de Alteração e Plano Técnico

### Comandos planejados (não executar nesta etapa)

```bash
# Componentes que já existem — revisão/diff apenas
npx shadcn@latest add accordion alert avatar badge breadcrumb button card separator spinner tabs toast tooltip

# Componentes a serem adicionados do zero
npx shadcn@latest add button-group collapsible empty hover-card item label progress
```

### Telas alvo para aplicação

- `Button`: usado em todo o projeto (login, admin, públicos).
- `Alert`: `floating-alert.tsx` já existe; revisar uso em `/admin/carteira`, `/login`.
- `Badge`: usado em filtros de atividades, status de equipamentos.
- `Breadcrumb`: `AppBreadcrumb.tsx` já existe customizado; revisar para `/admin` e `/admin/carteira`.
- `Button Group`: para grupos de ações em tabelas e filtros.
- `Card`: usado em sumários, atividades, carteira.
- `Separator`: usado em listas e formulários.
- `Tabs`: já usado em `AtividadesView.tsx` (abas de atividade).
- `Toast`: para feedback de ações assíncronas (sync Strava, pagamentos, etc.).
- `Tooltip`: para ícones e ações abreviadas.

### Arquivos afetados

- `src/components/ui/` — adição/revisão dos arquivos listados acima.
- `components.json` — leitura (validação de aliases).
- `src/app/globals.css` — leitura (confirmação de tokens).

**Nenhum código de aplicação será alterado nesta issue.**

---

## Estimativa de Esforço e Riscos

- **Esforço**: Médio (4–6 horas para revisar 15 componentes + adicionar ~7 novos).
- **Riscos**: Médio. Diferenças entre a implementação custom atual e a oficial do shadcn/ui podem exigir ajustes de importação e props.
- **Dependências**: `@base-ui/react` ^1.7.0 (já instalado). Verificar se `sonner` é necessário para toast (peer dependency com React 19).
- **Impacto de bundle**: Baixo a médio. Cada componente adiciona cerca de 1–3 kB (gzip).

---

## Critérios de Aceite

- [ ] Todos os componentes do Lote 1 listados acima estão presentes em `src/components/ui/` (existentes revisados ou novos adicionados).
- [ ] Componentes existentes (`accordion`, `alert`, `avatar`, `badge`, `breadcrumb`, `button`, `card`, `separator`, `spinner`, `tabs`, `toast`, `tooltip`) tiveram diff revisado contra a versão oficial do shadcn/ui.
- [ ] Novos componentes (`button-group`, `collapsible`, `empty`, `hover-card`, `item`, `label`, `progress`) instalados via `npx shadcn@latest add`.
- [ ] Verificada a recomendação da CLI atual sobre `sonner` vs toast base para notificações.
- [ ] `npx tsc --noEmit` → 0 erros.
- [ ] `yarn lint` → 0 erros.
- [ ] `yarn test` → todos os testes Vitest passando.
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros.

---

## Arquivos Envolvidos

- `src/components/ui/accordion.tsx`
- `src/components/ui/alert.tsx`
- `src/components/ui/avatar.tsx`
- `src/components/ui/badge.tsx`
- `src/components/ui/breadcrumb.tsx`
- `src/components/ui/button.tsx`
- `src/components/ui/card.tsx`
- `src/components/ui/separator.tsx`
- `src/components/ui/spinner.tsx`
- `src/components/ui/tabs.tsx`
- `src/components/ui/toast.tsx`
- `src/components/ui/tooltip.tsx`
- Novos: `src/components/ui/button-group.tsx`, `collapsible.tsx`, `empty.tsx`, `hover-card.tsx`, `item.tsx`, `label.tsx`, `progress.tsx` (a serem criados)

---

## Referências

- https://ui.shadcn.com/docs/components/accordion
- https://ui.shadcn.com/docs/components/alert
- https://ui.shadcn.com/docs/components/button
- https://ui.shadcn.com/docs/components/card
- https://ui.shadcn.com/docs/components/tabs
- https://ui.shadcn.com/docs/components/toast
- https://ui.shadcn.com/docs/components/tooltip
- Branch alvo: `banks`

---

## Estimativa e Prioridade

- **Prioridade:** Alta (base para todos os outros componentes)
- **Complexidade:** Média
- **Pontos/story points:** a definir

---
*Issue gerada como especificação (RFC) para implementação. Não contém código de implementação — apenas requisitos, escopo e critérios de aceite.*

