# Dock: avatar twobanks deve navegar para a página inicial (/)

## Resumo
O avatar `/twobanks.webp` exibido no componente de navegação inferior (`FloatingDock`) deve funcionar como um link que leva o usuário para a rota inicial (`/`), com acessibilidade adequada (`aria-label`/`title`).

## Contexto e Objetivo
- **O que está sendo solicitado:** tornar o avatar do `FloatingDock` clicável, navegando para `/` ao ser clicado.
- **Por que importa:** o avatar é o elemento de marca principal do dock e hoje não tem comportamento de navegação, deixando de oferecer um atalho esperado para a página inicial. Além disso, falta acessibilidade (`aria-label`/`title`) no elemento.

## Avaliação Atual
- Arquivo `src/components/FloatingDock.tsx`, linhas 78-85: o avatar é renderizado como um `div` contendo apenas uma ``:
  ```tsx
  <div className="flex items-center justify-center w-12 h-12 shrink-0 rounded-full">
    <img
      src="/twobanks.webp"
      alt="twobanks"
      className="w-10 h-10 rounded-full object-contain p-0.5 image-rendering-auto shrink-0"
    />
  </div>
  ```
- Não há `<Link>` envolvendo o avatar, portanto não há `href` de navegação.
- Existe apenas `alt="twobanks"` na imagem; não há `aria-label` nem `title` descritivo da ação de navegação.
- Os demais itens do dock já usam `next/link` com `aria-label` e `title` (ex.: linhas 94-106 e 117-129 do mesmo arquivo).

## Pontos de Alteração
- `src/components/FloatingDock.tsx`:
  - Envolver o avatar (container `w-12 h-12 rounded-full` e a ``) em um `<Link href="/">` (ou `href={ROUTES.PUBLIC.ROOT}` de `src/lib/routes.ts`).
  - Adicionar `aria-label="Página inicial"` e `title="Ir para a página inicial"` ao link/avatar.
  - Manter `alt="twobanks"` na imagem (ou `alt=""` se o link conter o label acessível).
  - Preservar a estilização atual (`w-10 h-10 rounded-full object-contain p-0.5 image-rendering-auto shrink-0` e container `w-12 h-12 rounded-full`).
  - Não alterar o comportamento dos demais itens do dock (links, botão de tema, itens de autenticação/admin).

## Critérios de Aceite
- [ ] Clicar no avatar `/twobanks.webp` no `FloatingDock` navega para a rota `/`.
- [ ] O link do avatar possui `aria-label` e/ou `title` descritivo da navegação para a página inicial.
- [ ] `npx tsc --noEmit` → 0 erros.
- [ ] `yarn lint` → 0 erros.
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros.

## Arquivos Envolvidos
- `src/components/FloatingDock.tsx` (avatar e navegação do dock)
- `src/lib/routes.ts` (`ROUTES.PUBLIC.ROOT = "/"`)

## Referências
- Site: https://twobanks.wtf
- Branch alvo: `banks`

---

