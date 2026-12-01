# Sobre: ampliar conteúdo da página Sobre (proposta, arquitetura Neon+Drizzle, perfil de Thiago Gonçalves Soares)

## Resumo
Expandir a página **Sobre** (`/sobre`) para apresentar uma visão mais completa do projeto `twobanks.wtf`, da proposta de centralizar dados pessoais em base local/própria (Neon + Drizzle) e do perfil/histórico de projetos e interesses de Thiago Gonçalves Soares.

## Contexto técnico / estado atual
- `src/app/(public)/sobre/page.tsx`: página existente com apresentação curta (nome, cidade, trabalho na Fóton/BNB, hobbies como mountain bike, ultramaratonas, música, Cruzeiro, NBA, Battlefield), links de redes sociais (`SOCIAL_LINKS`) e metadados (`title: "Sobre"`).
- A página é renderizada dentro de `PublicShell` (header + main + footer) e ainda não exibe `<h1>` no body conforme a mudança global de layout prevista na Issue 1.
- Tecnologias do sistema: Next.js 16, React 19, TypeScript, Tailwind CSS v4, Neon Serverless + Drizzle ORM, NextAuth v5.

## Requisitos
1. Inspecionar a rota e componente atual da página **Sobre** (`src/app/(public)/sobre/page.tsx`).
2. Ampliar as seções com informações estruturadas e coerentes com o sistema, tais como:
   - **Propósito do `twobanks.wtf`**: o que é, por que existe, proposta de centralizar dados pessoais em base própria.
   - **Arquitetura de dados**: persistência local/própria com Neon (PostgreSQL serverless) + Drizzle ORM, sincronização sob demanda (Strava, COROS, Spotify, PSN, etc.).
   - **Frentes acompanhadas**: treinos/atividades, jogos, finanças/carteira, fotos, viagens, blog, livros.
   - **Perfil/histórico de Thiago Gonçalves Soares**: trajetória, projetos, interesses e links de referência.
   - Links/referências do projeto (GitHub, Strava, LinkedIn, etc.).
3. Manter o padrão tipográfico, de espaçamento e de containers do sistema (`max-w-5xl mx-auto px-4`, `surface-*`, `text-foreground`, `muted-foreground`, etc.).
4. Incluir o título no `body` conforme a mudança global de layout da Issue 1 (título fora do header).
5. Manter responsividade e temas claro/escuro (`next-themes`).

## Critérios de aceitação
- [ ] Página **Sobre** com conteúdo ampliado, bem estruturado e consistente com o restante do site.
- [ ] Título principal (`<h1>`) renderizado no `body` da página (não no header).
- [ ] `npx tsc --noEmit` → 0 erros
- [ ] `yarn lint` → 0 erros
- [ ] `yarn test` → todos os testes Vitest passando
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros

## Arquivos envolvidos
- `src/app/(public)/sobre/page.tsx`
- `src/components/PublicShell.tsx` (contexto de layout)
- `src/components/PublicHeader.tsx` (contexto de remoção do título do header)

## Referências
- Site: https://twobanks.wtf
- Página atual: `/sobre`
- Issue relacionada: #1 (layout global — título no body)
- Branch alvo: `banks`