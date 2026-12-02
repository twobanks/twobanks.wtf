# 📝 Instalação de Inputs Avançados, Busca e Seletores de Data (Lote 3)

## Contexto e Objetivo

Instalar o terceiro lote de componentes do shadcn/ui focado em inputs avançados, busca e seletores de data. Inclui: `Input`, `Input Group`, `Input OTP`, `Native Select`, `Combobox`, `Command`, `Calendar`, `Date Picker`.

O objetivo é verificar compatibilidade de `react-day-picker` com React 19 / Next.js 16 e mapear uso em filtros de período (`/treinos`, `/admin/carteira`) e buscas rápidas (`Command`), diferenciando o que já existe do que precisa ser adicionado.

---

## Diagnóstico Atual no Repositório

### Componentes já instalados em `src/components/ui/`

| Componente | Status | Implementação | Base |
|------------|--------|--------------|------|
| `Input` | ✅ Existe | `input.tsx` | `@base-ui/react/input` |
| `Input Group` | ❌ Não existe | — | — |
| `Input OTP` | ❌ Não existe | — | — |
| `Native Select` | ❌ Não existe | — | — |
| `Combobox` | ❌ Não existe | — | — |
| `Command` | ❌ Não existe | — | — |
| `Calendar` | ✅ Existe | `calendar.tsx` | `react-day-picker` (custom) |
| `Date Picker` | ❌ Não existe | — | — |

### Pacotes relacionados (package.json)

| Pacote | Versão | Status |
|--------|--------|--------|
| `@base-ui/react` | `^1.7.0` | ✅ Instalado |
| `react-day-picker` | `^10.0.1` | ✅ Instalado |
| `input-otp` | — | ❌ Não instalado |
| `cmdk` | — | ❌ Não instalado (para Command) |
| `vaul` | — | ❌ Não instalado |

### Observações sobre componentes existentes

- **`Input`**: Implementado com `@base-ui/react/input`. Pode precisar de revisão para alinhar com a versão oficial do shadcn/ui.
- **`Calendar`**: Implementação customizada usando `react-day-picker` (`DayPicker`, `getDefaultClassNames`) com integração ao `Button` do projeto. Suporta navegação, dropdowns, range selection. Já está integrado com tokens do projeto (`--radius-md`, `--cell-size`, etc.).

### Telas onde serão aplicados (mapeamento)

| Componente | Onde aplicar | Arquivo alvo |
|------------|-------------|--------------|
| `Input` | Formulários em geral | `/login`, `/admin/*`, `/treinos` |
| `Input Group` | Inputs com prefixo/sufixo (moeda, data) | Formulários admin, carteira |
| `Input OTP` | Verificação OTP no login | `src/app/(auth)/login/page.tsx` (atualmente usa 6 inputs manuais) |
| `Native Select` | Selects nativos onde não precisar de popup | Formulários simples |
| `Combobox` | Busca com autocomplete | Buscas rápidas, seleção de entidades |
| `Command` | Paleta de comandos/global search | Header, navegação rápida |
| `Calendar` | Seletor de data | Filtros de período (`/treinos`, `/admin/carteira`) |
| `Date Picker` | Picker de data com input | Formulários de data, faturas, vencimentos |

### Formulários existentes com inputs manuais

- **`/login`** (`src/app/(auth)/login/page.tsx`): Usa `useState` manual para email e OTP (6 dígitos individuais). Não usa `react-hook-form` nem `zod`.
- **`/treinos`** (`src/app/(public)/treinos/page.tsx`): Filtros de modalidade e ano.
- **`/admin/carteira`**: Formulários de transação, contas, categorias.

---

## Pontos de Alteração e Plano Técnico

### Comandos planejados (não executar nesta etapa)

```bash
# Componentes que já existem — revisão/diff
npx shadcn@latest add input calendar

# Componentes a serem adicionados do zero
npx shadcn@latest add input-group input-otp native-select combobox command date-picker
```

### Telas alvo detalhadas

1. **`/login`** (`src/app/(auth)/login/page.tsx`): Substituir inputs manuais de email e OTP por `Input` e `Input OTP` oficiais.
2. **`/treinos`** (`src/app/(public)/treinos/page.tsx`): Usar `Calendar`/`Date Picker` para filtro de período.
3. **`/admin/carteira`**: Usar `Input Group` para valores monetários, `Combobox` para seleção de contas/categorias.
4. **Busca global**: Implementar `Command` no header para navegação rápida.

### Arquivos afetados

- `src/components/ui/input.tsx` (revisão).
- `src/components/ui/calendar.tsx` (revisão).
- Novos: `src/components/ui/input-group.tsx`, `input-otp.tsx`, `native-select.tsx`, `combobox.tsx`, `command.tsx`, `date-picker.tsx`.
- `src/app/(auth)/login/page.tsx` (leitura, mapeamento apenas).

**Nenhum código de aplicação será alterado nesta issue.**

---

## Estimativa de Esforço e Riscos

- **Esforço**: Médio (4–6 horas para revisar 2 componentes + adicionar 6 novos).
- **Riscos**: Médio. `react-day-picker` ^10.0.1 precisa ser validado para compatibilidade com React 19 / Next.js 16. `input-otp` e `cmdk` (para Command) são novas dependências que precisam ser instaladas.
- **Dependências**: `@base-ui/react` ^1.7.0 (já instalado). `react-day-picker` ^10.0.1 (já instalado). `input-otp`, `cmdk` são novas dependências.
- **Impacto de bundle**: Médio. `cmdk` (Command) adiciona cerca de 5–8 kB. `input-otp` adiciona cerca de 1–2 kB.

---

## Critérios de Aceite

- [ ] Todos os componentes do Lote 3 estão presentes em `src/components/ui/` (existentes revisados ou novos adicionados).
- [ ] `Input Group`, `Input OTP`, `Native Select`, `Combobox`, `Command`, `Date Picker` adicionados via `npx shadcn@latest add`.
- [ ] `Input` e `Calendar` tiveram diff revisado contra a versão oficial do shadcn/ui.
- [ ] Validada compatibilidade de `react-day-picker` ^10.0.1 com React 19.3.0 / Next.js 16.4.6.
- [ ] Mapeamento documentado de onde cada componente será aplicado (`/login`, `/treinos`, `/admin/carteira`, busca global).
- [ ] `npx tsc --noEmit` → 0 erros.
- [ ] `yarn lint` → 0 erros.
- [ ] `yarn test` → todos os testes Vitest passando.
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros.

---

## Arquivos Envolvidos

- `src/components/ui/input.tsx`
- `src/components/ui/calendar.tsx`
- Novos: `src/components/ui/input-group.tsx`, `input-otp.tsx`, `native-select.tsx`, `combobox.tsx`, `command.tsx`, `date-picker.tsx`
- `src/app/(auth)/login/page.tsx` (mapeamento)

---

## Referências

- https://ui.shadcn.com/docs/components/input
- https://ui.shadcn.com/docs/components/calendar
- https://ui.shadcn.com/docs/components/command
- https://ui.shadcn.com/docs/components/date-picker
- https://ui.shadcn.com/docs/components/combobox
- Branch alvo: `banks`

---

## Estimativa e Prioridade

- **Prioridade:** Alta (inputs e seletores de data são usados em quase todos os formulários)
- **Complexidade:** Média
- **Pontos/story points:** a definir

---
*Issue gerada como especificação (RFC) para implementação. Não contém código de implementação — apenas requisitos, escopo e critérios de aceite.*

