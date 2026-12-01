# Treinos: reorganizar abas — Informações em 100% width, nova aba Equipamentos, calendário na aba Atividades

## Resumo
Reorganizar a estrutura interna de `/treinos` (tela de atividades/treinos) para que:
- A aba **INFORMAÇÕES** exiba **Distância total acumulada** e **Resumo de 2026** cada um ocupando `100%` da largura (`w-full`).
- **Equipamentos** seja movido para uma nova aba **EQUIPAMENTOS**.
- O **calendário de atividades realizadas** (`MonthlyStreakWidget`) seja movido para a aba **ATIVIDADES**.

## Contexto técnico / estado atual
- Componente principal: `src/components/AtividadesView.tsx`.
- `SectionTab = "informacoes" | "atividades" | "provas"` com abas: Informações (BarChart3), Atividades (List), Provas (Trophy).
- Na aba **INFORMAÇÕES** atual (`activeSection === "informacoes"`):
  - Grade `lg:grid-cols-2` com Distância Total Acumulada + Resumo do Ano lado a lado.
  - **Coluna 1**: `MonthlyStreakWidget` (calendário/streak mensal).
  - **Coluna 2**: `GearTabsSection` (Equipamentos ATIVO/APOSENTADO).
- Na aba **ATIVIDADES**: lista de treinos (`ActivityRowItem`) com paginação, sem calendário.
- Dados: `bikeData`, `runData`, `gearItems` (via `fetchGear`), `allWorkouts` (para calendário).

## Requisitos
1. Inspecionar `AtividadesView.tsx` e subcomponentes (`Distância`, `Resumo de 2026`, `MonthlyStreakWidget`, `GearTabsSection`/Equipamentos).
2. Na aba **INFORMAÇÕES**:
   - Remover **Equipamentos** (`GearTabsSection`).
   - Remover o **calendário de atividades realizadas** (`MonthlyStreakWidget`).
   - Dispor **Distância total acumulada** em bloco/linha de `100%` de largura (`w-full`).
   - Dispor **Resumo de {selectedYear}** logo abaixo, também em `100%` de largura (`w-full`).
3. Criar a aba **EQUIPAMENTOS** e renderizar nela a seção/lista de equipamentos (`GearTabsSection`), preservando a leitura local e regras já existentes (abras ATIVO/APOSENTADO, categorias watch/shoe/bike, km acumulados).
4. Na aba **ATIVIDADES**, incluir o **calendário de atividades realizadas** (`MonthlyStreakWidget`) junto à lista de atividades.
5. Atualizar `sectionTabs` para incluir a nova aba EQUIPAMENTOS e ajustar rótulos se necessário.
6. Manter responsividade, temas claro/escuro e o estado de rota ativa.

## Critérios de aceitação
- [ ] Aba **INFORMAÇÕES** exibe apenas **Distância total acumulada** (100% width) e **Resumo de 2026** (100% width).
- [ ] Aba **EQUIPAMENTOS** exibe os equipamentos fora da aba **INFORMAÇÕES** (abas ATIVO/APOSENTADO preservadas).
- [ ] Aba **ATIVIDADES** exibe o calendário de atividades realizadas junto às atividades.
- [ ] `npx tsc --noEmit` → 0 erros
- [ ] `yarn lint` → 0 erros
- [ ] `yarn test` → todos os testes Vitest passando
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros

## Arquivos envolvidos
- `src/components/AtividadesView.tsx` (principal)
- `src/components/atividades/MonthlyStreakWidget.tsx`
- `src/app/(public)/treinos/page.tsx` (ou `/atividades` até a conclusão da Issue 3)
- `src/actions/atividades.ts` (contexto de dados)
- `src/actions/gear.ts` (contexto de equipamentos)

## Referências
- Site: https://twobanks.wtf
- Issue relacionada: #3 (migração `/atividades` → `/treinos`)
- Branch alvo: `banks`