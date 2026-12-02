# Treinos: adicionar link de acesso à atividade em MAIOR PEDAL e MAIOR CORRIDA

## Resumo
Na tela `/treinos`, aba **Informações**, adicionar link de acesso direto para a respectiva atividade nas seções/cards **MAIOR PEDAL** e **MAIOR CORRIDA**.

## Contexto e Objetivo
- **O que está sendo solicitado:** tornar os blocos de recordes "Maior pedal" e "Maior corrida" clicáveis, direcionando para a atividade correspondente (Strava).
- **Por que importa:** hoje o usuário vê o valor da maior distância por modalidade, mas não tem acesso rápido à própria atividade, exigindo busca manual na lista de treinos.

## Avaliação Atual
- Arquivo `src/components/AtividadesView.tsx`, linhas 556-574: os blocos "Maior pedal" e "Maior corrida" exibem apenas texto dentro de `<div>` sem link:
  ```tsx
  <div>
    <p className="text-[11px] uppercase tracking-wider text-subtle-foreground">Maior pedal</p>
    <p className="mt-0.5 font-bold text-foreground">{formatKm(bikeData.maxMeters)}</p>
  </div>
  ```
  (idem para "Maior corrida" com `runData.maxMeters`).
- Arquivo `src/app/(public)/treinos/page.tsx`, função `getModalityDataset` (linhas 44-86): retorna apenas `totalMeters`, `maxMeters` e `metersByYear` — não retorna o ID/URL da atividade de maior distância.
- As atividades individuais já linkam para `https://www.strava.com/activities/{id}` (linha 698 de `AtividadesView.tsx`).
- Não há dado do `stravaUrl`/`id` da atividade máxima disponível nos blocos de recordes.

## Pontos de Alteração
- `src/app/(public)/treinos/page.tsx`: estender `getModalityDataset` (ou criar query auxiliar) para retornar também a atividade de maior distância (`id`, `name`, `stravaUrl`) por modalidade (bike e run), possivelmente via `src/actions/atividades.ts` (consulta a `stravaWorkouts` ordenada por `distance` desc, limit 1).
- `src/components/AtividadesView.tsx`: envolver os valores "Maior pedal" e "Maior corrida" em `<Link href={stravaUrl} target="_blank" rel="noopener noreferrer">` (ou link interno `/treinos` filtrado pela atividade), com `aria-label` descritivo.
- Manter a exibição do valor em km e o estilo visual atual dos blocos de recordes (separador vertical, títulos, etc.).

## Critérios de Aceite
- [ ] O bloco "MAIOR PEDAL" exibe link clicável para a respectiva atividade (Strava).
- [ ] O bloco "MAIOR CORRIDA" exibe link clicável para a respectiva atividade (Strava).
- [ ] Link abre em nova aba com `rel="noopener noreferrer"` e `aria-label` descritivo.
- [ ] `npx tsc --noEmit` → 0 erros.
- [ ] `yarn lint` → 0 erros.
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros.

## Arquivos Envolvidos
- `src/components/AtividadesView.tsx` (blocos "Maior pedal" / "Maior corrida", linhas 556-574)
- `src/app/(public)/treinos/page.tsx` (`getModalityDataset`, linhas 44-86)
- `src/actions/atividades.ts` (consulta de atividades, se necessário)

## Referências
- Site: https://twobanks.wtf
- Branch alvo: `banks`

---

