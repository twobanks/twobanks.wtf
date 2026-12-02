# Treinos: aba Equipamentos — apenas COROS APEX Pro como ATIVO, sem quilometragem

## Resumo
Na tela `/treinos`, aba **Equipamentos**, deixar somente o **COROS APEX Pro** marcado como **ATIVO** (relógio utilizado), sem exigir/exibir quilometragem acumulada para ele.

## Contexto e Objetivo
- **O que está sendo solicitado:** ajustar dados e exibição da aba Equipamentos para que apenas o relógio "COROS APEX Pro" esteja ativo, e o campo de quilometragem acumulada não seja exigido nem exibido para um relógio ativo.
- **Por que importa:** o relógio usado (COROS APEX Pro) não acumula quilometragem relevante da mesma forma que tênis/bicicleta, e deve ser o único equipamento ativo na lista.

## Avaliação Atual
- Arquivo `src/components/AtividadesView.tsx`:
  - Linha 375: `const activeGear = gearItems.filter((g) => g.status === "active");` — os ativos são filtrados por `status = "active"`.
  - Linha 876: `ATIVO ({activeGear.length})` — badge de contagem dos ativos.
- Arquivo `src/components/AtividadesView.tsx`, função `GearTabsSection` (linhas 919-928): cada item exibe quilometragem independentemente da categoria:
  ```tsx
  <div className="text-right hidden sm:block">
    <p className="text-sm font-bold tabular-nums text-foreground">{formatDistanceKm(item.distanceKm)}</p>
    <p className="text-[10px] text-subtle-foreground">km acumulados</p>
  </div>
  ```
- Arquivo `src/actions/gear.ts`: `toggleGearStatus` alterna `active` ↔ `retired`; `upsertGear` permite criar/atualizar com `status` e `distanceKm`.
- Arquivo `src/db/schema.ts`: tabela `gear` tem `category` (`watch`/`shoe`/`bike`), `status` (`active`/`retired`) e `distanceKm` (numeric).
- Os dados vêm de sincronização com Strava (`src/lib/strava.ts`, `fetchAndSaveAllGearDetails`) e/ou cadastro manual via `upsertGear`.

## Pontos de Alteração
- **Dados (banco):** garantir que, entre os equipamentos cadastrados/sincronizados, apenas o item "COROS APEX Pro" (categoria `watch`) tenha `status = "active"`; os demais devem ser `status = "retired"` (via `toggleGearStatus` / `upsertGear` ou correção direta de dados).
- `src/components/AtividadesView.tsx`, `GearTabsSection`: para o equipamento ativo quando for categoria `watch` (relógio), não exibir o campo de quilometragem acumulada (ocultar `formatDistanceKm` + "km acumulados" para relógios ativos).
- `src/actions/gear.ts` (`upsertGear`): não exigir `distanceKm` obrigatório para relógio ativo (o campo continua opcional).
- Manter a exibição de km para tênis (`shoe`) e bicicleta (`bike`) quando aplicável.

## Critérios de Aceite
- [ ] Apenas o equipamento "COROS APEX Pro" (categoria `watch`) tem `status = "active"` na aba Equipamentos.
- [ ] Todos os outros equipamentos exibidos estão com `status = "retired"`.
- [ ] O relógio ativo (COROS APEX Pro) não exibe quilometragem acumulada ("km acumulados").
- [ ] Tênis e bicicletas continuam exibindo km acumulados quando aplicável.
- [ ] `npx tsc --noEmit` → 0 erros.
- [ ] `yarn lint` → 0 erros.
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros.

## Arquivos Envolvidos
- `src/components/AtividadesView.tsx` (`activeGear`, `GearTabsSection`, exibição de km)
- `src/actions/gear.ts` (`toggleGearStatus`, `upsertGear`)
- `src/db/schema.ts` (tabela `gear`: `category`, `status`, `distanceKm`)
- `src/lib/strava.ts` (`fetchAndSaveAllGearDetails`, sincronização)

## Referências
- Site: https://twobanks.wtf
- Branch alvo: `banks`

---

