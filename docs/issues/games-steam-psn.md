# 🎮 Tela de Games (Steam + PSN) — Biblioteca, Horas e Troféus

## Objetivo & Escopo

Criar a tela pública `/games` que consolide a biblioteca de jogos do usuário nas plataformas **Steam** e **PlayStation Network (PSN)**, exibindo:

- Lista de jogos com título, plataforma, horas jogadas / troféus conquistados, status recente, capa
- Métricas resumidas: total de jogos, tempo total jogado, distribuição por plataforma
- Filtros por plataforma (`Todos`, `Steam`, `PSN`), busca por título
- Cards/lista responsivos, compatíveis com temas claro e escuro (`next-themes`)
- Estado informativo vazio quando credenciais não estiverem configuradas (sem erro fatal)

> Esta tela é de consulta pública (sem sessão), exibindo os dados do proprietário do site (mesmo padrão de `/atividades`).

---

## Passo a Passo da Configuração Manual

### Steam Web API

1. **Obter a Steam Web API Key**
   - Acesse: https://steamcommunity.com/dev/apikey
   - Faça login com sua conta Steam
   - Preencha o domínio do site (ex.: `twobanks.wtf` ou `localhost` para dev)
   - Copie a chave gerada (`STEAM_API_KEY`)

2. **Obter o SteamID64 (STEAM_ID)**
   - Acesse seu perfil: https://steamcommunity.com/id/<seu-nome>/
   - Ou use um conversor como https://steamid.io/ com a URL do perfil
   - O SteamID64 é um número de 17 dígitos (ex.: `76561198000000000`)
   - Defina como `STEAM_ID`

3. **Garantir que o perfil e jogos estejam públicos**
   - No Steam, vá em: Configurações de Privacidade → Detalhes do perfil → **Público**
   - Configurações de Privacidade → Biblioteca de jogos → **Público**
   - Sem isso, a API `GetOwnedGames` não retornará dados

4. **Variáveis de ambiente**
   ```sh
   STEAM_API_KEY=<sua-chave-da-steam>
   STEAM_ID=<seu-steamid64-de-17-digitos>
   ```

### PlayStation Network (PSN)

A PSN não oferece uma API pública oficial e documentada para consumo direto sem OAuth. O fluxo abaixo documenta a obtenção manual do token:

1. **Obter o token NPSSO**
   - Faça login em https://my.playstation.com/ (ou na conta PlayStation)
   - Abra as ferramentas de desenvolvedor do navegador (F12 → Rede/Network)
   - Faça qualquer requisição autenticada e procure o cookie `npsso`
   - Copie o valor do cookie (`NPSSO_TOKEN`)

2. **Obter o onlineId / accountId**
   - Após autenticado, o perfil exibe o `onlineId` (nome público)
   - O `accountId` pode ser obtido via APIs internas da PSN após troca do `npsso` por `access_token`
   - Defina `PSN_ACCOUNT_ID` ou `PSN_ONLINE_ID`

3. **Renovação periódica do NPSSO**
   - O token `npsso` **expira** (geralmente em poucas horas/dias)
   - Quando expirar, a sincronização falhará com erro 401/403
   - **Renove manualmente** o cookie `npsso` repetindo o passo 1

4. **Variáveis de ambiente**
   ```sh

### Variáveis de Ambiente & Segurança

Adicione ao `.env.local` (e ao painel da Vercel em Preview/Produção):

```sh
STEAM_API_KEY=""
STEAM_ID=""
PSN_NPSSO_TOKEN=""
PSN_ACCOUNT_ID=""
```

- Nunca comitar valores reais no repositório
- Use placeholders vazios no `.env.example`
- Para testar localmente: `cp .env.example .env.local` e preencha com seus valores
- Para disparar a sincronização: acesse `/api/sync-games` (autenticado) ou use a server action `syncGamesAction()`

---
   PSN_NPSSO_TOKEN=<token-npsso-obtido-manualmente>
   PSN_ACCOUNT_ID=<seu-account-id-da-psn>
   ```

> **Importante:** Não existe fluxo OAuth oficial suportado para automação contínua da PSN sem o token NPSSO. A renovação é manual e periódica.

## Modelo de Dados

### Tabela `games`

| Campo | Tipo | Observações |
|-------|------|-------------|
| `id` | text PK | UUID ou `platform:externalId` |
| `platform` | text | `'steam' \| 'psn'` |
| `externalId` | text | ID da app no Steam / NPTitleId no PSN |
| `title` | text | Nome do jogo |
| `playtimeMinutes` | integer | Minutos jogados (Steam: `playtime_forever`) |
| `trophiesEarned` | integer | Troféus conquistados (PSN) |
| `trophiesTotal` | integer | Troféus totais (PSN) |
| `lastPlayedAt` | timestamp | Última vez jogado |
| `coverUrl` | text | URL da capa do jogo |
| `genre` | text | Gênero (quando disponível) |
| `userId` | text FK | Usuário proprietário |
| `rawPayload` | jsonb | Payload bruto da API para auditoria |
| `createdAt` | timestamp | Data de criação |
| `updatedAt` | timestamp | Data de atualização |

### Tabela `game_sync_state`

| Campo | Tipo | Observações |
|-------|------|-------------|
| `id` | serial PK | |
| `platform` | text | `'steam' \| 'psn'` |
| `status` | text | `'ok' \| 'error' \| 'missing_credentials'` |
| `message` | text | Última mensagem de status |
| `syncedAt` | timestamp | Data da última sincronização |
| `updatedAt` | timestamp | |

## Endpoints & Ações

| Ação/Endpoint | Método | Descrição |
|--------------|--------|-----------|
| `syncGamesAction()` | Server Action | Sincroniza Steam e PSN, grava no banco, revalida `/games` |
| `GET /api/sync-games` | API Route | Sincronização autenticada (mesma lógica da action) |
| Leitura de jogos | Server Action / DB | Busca jogos por usuário com filtros de plataforma e busca |

## Tratamento de Falhas

- **Credenciais ausentes:** exibe Empty State informativo ("Configure STEAM_API_KEY/STEAM_ID ou PSN_NPSSO_TOKEN para ver seus jogos") sem quebrar a página
- **Rate limit (429):** retry com backoff exponencial (reutiliza `fetchWithRetry` existente)
- **Token PSN expirado (401/403):** grava `game_sync_state` com status `error` e mensagem orientando renovação do NPSSO
- **Falha de rede:** erro capturado, página continua renderizando com dados em cache (se houver)

## Critérios de Aceite

- [ ] Issue criada em `docs/issues/games-steam-psn.md` e aberta no GitHub
- [ ] Passo a passo manual de Steam e PSN documentado na issue
- [ ] Tabela `games` e `game_sync_state` criadas no schema + migração Drizzle
- [ ] Serviço Steam (`GetOwnedGames`, `GetRecentlyPlayedGames`) implementado em `src/lib/steam.ts`
- [ ] Serviço PSN (autenticação via NPSSO, busca de títulos/troféus) implementado em `src/lib/psn.ts`
- [ ] Server action `syncGamesAction()` e rota `/api/sync-games` implementadas
- [ ] Página pública `/games` criada com métricas, filtros e busca
- [ ] Estado vazio informativo quando credenciais ausentes (sem erro fatal)
- [ ] Layout responsivo, temas claro e escuro, coerente com design system
- [ ] Rotas registradas em `src/lib/routes.ts`
- [ ] `yarn lint` → 0 erros
- [ ] `npx tsc --noEmit` → 0 erros
- [ ] `yarn test` → todos passando
- [ ] `yarn build` → 0 erros

## Arquivos Envolvidos (previstos)

- `docs/issues/games-steam-psn.md` — esta issue
- `.env.example` — variáveis `STEAM_*` e `PSN_*`
- `src/db/schema.ts` — tabelas `games`, `game_sync_state`
- `src/lib/steam.ts` — cliente Steam Web API
- `src/lib/psn.ts` — cliente PSN (NPSSO)
- `src/actions/sync-games.ts` — server action de sincronização
- `src/app/api/sync-games/route.ts` — API route de sync
- `src/app/(public)/games/page.tsx` — página pública
- `src/components/games/*.tsx` — componentes da tela
- `src/lib/routes.ts` — registro da rota `/games`

---

*Issue gerada como especificação (RFC) para implementação.*

---