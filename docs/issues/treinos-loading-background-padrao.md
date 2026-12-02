# Treinos: padronizar cor de fundo nos estados de loading

## Resumo
Padronizar a cor de fundo (`background`) dos estados de loading (`loading.tsx` e skeletons) da rota `/treinos` (e telas relacionadas) para corresponder ao padrão visual atual do sistema.

## Contexto e Objetivo
- **O que está sendo solicitado:** garantir que a cor de fundo usada nos estados de carregamento da tela `/treinos` esteja alinhada ao padrão visual do sistema (tema claro/escuro), evitando contraste indevido ou fundo distinto do restante da aplicação.
- **Por que importa:** um loading com fundo fora do padrão quebra a coesão visual entre as telas públicas e pode causar um "flash" de cor diferente ao alternar entre rotas.

## Avaliação Atual
- Arquivo `src/app/(public)/treinos/loading.tsx`, linha 5:
  ```tsx
  <div className="min-h-screen w-full flex flex-col items-center justify-center bg-surface-1 text-muted-foreground gap-4 p-4">
  ```
  - Usa `bg-surface-1` como fundo do loading.
- Outros loadings públicos repetem `bg-surface-1`: `src/app/(public)/atividades/loading.tsx` e `src/app/(public)/fotos/loading.tsx`.
- O componente `Skeleton` (`src/components/ui/skeleton.tsx`) usa `bg-muted` por padrão; os skeletons do admin (`src/app/admin/carteira/loading.tsx`) usam `bg-surface-1` explícito.
- Não há um token único/documentado para o background de loading das telas públicas.
- Em `src/components/AtividadesView.tsx` há estados de carregamento inline (`opacity-60 pointer-events-none` nas listas de atividades e provas), sem fundo de loading dedicado.

## Pontos de Alteração
- `src/app/(public)/treinos/loading.tsx`: revisar e ajustar a classe de fundo (`bg-surface-1`) para o token de background padrão do sistema (ex.: `bg-background` ou equivalente da paleta de surface), mantendo `text-muted-foreground`, o layout centralizado (`flex-col items-center justify-center`) e o `Loader2`.
- Avaliar os demais estados de loading/skeleton associados à rota `/treinos` (ex.: `opacity-60` nas listas de `AtividadesView.tsx`) para aplicar o mesmo fundo padrão quando houver esqueleto/placeholder dedicado.
- Manter consistência com as demais telas públicas (`/atividades`, `/fotos`).

## Critérios de Aceite
- [ ] O `loading.tsx` de `/treinos` exibe cor de fundo alinhada ao padrão visual do sistema (sem contraste indevido entre temas claro e escuro).
- [ ] Estados de esqueleto/loading da rota usam a mesma cor de fundo padrão.
- [ ] `npx tsc --noEmit` → 0 erros.
- [ ] `yarn lint` → 0 erros.
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros.

## Arquivos Envolvidos
- `src/app/(public)/treinos/loading.tsx`
- `src/app/(public)/atividades/loading.tsx` (referência de consistência)
- `src/app/(public)/fotos/loading.tsx` (referência de consistência)
- `src/components/ui/skeleton.tsx` (componente base de skeleton)
- `src/components/AtividadesView.tsx` (estados de carregamento inline)

## Referências
- Site: https://twobanks.wtf
- Branch alvo: `banks`

---

