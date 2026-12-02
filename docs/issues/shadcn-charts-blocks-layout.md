# 📈 Adoção de `Chart` (`recharts` / Area Charts) e Refactoring de Layout com `Blocks`

## Contexto e Objetivo

Implementar o componente `Chart` do shadcn/ui (baseado em `recharts`) e avaliar adoção de `Blocks` oficiais para refatoração de layout. Referências: https://ui.shadcn.com/charts/area e https://ui.shadcn.com/blocks.

O objetivo é mapear a substituição/evolução dos gráficos atuais em `/treinos` e `/admin/carteira` usando o componente `Chart` (`ChartContainer`, `ChartTooltip`, `ChartLegend`) e listar quais telas adotarão estrutura inspirada nos `Blocks` oficiais.

---

## Diagnóstico Atual no Repositório

### Pacotes relacionados (package.json)

| Pacote | Versão | Status |
|--------|--------|--------|
| `recharts` | `3.8.0` | ✅ Instalado |

### Componente `Chart` existente

- **`src/components/ui/chart.tsx`**: Implementação customizada com `ChartContainer`, `ChartTooltip`, `ChartTooltipContent`, `ChartLegend`, `ChartLegendContent`, `ChartStyle`. Usa `recharts` diretamente (`ResponsiveContainer`, `Tooltip`, `Legend`). Suporta temas claro/escuro via CSS variables e config de cores por tema. Já implementa o padrão de contexto (`useChart`) para configuração de cores.

### Gráficos existentes no projeto

| Componente | Arquivo | Descrição |
|------------|---------|-----------|
| `ActivityChart` | `src/components/ActivityChart.tsx` | Gráfico de atividade |
| `MonthlyCashFlowChart` | `src/components/Charts/MonthlyCashFlowChart.tsx` | Fluxo de caixa mensal |
| `HeartRateDistribution` | `src/components/HeartRateDistribution.tsx` | Distribuição de frequência cardíaca |
| `PaceDistribution` | `src/components/PaceDistribution.tsx` | Distribuição de pace |

### Telas com gráficos

| Tela | Arquivo | Gráficos usados |
|------|---------|-----------------|
| `/treinos` | `src/app/(public)/treinos/page.tsx` | `ActivityChart`, estatísticas de atividades |
| `/admin/carteira` | `src/app/admin/carteira/page.tsx` | Dashboard financeiro (sumários) |
| `/atividades` | `src/app/(public)/atividades/page.tsx` | `AtividadesView` com estatísticas |

### Tokens CSS para gráficos (já definidos em `globals.css`)

- `--chart-1`: `#5EACCF` (azul da logo)
- `--chart-2`: `#F35894` (rosa da logo)
- `--chart-3`: `#FBE122` (amarelo da logo)
- `--chart-4`: `#C88D5D` (skin da logo)
- `--chart-5`: `#09090b` (preto/zinc-950)

### Blocks do shadcn/ui

Não há uso de `Blocks` oficiais no projeto. Blocks são layouts completos de referência (ex.: dashboard, pricing, landing, etc.) que podem ser copiados e adaptados.

---

## Pontos de Alteração e Plano Técnico

### Comandos planejados (não executar nesta etapa)

```bash
# Adicionar componente chart do shadcn/ui
npx shadcn@latest add chart
```

### Componente Chart a revisar/aperfeiçoar

O `chart.tsx` existente já implementa `ChartContainer`, `ChartTooltip`, `ChartTooltipContent`, `ChartLegend`, `ChartLegendContent`. Precisa ser comparado com a versão oficial do shadcn/ui para:
- Confirmar alinhamento com a API oficial (`ChartContainer`, `ChartTooltip`, `ChartLegend`).
- Validar uso de CSS variables (`--chart-1` a `--chart-5`) já definidos.
- Verificar suporte a Area Charts (referência: https://ui.shadcn.com/charts/area).

### Telas alvo para adoção do componente Chart

1. **`/treinos`** (`src/app/(public)/treinos/page.tsx`): Substituir/evoluir `ActivityChart` usando `Chart` oficial com Area Chart.
2. **`/admin/carteira`** (`src/app/admin/carteira/page.tsx`): Evoluir dashboard financeiro com gráficos de saldo, fluxo de caixa, distribuição por categoria.
3. **`/atividades`** (`src/app/(public)/atividades/page.tsx`): Gráficos de estatísticas de atividade.

### Telas alvo para Blocks (inspiração de layout)

| Block oficial | Tela alvo | Descrição |
|--------------|-----------|-----------|
| Dashboard | `/admin/carteira` | Layout de dashboard financeiro com cards de sumário + gráficos |
| Pricing | — | (se aplicável no futuro) |
| Landing | `/` | (se aplicável no futuro) |
| Sign-in | `/login` | Layout de login com card centralizado |

### Arquivos afetados

- `src/components/ui/chart.tsx` (revisão — pode ser mantido ou atualizado para versão oficial).
- `src/components/ActivityChart.tsx` (leitura, mapeamento apenas).
- `src/components/Charts/MonthlyCashFlowChart.tsx` (leitura, mapeamento apenas).
- `src/components/HeartRateDistribution.tsx` (leitura, mapeamento apenas).
- `src/components/PaceDistribution.tsx` (leitura, mapeamento apenas).

**Nenhum código de aplicação será alterado nesta issue.**

---

## Estimativa de Esforço e Riscos

- **Esforço**: Médio (4–6 horas para revisar chart.tsx, comparar com oficial, mapear telas e listar Blocks).
- **Riscos**: Baixo/Médio. `recharts` 3.8.0 já está instalado e o `chart.tsx` custom já cobre boa parte da API oficial. A principal diferença pode ser na estrutura de exportação e props.
- **Dependências**: `recharts` 3.8.0 (já instalado). Nenhuma nova dependência.
- **Impacto de bundle**: Nenhuma nova dependência. O `chart.tsx` custom já está incluído no bundle.

---

## Critérios de Aceite

- [ ] Componente `chart.tsx` revisado e comparado com a versão oficial do shadcn/ui.
- [ ] Confirmado suporte a `ChartContainer`, `ChartTooltip`, `ChartLegend` com `recharts` 3.8.0.
- [ ] Tokens CSS `--chart-1` a `--chart-5` validados como funcionais com o componente Chart.
- [ ] Mapeamento documentado de telas que usarão o componente Chart (`/treinos`, `/admin/carteira`, `/atividades`).
- [ ] Lista de Blocks oficiais a serem adotados como inspiração de layout (dashboard, sign-in, etc.).
- [ ] `npx tsc --noEmit` → 0 erros.
- [ ] `yarn lint` → 0 erros.
- [ ] `yarn test` → todos os testes Vitest passando.
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros.

---

## Arquivos Envolvidos

- `src/components/ui/chart.tsx` (revisão)
- `src/components/ActivityChart.tsx` (mapeamento)
- `src/components/Charts/MonthlyCashFlowChart.tsx` (mapeamento)
- `src/components/HeartRateDistribution.tsx` (mapeamento)
- `src/components/PaceDistribution.tsx` (mapeamento)
- `src/app/(public)/treinos/page.tsx` (alvo)
- `src/app/admin/carteira/page.tsx` (alvo)
- `src/app/(public)/atividades/page.tsx` (alvo)

---

## Referências

- https://ui.shadcn.com/charts/area
- https://ui.shadcn.com/blocks
- https://recharts.org/
- Branch alvo: `banks`

---

## Estimativa e Prioridade

- **Prioridade:** Média (gráficos já funcionam, mas podem ser aprimorados)
- **Complexidade:** Baixa/Média
- **Pontos/story points:** a definir

---
*Issue gerada como especificação (RFC) para implementação. Não contém código de implementação — apenas requisitos, escopo e critérios de aceite.*
