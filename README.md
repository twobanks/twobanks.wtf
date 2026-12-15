<p align="center">
  <img src="./public/two.svg" alt="Logo do Projeto" width="350" />
</p>

## 📂 Estrutura do Projeto

```
.
├── .env.local
├── .eslintrc.json
├── .gitignore
├── README.md
├── components.json
├── drizzle.config.ts
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
├── tsconfig.json
├── public/
│   ├── icons/
│   └── favicon.ico
└── src/
    ├── app/
    ├── actions/        # Server Actions (carteira, blog, kanban, investimentos, etc.)
    ├── app/            # App Router (rotas agrupadas: (auth), (public), admin, api)
    ├── auth.ts         # Configurações do Auth.js (NextAuth)
    ├── components/     # Componentes de interface (UI, Drawers, Forms, Kanban, Charts)
    ├── contexts/       # Contextos globais do React (DrawerContext, VisibilityContext)
    ├── db/             # Schemas do banco de dados e configuração do Drizzle ORM
    ├── lib/            # Funções utilitárias e integrações externas (Strava, Household)
    ├── services/       # Regras de negócio avançadas (recorrências, balanços, faturas)
    └── utils/          # Constantes, tipagens e formatações gerais
```
