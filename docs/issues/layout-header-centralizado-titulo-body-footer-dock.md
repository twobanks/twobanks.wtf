# Layout: header centralizado, título no body da tela e menu flutuante fixo no footer (estilo brrranding.com)

## Resumo
Reestruturar o layout global de navegação pública para ter:
- **header centralizado** (elementos alinhados ao centro, em vez de logo à esquerda e título à direita);
- **título principal renderizado no body da página** (`<h1>` no topo do conteúdo principal), deixando de ficar fixo/embutido no header;
- **menu/barra flutuante fixa na parte inferior da tela (footer dock)** inspirado em `brrranding.com`: barra compacta na base com opções de navegação/atalhos e menu/popover que se expande para cima, mantendo o footer de links/colunas.

## Contexto técnico / estado atual
- `src/components/PublicHeader.tsx`: header `fixed top-0` com `max-w-5xl mx-auto`, logo à esquerda e `<h1>` com o título da página à direita (bloco `justify-end`). `ROUTE_META` mapeia título/cor por rota (inclui `/atividades`).
- `src/components/PublicShell.tsx`: shell público que renderiza `PublicHeader` + `<main>` + `PublicFooter`. O `<main>` já usa `pb-24 pt-38 sm:pt-46` para não colidir com header/footer fixos.
- `src/components/PublicFooter.tsx`: já é um dock fixo (`fixed bottom-0`) com menu estilo polvo (abre ícones/links), `PUBLIC_NAV_ITEMS` inclui `/atividades`.
- `src/components/AppSidebar.tsx`: sidebar admin (não afeta layout público, listado para inspeção).
- Layouts: `src/app/(public)/layout.tsx` (público), `src/app/layout.tsx` (raiz).

## Requisitos
1. Centralizar os elementos do `PublicHeader` (logo e navegação/título alinhados ao centro), preservando o design system (cores, tipografia, `z-50`, `border-b`).
2. Remover o título da página do header: o `<h1>` (título da tela) deve passar a ser renderizado no topo do `body` / conteúdo principal de cada página pública (ex.: Sobre, Atividades/Treinos, Viagens, Fotos, Games), mantendo o `pageTitle` via `PublicShell` quando aplicável.
3. Revisar as opções de menu do footer dock (`PUBLIC_NAV_ITEMS`) e manter a barra flutuante fixa no rodapé com navegação rápida e menu/popover que se expande para cima (estilo `brrranding.com`), respeitando o estado de rota ativa (`twobanks.wtf`).
4. Garantir responsividade mobile e desktop; a barra fixa não deve cobrir o conteúdo final da página — adicionar/ajustar `pb-*` no container principal (`PublicShell`/`main`).
5. Manter o footer de links/colunas existente.

## Critérios de aceitação
- [ ] Header centralizado e sem o título da página preso nele; cada tela pública exibe seu `<h1>` no `body` / conteúdo principal.
- [ ] Menu/barra flutuante fixa no footer funcionando com opções de navegação atualizadas, popover abrindo para cima e sem sobrepor o conteúdo ao final da rolagem.
- [ ] `npx tsc --noEmit` → 0 erros
- [ ] `yarn lint` → 0 erros
- [ ] `yarn test` → todos os testes Vitest passando
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros

## Arquivos envolvidos
- `src/components/PublicHeader.tsx`
- `src/components/PublicFooter.tsx`
- `src/components/PublicShell.tsx`
- `src/components/AppSidebar.tsx` (inspeção)
- `src/app/(public)/layout.tsx`
- Páginas públicas: `src/app/(public)/sobre/page.tsx`, `src/app/(public)/atividades/page.tsx`, etc.

## Referências
- Referência visual: https://brrranding.com
- Site: https://twobanks.wtf
- Branch alvo: `banks`