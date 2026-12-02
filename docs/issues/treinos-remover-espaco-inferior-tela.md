# Treinos: remover espaço sobrando na parte inferior da tela /treinos

## Resumo
Investigar e remover o excesso de espaçamento branco/vazio na parte inferior do conteúdo da página `/treinos`, preservando apenas o respiro necessário para o dock fixo inferior (`FloatingDock`).

## Contexto e Objetivo
- **O que está sendo solicitado:** eliminar o espaço branco excedente na base da tela `/treinos`, mantendo apenas a margem/padding necessária para que o conteúdo final não fique colado ou coberto pelo `FloatingDock` fixo.
- **Por que importa:** o espaço sobrando prejudica a percepção de fechamento da tela e deixa a base da página com área vazia desnecessária acima do dock flutuante.

## Avaliação Atual
- Arquivo `src/app/(public)/treinos/page.tsx`, linha 111: container raiz da página:
  ```tsx
  <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-16 space-y-8">
  ```
  - Possui `pb-16` (padding-bottom de 64px) e `space-y-8`.
- Arquivo `src/components/AtividadesView.tsx`, linha 539: `<main>` da view:
  ```tsx
  <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
  ```
  - Padding vertical `py-8 sm:py-10` e `space-y-6` entre seções.
- Cada seção de aba usa `scroll-mt-48` (linhas 670 e 761 de `AtividadesView.tsx`) devido ao offset do header/abas sticky.
- Arquivo `src/components/FloatingDock.tsx`, linha 74: o dock é fixo na base (`fixed bottom-4 inset-x-0 z-50`), com altura mínima `min-h-[60px]`.
- O `pb-16` do container da página pode estar criando espaço branco abaixo do conteúdo antes do dock fixo.

## Pontos de Alteração
- `src/app/(public)/treinos/page.tsx`: revisar o `pb-16` do container raiz (linha 111), reduzindo ou removendo o excesso, mantendo espaço suficiente para não colidir com o `FloatingDock` (`fixed bottom-4`).
- `src/components/AtividadesView.tsx`: avaliar `py-8 sm:py-10` do `<main>` (linha 539) e o `space-y-6` das seções para evitar espaço vazio abaixo do último conteúdo.
- Verificar se o espaçamento final respeita a altura do dock (`~60px` + margem `bottom-4`) sem deixar branco excedente, em temas claro e escuro.

## Critérios de Aceite
- [ ] A parte inferior da tela `/treinos` não exibe espaço branco excedente abaixo do conteúdo.
- [ ] O conteúdo final não fica colado nem coberto pelo `FloatingDock` fixo (respira necessário preservado).
- [ ] Comportamento consistente em temas claro e escuro.
- [ ] `npx tsc --noEmit` → 0 erros.
- [ ] `yarn lint` → 0 erros.
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros.

## Arquivos Envolvidos
- `src/app/(public)/treinos/page.tsx`
- `src/components/AtividadesView.tsx`
- `src/components/FloatingDock.tsx`

## Referências
- Site: https://twobanks.wtf
- Branch alvo: `banks`

---

