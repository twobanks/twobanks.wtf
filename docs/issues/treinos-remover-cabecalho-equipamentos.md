# Treinos: remover título "Equipamentos 23" da aba Equipamentos

## Resumo
Na tela `/treinos`, aba **Equipamentos**, remover o título `"Equipamentos 23"` (cabeçalho equivalente que exibe o nome da seção mais a contagem de itens).

## Contexto e Objetivo
- **O que está sendo solicitado:** eliminar o cabeçalho da aba Equipamentos que renderiza "Equipamentos" seguido da quantidade (ex.: "Equipamentos 23").
- **Por que importa:** o título é redundante — a aba já está rotulada como "Equipamentos" na navegação de seções — e a contagem agregada (`{gearItems.length}`) não adiciona informação útil no cabeçalho da aba.

## Avaliação Atual
- Arquivo `src/components/AtividadesView.tsx`, linhas 760-780: a aba `equipamentos` renderiza um cabeçalho com título + badge:
  ```tsx
  <div className="flex items-center justify-between">
    <h2 className="text-base font-semibold tracking-tight text-foreground">Equipamentos</h2>
    <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-surface-2 text-subtle-foreground tabular-nums">
      {gearItems.length}
    </span>
  </div>
  ```
  → renderiza visualmente "Equipamentos 23" (título + contagem de todos os itens).
- Arquivo `src/components/AtividadesView.tsx`, função `GearTabsSection` (linhas 829-936): também renderiza `<h3>Equipamentos</h3>` (linha 862) dentro da seção de equipamentos, criando título duplicado.
- O cabeçalho da aba é redundante com a própria aba já estar rotulada como "Equipamentos" na barra de seções (linha 440: `{ key: "equipamentos", label: "Equipamentos", ... }`).

## Pontos de Alteração
- `src/components/AtividadesView.tsx`: remover o cabeçalho `<h2>Equipamentos</h2> + badge {gearItems.length}` da aba equipamentos (linhas 762-769).
- Avaliar remoção do `<h3>Equipamentos</h3>` dentro de `GearTabsSection` (linha 862) para evitar título duplicado, mantendo apenas as abas ATIVO/APOSENTADO e a lista de itens.
- Manter o contador de itens nas abas ATIVO/APOSENTADO (já existente: `ATIVO ({activeGear.length})` e `APOSENTADO ({retiredGear.length})`, linhas 876 e 888).
- Não remover dados nem a funcionalidade de listagem/troca de abas dos equipamentos.

## Critérios de Aceite
- [ ] A aba **Equipamentos** não exibe mais o título/cabeçalho "Equipamentos <n>".
- [ ] Não há título duplicado "Equipamentos" dentro de `GearTabsSection`.
- [ ] As abas ATIVO/APOSENTADO e a listagem de equipamentos continuam funcionando.
- [ ] `npx tsc --noEmit` → 0 erros.
- [ ] `yarn lint` → 0 erros.
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros.

## Arquivos Envolvidos
- `src/components/AtividadesView.tsx` (cabeçalho da aba equipamentos e `GearTabsSection`)

## Referências
- Site: https://twobanks.wtf
- Branch alvo: `banks`

---

