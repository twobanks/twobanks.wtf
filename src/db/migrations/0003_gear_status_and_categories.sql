-- Adiciona enum e colunas de categoria/status à tabela gear
CREATE TYPE "public"."gear_category" AS ENUM('watch', 'shoe', 'bike');
--> statement-breakpoint
CREATE TYPE "public"."gear_status" AS ENUM('active', 'retired');
--> statement-breakpoint
ALTER TABLE "gear" ADD COLUMN IF NOT EXISTS "distance_km" numeric;
--> statement-breakpoint
ALTER TABLE "gear" ADD COLUMN IF NOT EXISTS "status" "gear_status" DEFAULT 'active' NOT NULL;
--> statement-breakpoint
ALTER TABLE "gear" ADD COLUMN IF NOT EXISTS "user_id" text;
--> statement-breakpoint
ALTER TABLE "gear" ADD COLUMN IF NOT EXISTS "created_at" timestamp DEFAULT now() NOT NULL;
--> statement-breakpoint
ALTER TABLE "gear" ALTER COLUMN "category" TYPE "gear_category" USING "category"::"gear_category";
--> statement-breakpoint
ALTER TABLE "gear" ALTER COLUMN "updated_at" SET DEFAULT now();
--> statement-breakpoint
ALTER TABLE "gear" ALTER COLUMN "updated_at" SET NOT NULL;
--> statement-breakpoint
ALTER TABLE "gear" ALTER COLUMN "category" SET DEFAULT 'shoe';
--> statement-breakpoint
ALTER TABLE "gear" ADD CONSTRAINT "gear_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS idx_gear_user_id ON gear(user_id);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS idx_gear_category ON gear(category);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS idx_gear_status ON gear(status);
