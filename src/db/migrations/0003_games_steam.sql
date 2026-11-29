-- Tabela de jogos (Steam + PSN) — módulo de Games
-- Segura para reexecução: usa IF NOT EXISTS / ADD COLUMN IF NOT EXISTS

-- Enum de plataforma (idempotente no PostgreSQL via DO bloco)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type WHERE typname = 'game_platform'
  ) THEN
    CREATE TYPE "game_platform" AS ENUM ('steam', 'psn');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS "games" (
  "id" text PRIMARY KEY NOT NULL,
  "platform" "game_platform" NOT NULL,
  "external_id" text NOT NULL,
  "title" text NOT NULL,
  "playtime_minutes" integer DEFAULT 0 NOT NULL,
  "trophies_earned" integer DEFAULT 0 NOT NULL,
  "trophies_total" integer DEFAULT 0 NOT NULL,
  "last_played_at" timestamp,
  "cover_url" text,
  "genre" text,
  "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE cascade,
  "raw_payload" jsonb,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

-- Adicionar colunas novas se a tabela já existir (idempotente)
ALTER TABLE "games" ADD COLUMN IF NOT EXISTS "playtime_2weeks_minutes" integer DEFAULT 0 NOT NULL;
ALTER TABLE "games" ADD COLUMN IF NOT EXISTS "icon_url" text;

CREATE TABLE IF NOT EXISTS "game_sync_state" (
  "id" serial PRIMARY KEY NOT NULL,
  "platform" "game_platform" NOT NULL UNIQUE,
  "status" text NOT NULL DEFAULT 'missing_credentials',
  "message" text,
  "synced_at" timestamp,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

-- Índices para consultas comuns
CREATE INDEX IF NOT EXISTS "idx_games_user_id" ON "games"("user_id");
CREATE INDEX IF NOT EXISTS "idx_games_platform" ON "games"("platform");
CREATE INDEX IF NOT EXISTS "idx_games_user_platform" ON "games"("user_id", "platform");
CREATE INDEX IF NOT EXISTS "idx_games_playtime_minutes" ON "games"("playtime_minutes");
CREATE INDEX IF NOT EXISTS "idx_games_last_played_at" ON "games"("last_played_at");
