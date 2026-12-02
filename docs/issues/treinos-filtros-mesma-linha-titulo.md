# Treinos: alinhar título "Treinos" e filtros (todos, bike, corrida, ano) na mesma linha

## Resumo
Na tela `/treinos`, alinhar o título principal (`Treinos`) e os controles de filtro/tipo (`todos`, `bike`, `corrida`, `ano`) na mesma linha horizontal, com `justify-between` (`space-between`), mantendo boa responsividade.

## Contexto e Objetivo
- **O que está sendo solicitado:** dispor o `<h1>Treinos</h1>` e os controles de filtro (modalidade `todas`/`bike`/`corrida` e seletor de ano) em uma única linha, distribuídos com `space-between`/`justify-between`.
- **Por que importa:** hoje o título fica em uma linha e os filtros ficam dentro da barra de abas sticky abaixo, o que ocupa mais espaço vertical e não aproveita a largura da tela para colocar título e controles no mesmo nível.

## Avaliação Atual
- Arquivo `src/app/(public)/treinos/page.tsx`, linha 112: o `<h1>Treinos</h1>` é renderizado acima do `<AtividadesView>`, em linha separada:
  ```tsx
  <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground mb-8">
    Treinos
  </h1>
  <AtividadesView ... />
  ```
- Arquivo `src/components/AtividadesView.tsx`, linhas 478-536: os filtros (`UnifiedFiltersBar`) ficam dentro da barra sticky de seções/abas, alinhados à direita (`justify-end`, linha 526), não no mesmo nível do `<h1>` da página.
- O `UnifiedFiltersBar` (linhas 160-251) agrupa a modalidade (`todas`/`bike`/`corrida`) e o ano (`select`), mas está acoplado à barra de abas, não ao título da página.
- Não há uso de `justify-between` / `space-between` entre o `<h1>` da página e os filtros.

## Pontos de Alteração
- `src/app/(public)/treinos/page.tsx`: reestruturar o `<h1>Treinos</h1>` para compartilhar a mesma linha com os controles de filtro.
- `src/components/AtividadesView.tsx`: expor ou reposicionar o `UnifiedFiltersBar` (modalidade + ano) para render na mesma linha que o título da página, usando `flex justify-between` / `space-between`.
- Manter responsividade: em telas menores, permitir empilhamento (`flex-col`) ou filtros acessíveis abaixo do título, sem quebrar o layout.
- Manter o funcionamento dos filtros (`onModalityChange`, `onYearChange`, `selectedYear`, `modality`).

## Critérios de Aceite
- [ ] O título `Treinos` e os controles de filtro (`todos`, `bike`, `corrida`, `ano`) ficam na mesma linha horizontal.
- [ ] A linha usa `justify-between` (`space-between`) entre o título e os filtros.
- [ ] Responsividade preservada (empilhamento em telas pequenas sem quebra de layout).
- [ ] Os filtros continuam funcionando (mudança de modalidade e ano recarrega os dados).
- [ ] `npx tsc --noEmit` → 0 erros.
- [ ] `yarn lint` → 0 erros.
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros.

## Arquivos Envolvidos
- `src/app/(public)/treinos/page.tsx`
- `src/components/AtividadesView.tsx` (`UnifiedFiltersBar`, `handleModalityChange`, `handleYearChange`)

## Referências
- Site: https://twobanks.wtf
- Branch alvo: `banks`

---

