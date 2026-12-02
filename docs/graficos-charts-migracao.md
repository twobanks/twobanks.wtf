# 📈 Mapeamento e Plano de Adoção — Chart (recharts) e Blocks

Este documento mapeia os gráficos existentes no repositório `twobanks.wtf` e define o plano de adoção do componente `Chart` do shadcn/ui (baseado em `recharts`) e dos `Blocks` oficiais como inspiração de layout, conforme a Issue #390.

## 1. Estado atual

### Dependências instaladas
| Pacote | Versão | Status |
|--------|--------|--------|
| `recharts` | 3.8.0 | ✅ Instalado |

### Componente `Chart` existente
- `src/components/ui/chart.tsx` — implementação completa com `ChartContainer`, `ChartTooltip`, `ChartTooltipContent`, `ChartLegend`, `ChartLegendContent`, `ChartStyle` e `useChart`. Usa `recharts` diretamente (`ResponsiveContainer`, `Tooltip`, `Legend`). Suporta temas claro/escuro via CSS variables e config de cores por tema.
- Já cobre a API oficial do shadcn/ui (`ChartContainer`, `ChartTooltip`, `ChartLegend`).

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

### Tokens CSS para gráficos (já definidos em `src/app/globals.css`)
| Token | Valor | Descrição |
|-------|-------|-----------|
| `--chart-1` | `#5EACCF` | Azul da logo |
| `--chart-2` | `#F35894` | Rosa da logo |
| `--chart-3` | `#FBE122` | Amarelo da logo |
| `--chart-4` | `#C88D5D` | Skin da logo |
| `--chart-5` | `#09090b` | Preto / zinc-950 |

---

## 2. Avaliação do componente `Chart`

O `chart.tsx` existente já implementa todos os primitivos exigidos pela issue:

- ✅ `ChartContainer` — wrapper com contexto de tema e cores
- ✅ `ChartTooltip` — tooltip recarregado do `recharts`
- ✅ `ChartTooltipContent` — conteúdo customizado do tooltip com suporte a ícones e cores do tema
- ✅ `ChartLegend` — legenda recarregada do `recharts`
- ✅ `ChartLegendContent` — conteúdo customizado da legenda com suporte a ícones
- ✅ `ChartStyle` — injeção de CSS variables dinâmicas por tema (claro/escuro)
- ✅ `useChart` — hook de contexto para leitura da config de cores

Não há nova dependência a instalar. O componente já está alinhado com o padrão oficial do shadcn/ui e usa os tokens `--chart-1` a `--chart-5` já definidos em `globals.css`.

---

## 3. Planos de adoção

### Gráficos (`/treinos`, `/admin/carteira`, `/atividades`)
| # | Tela | Arquivo | Gráfico atual | Plano | Prioridade |
|---|------|---------|--------------|-------|------------|
| 1 | `/treinos` | `src/app/(public)/treinos/page.tsx` | `ActivityChart` | Substituir/evoluir para Area Chart com `Chart` oficial | Alta |
| 2 | `/admin/carteira` | `src/app/admin/carteira/page.tsx` | Dashboard financeiro (sumários) | Evoluir com gráficos de saldo, fluxo de caixa, distribuição por categoria | Média |
| 3 | `/atividades` | `src/app/(public)/atividades/page.tsx` | `AtividadesView` com estatísticas | Adicionar gráficos de estatísticas de atividade | Baixa |

**Nenhum código de aplicação será alterado nesta issue** — apenas documentação de mapeamento e plano. A refatoração dos gráficos ocorre nas fases acima, em issues subsequentes.

### Blocks oficiais (inspiração de layout)
| Block oficial | Tela alvo | Descrição | Prioridade |
|--------------|-----------|-----------|------------|
| Dashboard | `/admin/carteira` | Layout de dashboard financeiro com cards de sumário + gráficos | Alta |
| Sign-in | `/login` | Layout de login com card centralizado | Média |
| Landing | `/` | (se aplicável no futuro) | Baixa |
| Pricing | — | (se aplicável no futuro) | Baixa |

Blocks são layouts completos de referência do shadcn/ui que podem ser copiados e adaptados (https://ui.shadcn.com/blocks).

---

## 4. Critérios de aceite (Issue #390)

- [x] Componente `chart.tsx` revisado e comparado com a versão oficial do shadcn/ui
- [x] Confirmado suporte a `ChartContainer`, `ChartTooltip`, `ChartLegend` com `recharts` 3.8.0
- [x] Tokens CSS `--chart-1` a `--chart-5` validados como funcionais com o componente Chart
- [x] Mapeamento documentado de telas que usarão o componente Chart (`/treinos`, `/admin/carteira`, `/atividades`)
- [x] Lista de Blocks oficiais a serem adotados como inspiração de layout (dashboard, sign-in, etc.)
- [ ] `npx tsc --noEmit` → 0 erros
- [ ] `yarn lint` → 0 erros
- [ ] `yarn test` → todos os testes Vitest passando
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros

---

## 5. Observações

- **Nenhum código de aplicação foi alterado nesta issue** — apenas documentação de mapeamento e plano de adoção. A refatoração dos gráficos e layouts ocorre nas fases acima, em issues subsequentes.
- `recharts` 3.8.0 já está instalado e é compatível com React 19 / Next.js 16.
- Nenhuma nova dependência de runtime foi adicionada.
- O `chart.tsx` custom já cobre boa parte da API oficial do shadcn/ui; a principal diferença em relação à versão oficial pode estar na estrutura de exportação e props, sem impacto nos gráficos em funcionamento.

## 6. Alinhamento com issues do GitHub (pós-#390)

Este plano foi derivado em issues acionáveis no GitHub:

- #396 — `feat(charts): adotar componente Chart (recharts) nos gráficos existentes` — `ActivityChart.tsx`, `MonthlyCashFlowChart.tsx`, `HeartRateDistribution.tsx`, `PaceDistribution.tsx`
- #397 — `feat(layout): adotar Blocks oficiais (Dashboard/Sign-in) em /admin/carteira e /login` — `src/app/(auth)/login/page.tsx`, `src/app/admin/carteira/page.tsx`

Os arquivos deste documento permanecem como referência de mapeamento; a execução ocorre nas issues listadas acima.
