# Treinos: aba Atividades — reduzir altura das células/dias do calendário

## Resumo
Na tela `/treinos`, aba **Atividades**, manter a largura atual do calendário (`MonthlyStreakWidget`) e diminuir bastante a altura das linhas/dias para deixar o calendário verticalmente mais compacto.

## Contexto e Objetivo
- **O que está sendo solicitado:** reduzir significativamente a altura das células/dias do calendário de atividades realizadas, mantendo a largura (7 colunas) inalterada.
- **Por que importa:** o calendário ocupa muito espaço vertical na aba Atividades; deixá-lo mais compacto melhora o uso da tela e deixa a lista de atividades mais visível.

## Avaliação Atual
- Arquivo `src/components/atividades/MonthlyStreakWidget.tsx`, linhas 199-245: grade do calendário em `grid grid-cols-7 gap-0.5`.
- Cada dia vazio usa `<div className="aspect-[1]" />` (linha 202) e cada botão de dia usa `className="relative aspect-[1] rounded-md ..."` (linha 224) — o `aspect-[1]` torna as células quadradas (altura igual à largura).
- Cabeçalho da grade: `px-4 py-3` (linha 191) e cabeçalho do mês `px-4 py-3` (linha 158).
- O calendário é renderizado na aba Atividades (linha 682 de `AtividadesView.tsx`) com largura `w-full`.

## Pontos de Alteração
- `src/components/atividades/MonthlyStreakWidget.tsx`: substituir `aspect-[1]` das células/dias por uma altura fixa reduzida (ex.: `h-6` / `h-[24px]` ou similar), mantendo `grid-cols-7` e a largura atual das células.
- Ajustar `gap-0.5` e o padding (`py-3`) do container da grade para redução vertical proporcionada.
- Manter legibilidade do número do dia, indicadores de treino (`hasWorkout`), hoje (`isToday`) e tooltip de hover.
- Não alterar a largura/quantidade de colunas do calendário (`grid-cols-7` mantido).

## Critérios de Aceite
- [ ] A largura do calendário é mantida (`grid-cols-7`, `w-full`).
- [ ] A altura das células/dias do calendário é reduzida significativamente (calendário verticalmente mais compacto).
- [ ] Números dos dias, indicadores de treino, hoje e tooltip continuam funcionando.
- [ ] `npx tsc --noEmit` → 0 erros.
- [ ] `yarn lint` → 0 erros.
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros.

## Arquivos Envolvidos
- `src/components/atividades/MonthlyStreakWidget.tsx` (grade e células do calendário)
- `src/components/AtividadesView.tsx` (renderização do calendário na aba Atividades, linha 682)

## Referências
- Site: https://twobanks.wtf
- Branch alvo: `banks`

---

