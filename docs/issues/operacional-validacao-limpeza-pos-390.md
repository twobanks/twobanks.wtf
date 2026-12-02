# 🛠️ Validação e Limpeza Operacional Pós-Issues #376–#390

## Contexto e Origem na Auditoria Pós-#390

As issues #376 a #390 entregaram a base de componentes shadcn/ui (`base-nova` / `@base-ui/react`): skill instalada, 19 componentes do Lote 1, 12 do Lote 2, 8 do Lote 3, componente `Field` + RHF/Zod, `DataTable` + TanStack Table, componente `Chart` + `recharts`, e documentação de mapeamento/plano para formulários, tabelas, gráficos e Blocks. Este issue cobre as pendências operacionais que restam após essa base: confirmação de que nenhum código de aplicação foi quebrado, verificação de avisos de lint/estrutura, e organização dos planos de migração já gerados.

## Arquivos e Componentes Envolvidos

- `src/app/` — rotas e páginas (auditar que nada foi alterado indevidamente)
- `src/components/` — componentes de aplicação (auditar consistência com `base-nova`)
- `src/components/ui/` — componentes de UI criados (auditar consistência)
- `docs/formularios-rhf-migracao.md`, `docs/tabelas-datatable-migracao.md`, `docs/graficos-charts-migracao.md` — planos de migração (a consolidar)
- `docs/issues/` — issues locais (a manter alinhadas com o GitHub)

## Escopo Exato da Alteração

- [ ] Executar `npx tsc --noEmit`, `yarn lint`, `yarn test`, `yarn build` e confirmar 0 erros (validação de regressão pós-#376–#390)
- [ ] Revisar avisos de lint pré-existentes (6 warnings em `login/page.tsx`, `AtividadesView.tsx`, `FloatingDock.tsx`, `StravaMap.tsx`, `GameCard.tsx`, `TripMap.tsx`) — confirmar que são pré-existentes e não introduzidos pelas issues recentes
- [ ] Consolidar os 3 planos de migração (`formularios-rhf-migracao.md`, `tabelas-datatable-migracao.md`, `graficos-charts-migracao.md`) em um único plano mestre ou manter alinhados, sem duplicar informações
- [ ] Verificar que `package.json` não contém dependências órfãs introduzidas pelas issues recentes
- [ ] Confirmar `git status` limpo (apenas `docs/issues/` e `docs/` dos planos, nenhum código de aplicação alterado)

## O que Preservar Intencionalmente

- Todo o código de aplicação existente (não há alteração de funcionalidade nesta issue)
- Dependências já instaladas (`react-hook-form`, `@hookform/resolvers`, `@tanstack/react-table`, `recharts`, etc.)
- Planos de migração já gerados (apenas consolidar/documentar)

## Riscos e Estimativa de Esforço

- **Risco:** Baixo. É uma validação e documentação, sem alteração de comportamento.
- **Esforço:** Pequeno (1–2 horas). Execução de comandos de validação e revisão de documentos.

## Critérios de Aceite

- [ ] `npx tsc --noEmit` → 0 erros
- [ ] `yarn lint` → 0 erros (ou apenas warnings pré-existentes documentados)
- [ ] `yarn test` → todos os testes Vitest passando
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros
- [ ] `git status` limpo (apenas arquivos de `docs/` alterados/adicionados)
- [ ] Planos de migração consolidados e alinhados com as novas issues criadas
