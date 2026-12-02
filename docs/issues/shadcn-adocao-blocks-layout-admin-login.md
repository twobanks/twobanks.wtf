# 🧱 Adoção de Blocks Oficiais (Dashboard e Sign-in) para /admin/carteira e /login

## Contexto e Origem na Auditoria Pós-#390

A Issue #390 listou os `Blocks` oficiais do shadcn/ui (https://ui.shadcn.com/blocks) como inspiração de layout, mas nenhum foi adotado. As telas `/login` e `/admin/carteira` continuam com layouts manuais. Este issue documenta e aplica a estrutura inspirada nos Blocks oficiais (Dashboard para carteira, Sign-in para login) sem quebrar o funcionamento atual.

## Arquivos e Componentes Envolvidos

- `src/app/(auth)/login/page.tsx` — layout de login (alvo: padrão Sign-in)
- `src/app/admin/carteira/page.tsx` — dashboard financeiro (alvo: padrão Dashboard)
- `src/app/admin/layout.tsx` — layout admin (referência)
- `src/components/PublicHeader.tsx`, `PublicFooter.tsx`, `PublicShell.tsx` — layout público (referência)
- `src/components/SiteHeader.tsx`, `AppSidebar.tsx`, `AppBreadcrumb.tsx` — componentes admin (referência)

## Escopo Exato da Alteração

- [ ] Avaliar a estrutura do Block oficial "Dashboard" e aplicar padrão de cards de sumário + grid de gráficos/tabelas em `/admin/carteira` (somente layout, sem alterar lógica de dados)
- [ ] Avaliar a estrutura do Block oficial "Sign-in" e aplicar padrão de card centralizado em `/login` (somente layout, sem alterar lógica de autenticação)
- [ ] Manter todos os componentes existentes (`SummaryCards`, `Tabs`, `TransactionsTable`, etc.) nos novos layouts
- [ ] Não alterar rotas, Server Actions ou comportamento de autenticação

## O que Preservar Intencionalmente

- Lógica de autenticação do login (`signIn`, OTP, redirecionamento)
- Dados e Server Actions do dashboard de carteira
- Todos os componentes de tabela, gráfico e formulário já renderizados

## Riscos e Estimativa de Esforço

- **Risco:** Baixo. Mudança apenas de layout (CSS/estrutura), sem tocar lógica de negócio.
- **Esforço:** Pequeno/Médio (2–4 horas). Duas telas, ajuste de classes e estrutura JSX.
- **Complexidade:** Baixa (estética/estrutural).

## Critérios de Aceite

- [ ] `/login` com layout inspirado no Block Sign-in (card centralizado, campos alinhados)
- [ ] `/admin/carteira` com layout inspirado no Block Dashboard (cards de sumário + grid)
- [ ] Nenhuma alteração na lógica de autenticação ou dados do dashboard
- [ ] `npx tsc --noEmit` → 0 erros
- [ ] `yarn lint` → 0 erros
- [ ] `yarn test` → todos os testes Vitest passando
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros
