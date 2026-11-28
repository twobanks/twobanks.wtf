# 🏃‍♂️ Reconstruir estatísticas do Strava e gestão de equipamentos na tela `/atividades`

## Resumo
Reconstruir a seção de estatísticas da tela pública `/atividades` com base nos dados do perfil do Strava (referência: https://www.strava.com/athletes/28981595) e implementar a gestão de equipamentos (Relógio, Tênis, Bicicleta) dividida em duas abas alternáveis — **ATIVO** e **APOSENTADO** — com persistência no banco e sincronização com o Strava.

---

## 1. Referência Visual e Dados do Strava

- **Perfil de referência:** https://www.strava.com/athletes/28981595
- **Métricas esperadas nos blocos de estatística (exemplos com base no perfil do Strava e no já existente no banco):**
  - Corrida / Pedal / Outros (modalidades)
  - Distância total acumulada (km)
  - Distância do ano atual (km)
  - Elevação total (m)
  - Tempo total / duração acumulada
  - Quantidade de atividades por modalidade
- **Redirecionamento por modalidade:** cada bloco/linha de estatística de modalidade (ex.: Corrida, Ciclismo, Outros) deve ser clicável e redirecionar para a visualização de atividades já filtrada pela respectiva modalidade em `/atividades` (via rota ou query string equivalente, reutilizando o filtro de `tab` existente: `todas | bike | corrida`).

> **Nota:** o print real das estatísticas do Strava deve ser colado aqui ou anexado à issue quando disponível. Enquanto isso, as métricas acima servem de espelho do que já é agregado em `src/lib/strava.ts` (`getStravaYearlyStats`) e `src/app/(public)/atividades/page.tsx`.

## 2. Relação de Equipamentos (Ativos e Aposentados)

O bloco de equipamentos deve ser estruturado em **duas abas alternáveis**, sem recarregar a página:

- **ATIVO** — equipamentos atualmente em uso
- **APOSENTADO** — equipamentos desativados (mantidos para histórico de km)

### Categorias contempladas
| Categoria | Tipo (valor no banco) | Ícone sugerido |
|-----------|----------------------|----------------|
| Relógio | `watch` | ⌚ |
| Tênis | `shoe` | 👟 |
| Bicicleta | `bike` | 🚴 |

### Campos mínimos por item
Cada item da lista deve exibir, no mínimo:
1. **Categoria / Tipo** (Relógio, Tênis ou Bicicleta)
2. **Nome** do equipamento
3. **Quilometragem percorrida** (`km` acumulados, formatados com clareza, ex.: `1.234,5 km`)
   - Para **Tênis**: alerta/indicador de desgaste (ex.: próximo de aposentar por km rodado)
4. **Status** (`ativo` / `aposentado`) com alternância entre as abas **sem recarregar a página**

### Comportamento das abas
- Clicar em **ATIVO** exibe apenas equipamentos com `status = active`
- Clicar em **APOSENTADO** exibe apenas equipamentos com `status = retired`
- A alternância deve ser reativa (client-side), sem reload da rota
- Equipamentos aposentados continuam contando km no histórico, mas não aparecem como opção ativa em filtros de atividades

## 3. Escopo Detalhado da Issue

### 3.1 Modelo de Dados / Schema e Seed ou Sincronização

Estender a tabela existente `gear` (já presente em `src/db/schema.ts`) para atender ao novo modelo:

| Campo | Tipo | Observações |
|-------|------|-------------|
| `id` | text (PK) | ID do Strava (`gear.id`) ou UUID gerado |
| `name` | text | Nome do equipamento |
| `category` | enum `watch` \| `shoe` \| `bike` | Mapeamento do Strava: `frame_type` → `bike`; sem `frame_type` → `shoe`; relógios via `watch` |
| `status` | enum `active` \| `retired` | `active` por padrão; pode ser alterado manualmente |
| `distanceKm` | numeric / text | Distância acumulada em km (do Strava `distance`, convertida de metros) |
| `brand` | text | Marca (ex.: `brand_name` do Strava) |
| `model` | text | Modelo (ex.: `model_name` do Strava) |
| `notes` | text | Observações livres |
| `createdAt` | timestamp | Data de criação |
| `updatedAt` | timestamp | Data de última atualização (já existe) |
| `userId` | text (FK → user) | Vínculo ao usuário (tabela `gear` hoje não tem `userId`) |

Ações necessárias:
- Criar migração Drizzle (`drizzle-kit generate`) adicionando colunas ausentes (`status`, `category` como enum/watch/shoe/bike, `userId`, `createdAt`, renomear/manter `distance` como `distanceKm`)
- Manter a função existente `fetchAndSaveAllGearDetails()` em `src/lib/strava.ts`, estendendo-a para gravar `status = 'active'` por padrão e categorizar corretamente (incluindo `watch` quando aplicável)
- Expor Server Action para alterar status de um equipamento (ativo ↔ aposentado), com `revalidatePath('/atividades')` e `revalidatePath('/admin/equipamentos')`
- (Opcional/Futuro) Seed inicial com equipamentos de exemplo caso não haja dados do Strava



### 3.2 Estatísticas na `/atividades`

Na tela pública `/atividades` (via `AtividadesView`):
- Exibir blocos de estatística por modalidade (Corrida, Pedal/Ciclismo, Outros) com as métricas da seção 1
- Cada bloco/linha de modalidade deve ser clicável e filtrar a lista de atividades pela respectiva modalidade, reutilizando o estado `modality` (`todas | bike | corrida`) já existente em `AtividadesView.tsx`
- Exibir também o bloco de equipamentos (aba ATIVO por padrão) com lista de Relógios, Tênis e Bicicletas
- Manter compatibilidade com os widgets existentes: `MonthlyStreakWidget`, resumo anual, barra de proporção Pedalando vs Correndo

### 3.3 Interface e UX

- Layout coerente com o restante de `/atividades` (componentes `Card`, `StatCard`, `tabs` do `@base-ui/react/tabs`, cores `surface-*`, `text-foreground`, `muted-foreground`)
- Gestão/cadastro/atualização de km dos equipamentos no `/admin` (nova rota `/admin/equipamentos`, acessível via `AppSidebar`)
- Responsivo (mobile-first) e compatível com temas claro e escuro (`next-themes`)
- Indicadores visuais de desgaste para tênis (ex.: badge de aviso ao atingir km limite)
- Animações/transições suaves ao alternar entre abas ATIVO/APOSENTADO

### 3.4 Rotas e Integração

- Adicionar ao mapa de rotas em `src/lib/routes.ts`:
  ```ts
  ADMIN: {
    ...
    EQUIPAMENTOS: "/admin/equipamentos",
  }
  ```
- Criar página admin `/admin/equipamentos` para cadastro, edição e alteração de status dos equipamentos
- Manter rota de API existente `/api/sync-gears` (sincronização com Strava)
- Manter filtro de equipamento já existente em `AtividadesFilters.tsx` (optgroups Tênis / Bicicleta), estendendo para Relógio quando aplicável


---

## 4. Critérios de Aceite

- [ ] Estatísticas por modalidade (Corrida, Pedal, Outros) exibidas na `/atividades` com distância, elevação, tempo e quantidade de atividades
- [ ] Clicar em uma modalidade filtra as atividades correspondentes (sem recarregar página inteira, reutilizando filtro `tab`)
- [ ] Bloco de equipamentos exibido com abas ATIVO / APOSENTADO alternáveis sem reload
- [ ] Cada equipamento exibe categoria (Relógio/Tênis/Bicicleta), nome, km acumulados e status
- [ ] Tênis exibem indicador/alerta de desgaste com base na quilometragem
- [ ] Alterar status de equipamento (ativo ↔ aposentado) reflete imediatamente nas abas
- [ ] Sincronização com Strava (`/api/sync-gears`) popula/atualiza equipamentos com categoria correta
- [ ] Página admin `/admin/equipamentos` permite cadastrar, editar e aposentar equipamentos
- [ ] Layout responsivo e compatível com temas claro e escuro
- [ ] `yarn lint` → 0 erros
- [ ] `npx tsc --noEmit` → 0 erros
- [ ] `yarn build` → build de produção bem-sucedido, 0 erros

---

## 5. Checklist de Qualidade (obrigatório antes de fechar)

- [ ] `yarn env:check` — `.env.local` presente
- [ ] `npx tsc --noEmit` — TypeScript sem erros
- [ ] `yarn lint` — ESLint sem erros
- [ ] `yarn test` — todos os testes Vitest passando
- [ ] `yarn build` — build de produção bem-sucedido

---

## 6. Referências e Arquivos Envolvidos

- Página pública: `src/app/(public)/atividades/page.tsx`
- Componente principal: `src/components/AtividadesView.tsx`
- Filtros (inclui equipamento): `src/components/AtividadesFilters.tsx`
- Ações de atividades: `src/actions/atividades.ts`
- Integração Strava + sync de equipamentos: `src/lib/strava.ts` (`fetchAndSaveAllGearDetails`, `getStravaYearlyStats`, `syncStravaBatch`)
- API de sync de equipamentos: `src/app/api/sync-gears/route.ts`
- Schema do banco: `src/db/schema.ts` (tabelas `gear`, `stravaWorkouts`)
- Mapa de rotas: `src/lib/routes.ts`
- Sidebar admin: `src/components/AppSidebar.tsx`
- Perfil Strava referência: https://www.strava.com/athletes/28981595

---

## 7. Estimativa e Prioridade (a preencher pelo time)

- **Prioridade:** Média/Alta
- **Complexidade:** Média (infraestrutura de Strava e tabela `gear` já existem)
- **Pontos/story points:** a definir

---

*Issue gerada como especificação (RFC) para implementação. Não contém código de implementação — apenas requisitos, escopo e critérios de aceite.*

