# 📈 Adoção do Componente Chart nos Gráficos Existentes

## Contexto e Origem na Auditoria Pós-#390

A Issue #390 revisou `src/components/ui/chart.tsx` (já cobre `ChartContainer`, `ChartTooltip`, `ChartTooltipContent`, `ChartLegend`, `ChartLegendContent`, `ChartStyle`, `useChart`), confirmou `recharts` 3.8.0 instalado e validou os tokens `--chart-1` a `--chart-5` em `globals.css`. No entanto, os gráficos do projeto (`ActivityChart`, `MonthlyCashFlowChart`, `HeartRateDistribution`, `PaceDistribution`) continuam usando implementações próprias com `recharts` diretamente, sem consumir o componente `Chart` padronizado nem os tokens `--chart-1..5` de forma consistente.

## Arquivos e Componentes Envolvidos

- `src/components/ui/chart.tsx` — componente Chart já existente (a ser consumido, não alterado)
- `src/components/ActivityChart.tsx` — gráfico de atividade (alvo)
- `src/components/Charts/MonthlyCashFlowChart.tsx` — fluxo de caixa mensal (alvo)
- `src/components/HeartRateDistribution.tsx` — distribuição de frequência cardíaca (alvo)
- `src/components/PaceDistribution.tsx` — distribuição de pace (alvo)
- `src/app/(public)/treinos/page.tsx` — usa `ActivityChart`
- `src/app/(public)/atividades/page.tsx` — usa `AtividadesView` com estatísticas
- `src/app/admin/carteira/page.tsx` — dashboard financeiro (sumários, alvo futuro de gráficos)
- `src/app/globals.css` — tokens `--chart-1` a `--chart-5` (já definidos, não alterar)

## Escopo Exato da Alteração

- [ ] Refatorar `ActivityChart.tsx` para usar `Chart` (`ChartContainer`, `ChartTooltipContent`, `ChartLegendContent`) com Area Chart e tokens `--chart-1..5`
- [ ] Refatorar `MonthlyCashFlowChart.tsx` para usar `Chart` oficial com tokens `--chart-1..5`
- [ ] Avaliar `HeartRateDistribution.tsx` e `PaceDistribution.tsx` para adoção do `Chart` oficial (manter se já consistentes)
- [ ] Garantir suporte a temas claro/escuro via CSS variables já existentes
- [ ] Não alterar telas que consomem os gráficos (`/treinos`, `/atividades`, `/admin/carteira`) nesta issue

## O que Preservar Intencionalmente

- Dados e colunas exibidos por cada gráfico
- Comportamento de tooltip e legenda já funcionais
- Integração com `recharts` 3.8.0 (não trocar biblioteca)

## Riscos e Estimativa de Esforço

- **Risco:** Baixo/Médio. Gráficos são componentes visuais isolados; mudança de wrapper pode afetar renderização de tooltips e legendas.
- **Esforço:** Médio (3–5 horas). 4 gráficos a avaliar/refatorar.
- **Dependência:** Issue #390 (base Chart) já concluída.

## Critérios de Aceite

- [ ] `ActivityChart.tsx` e `MonthlyCashFlowChart.tsx` refatorados para usar `Chart` oficial com tokens `--chart-1..5`
- [ ] `HeartRateDistribution.tsx` e `PaceDistribution.tsx` avaliados (mantidos ou migrados)
- [ ] Temas claro/escuro funcionando via CSS variables
- [ ] Nenhuma tela de aplicação alterada (`/treinos`, `/atividades`, `/admin/carteira`)
- [ ] `npx tsc --noEmit` → 0 erros
- [ ] `yarn lint` → 0 erros
- [ ] `yarn test` → todos os testes Vitest passando
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros
