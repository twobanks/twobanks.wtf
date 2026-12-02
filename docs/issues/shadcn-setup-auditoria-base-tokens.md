# ⚙️ Setup da Skill shadcn/ui e Auditoria de Base (`base` vs `radix`) e Tokens CSS

## Contexto e Objetivo

O repositório `twobanks.wtf` já utiliza `@base-ui/react` como biblioteca base de primitivos (via `components.json` com `"style": "base-nova"`), mas não há validação formal da skill oficial do shadcn/ui instalada no projeto, nem uma auditoria completa de alinhamento entre `components.json`, `@base-ui/react` e os tokens CSS definidos em `src/app/globals.css`.

O objetivo desta issue é:
1. Adicionar a skill oficial do shadcn/ui (`.cline/skills` / projeto) via `npx skills add shadcn/ui`.
2. Auditar e validar o `components.json` para garantir alinhamento com `@base-ui/react` e as URLs de documentação `/docs/components/base/...`.
3. Garantir que todos os tokens CSS necessários estejam definidos (`--chart-1` a `--chart-5`, `--sidebar-*`, animações, `--radius`, etc.) e compatíveis com React 19 / Next.js 16 / Tailwind v4.

---

## Diagnóstico Atual no Repositório

### `components.json` (`/home/twobanks/BANKS/twobanks.wtf/components.json`)

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "base-nova",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/app/globals.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "iconLibrary": "lucide",
  "rtl": false,
  "menuColor": "default",
  "menuAccent": "subtle",
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "registries": {
    "@mapcn": "https://mapcn.dev/r/{name}.json"
  }
}
```

- ✅ `style`: `"base-nova"` — alinhado com `@base-ui/react`.
- ✅ `rsc`: `true` — compatível com Next.js 16 App Router (Server Components).
- ✅ `tsx`: `true`.
- ✅ `tailwind.css`: aponta para `src/app/globals.css`.
- ✅ `tailwind.cssVariables`: `true` — usa variáveis CSS.
- ✅ `tailwind.baseColor`: `"neutral"`.
- ✅ `iconLibrary`: `"lucide"` — `lucide-react` instalado (`^1.31.0`).
- ✅ Aliases corretos para `@/components`, `@/lib/utils`, `@/components/ui`, `@/lib`, `@/hooks`.
- ⚠️ Não há skill do shadcn/ui instalada no repositório (`.cline/skills` não verificado).
- ⚠️ `registries` aponta apenas para `@mapcn`; não há registro oficial do shadcn/ui listado.

### `package.json` — Dependências relevantes

| Pacote | Versão | Status |
|--------|--------|--------|
| `@base-ui/react` | `^1.7.0` | ✅ Instalado |
| `next` | `16.4.6` | ✅ Next.js 16 |
| `react` / `react-dom` | `^19.3.0` | ✅ React 19 |
| `tailwindcss` | `^4` | ✅ Tailwind v4 |
| `tailwindcss-animate` | `^1.0.7` | ✅ Animações |
| `class-variance-authority` | `^0.7.1` | ✅ CVA |
| `clsx` | `^2.1.1` | ✅ |
| `tailwind-merge` | `^3.6.0` | ✅ |
| `lucide-react` | `^1.31.0` | ✅ Ícones |
| `zod` | `^4.4.3` | ✅ (para formulários futuros) |
| `recharts` | `3.8.0` | ✅ (para gráficos futuros) |
| `react-day-picker` | `^10.0.1` | ✅ (para Date Picker futuro) |
| `react-hook-form` | — | ❌ Não instalado |
| `sonner` | — | ❌ Não instalado |
| `@tanstack/react-table` | — | ❌ Não instalado |
| `input-otp` | — | ❌ Não instalado |
| `cmdk` | — | ❌ Não instalado |
| `vaul` | — | ❌ Não instalado |

### `src/app/globals.css` — Tokens CSS

O arquivo já define (via `@theme inline` do Tailwind v4):

- ✅ `--chart-1` a `--chart-5` (cores da paleta da logo: azul, rosa, amarelo, skin, preto)
- ✅ `--sidebar`, `--sidebar-foreground`, `--sidebar-primary`, `--sidebar-primary-foreground`, `--sidebar-accent`, `--sidebar-accent-foreground`, `--sidebar-border`, `--sidebar-ring`
- ✅ `--radius` e escala `--radius-sm` a `--radius-4xl`
- ✅ `--primary`, `--secondary`, `--accent`, `--destructive`, `--muted`, `--border`, `--input`, `--ring`
- ✅ `--success`, `--warning`, `--info` e variantes `-foreground` / `-subtle`
- ✅ `--surface-1`, `--surface-2`, `--surface-3`
- ✅ `--border-subtle`, `--border-strong`, `--subtle-foreground`
- ✅ Suporte a dark mode via `.dark`
- ✅ `@plugin "tailwindcss-animate"` e `@plugin "@tailwindcss/typography"`
- ✅ `@custom-variant dark (&:is(.dark *))`

**Gap identificado**: Nenhum token faltante crítico para os componentes shadcn/ui solicitados. Todos os tokens `--chart-*` e `--sidebar-*` já estão definidos. No entanto, não há validação automatizada de que `components.json` esteja sincronizado com os tokens reais do `globals.css`.

### Componentes existentes em `src/components/ui/`

29 arquivos já existem. Destes, 21 usam `@base-ui/react` diretamente (accordion, avatar, badge, breadcrumb, button, checkbox, drawer, dropdown-menu, input, navigation-menu, popover, select, separator, sheet, sidebar, switch, tabs, toast, toggle-group, toggle, tooltip) e 8 são customizados/puros (alert, card, calendar, chart, floating-alert, pagination, spinner, skeleton, table).

---

## Pontos de Alteração e Plano Técnico

1. **Instalar a skill oficial do shadcn/ui**:
   ```bash
   npx skills add shadcn/ui
   ```
   Isso adiciona a skill ao `.cline/skills` (ou configuração do projeto), permitindo uso de `npx shadcn@latest add <component>`.

2. **Validar `components.json`**:
   - Confirmar que `"style": "base-nova"` está correto para `@base-ui/react` v1.7.0.
   - Verificar se as URLs de referência `/docs/components/base/...` estão acessíveis e alinhadas.
   - Considerar adicionar registro oficial do shadcn/ui ao `registries` (além do `@mapcn`).

3. **Auditar tokens CSS**:
   - Confirmar que `--chart-1` a `--chart-5`, `--sidebar-*`, `--radius`, animações (`tailwindcss-animate`) estão presentes em `src/app/globals.css`.
   - Documentar mapeamento entre tokens do `components.json` e variáveis CSS reais.

4. **Validação de compatibilidade**:
   - React 19.3.0 + Next.js 16.4.6 + Tailwind v4 + `@base-ui/react` ^1.7.0.

**Arquivos afetados**:
- `components.json` (validação apenas, nenhuma alteração de código de aplicação)
- `src/app/globals.css` (auditoria apenas)
- `.cline/skills/` (adição da skill, se aplicável)

**Nenhum componente de aplicação será alterado nesta issue.**

---

## Estimativa de Esforço e Riscos

- **Esforço**: Pequeno (1–2 horas de auditoria + configuração da skill).
- **Riscos**: Baixo. Nenhum pacote será instalado nem código alterado nesta etapa.
- **Dependências**: Nenhuma nova dependência de runtime. Apenas ferramenta de CLI (`npx skills`).
- **Impacto de bundle**: Nenhum (apenas configuração).

---

## Critérios de Aceite

- [ ] Skill do shadcn/ui adicionada (`npx skills add shadcn/ui`) e verificável no projeto.
- [ ] `components.json` validado: `style: "base-nova"`, `rsc: true`, `cssVariables: true`, `tailwind.css` apontando para `src/app/globals.css`.
- [ ] Tokens CSS confirmados em `src/app/globals.css`: `--chart-1` a `--chart-5`, `--sidebar-*`, `--radius` e escala, `--primary`, `--secondary`, `--accent`, `--destructive`, `--muted`, `--border`, `--input`, `--ring`.
- [ ] `npx tsc --noEmit` → 0 erros.
- [ ] `yarn lint` → 0 erros.
- [ ] `yarn test` → todos os testes Vitest passando.
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros.

---

## Arquivos Envolvidos

- `components.json`
- `src/app/globals.css`
- `.cline/skills/` (se existir ou for criado)
- `package.json` (leitura apenas)

---

## Referências

- https://ui.shadcn.com/docs/components/base/
- https://ui.shadcn.com/docs/installation
- https://ui.shadcn.com/components.json
- Branch alvo: `banks`
- Repositório: twobanks.wtf

---

## Estimativa e Prioridade

- **Prioridade:** Alta (bloqueador para todas as outras issues de shadcn/ui)
- **Complexidade:** Baixa
- **Pontos/story points:** a definir

---
*Issue gerada como especificação (RFC) para implementação. Não contém código de implementação — apenas requisitos, escopo e critérios de aceite.*

