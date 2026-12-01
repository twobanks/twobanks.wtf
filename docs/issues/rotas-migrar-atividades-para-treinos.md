# Rotas: migrar /atividades para /treinos com redirecionamento da URL antiga

## Resumo
Migrar a rota e todas as referências de `/atividades` para `/treinos`, atualizando links, navegação, metadados e redirecionamentos para não quebrar acessos antigos.

## Contexto técnico / estado atual
- Rota atual: `src/app/(public)/atividades/page.tsx` (com `loading.tsx`). Pasta `src/app/(public)/treinos/` existe mas está **vazia** (sem `page.tsx`).
- Referências a `/atividades` encontradas no código:
  - `src/lib/routes.ts` (linha 12): `ATIVIDADES: "/atividades"`
  - `src/app/sitemap.ts` (linha 10): `"/atividades"`
  - `src/components/AppBreadcrumb.tsx` (linha 27): `"/atividades": "Atividades"`
  - `src/components/PublicFooter.tsx` (linha 20): `{ href: "/atividades", label: "Atividades" }`
  - `src/components/PublicHeader.tsx` (linha 16): `"/atividades": { title: "atividades" }`
  - `src/components/AtividadesFilters.tsx` (linhas 34, 39): `router.push("/atividades...")`
  - `src/components/AtividadesFooter.tsx` (linhas 56, 73, 78): `"/atividades"`
  - `src/actions/atividades.ts` e pasta `src/components/atividades/`
  - `README.md` (checklist de release, linhas 134-137)
- O README já prevê esta migration (release checklist exige zero referências a `/atividades` e `/treinos` fora do lugar correto).

## Requisitos
1. Mapear todas as ocorrências de `/atividades` no código (rotas em `src/app/`, links em header/footer/sidebar/cards, actions, testes e textos).
2. Criar/mover a página para `/treinos`: `src/app/(public)/treinos/page.tsx` (e `loading.tsx` se aplicável), renderizando os dados de treinos/atividades via `AtividadesView`.
3. Configurar redirect de `/atividades` para `/treinos` (`307`/`308` ou `redirect()`) para quem acessar a URL antiga diretamente, preservando query strings quando relevante.
4. Atualizar labels/rotas na navegação (`PublicFooter`, `PublicHeader`, `AppBreadcrumb`), mapa de rotas (`routes.ts`), sitemap, filtros (`AtividadesFilters`, `AtividadesFooter`) e barra flutuante/menu.
5. Atualizar metadados (`title`, `openGraph.url`) da nova rota `/treinos`.

## Critérios de aceitação
- [ ] `/treinos` funcional renderizando os dados de treinos/atividades.
- [ ] `/atividades` redirecionando para `/treinos` sem links quebrados (query strings preservadas quando aplicável).
- [ ] Nenhuma referência órfã a `/atividades` restante no código (exceto histórico do git / docs de issue).
- [ ] `npx tsc --noEmit` → 0 erros
- [ ] `yarn lint` → 0 erros
- [ ] `yarn test` → todos os testes Vitest passando
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros

## Arquivos envolvidos
- `src/app/(public)/atividades/page.tsx` → mover para `src/app/(public)/treinos/page.tsx`
- `src/app/(public)/atividades/loading.tsx` → mover/duplicar para treinos
- `src/lib/routes.ts`
- `src/app/sitemap.ts`
- `src/components/AppBreadcrumb.tsx`
- `src/components/PublicFooter.tsx`
- `src/components/PublicHeader.tsx`
- `src/components/AtividadesFilters.tsx`
- `src/components/AtividadesFooter.tsx`
- `src/actions/atividades.ts`
- `README.md` (checklist de release)

## Referências
- Site: https://twobanks.wtf
- README: Checklist de Release (pré-go-live v1) — "Ausência de rotas legadas"
- Issue relacionada: #4 (reorganizar abas de `/treinos`)
- Branch alvo: `banks`