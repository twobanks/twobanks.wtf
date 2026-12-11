-- Índices para otimizar consultas da página /treinos (strava_workout)
-- Segura para reexecução: usa CREATE INDEX IF NOT EXISTS

-- Índice composto para filtros comuns: userId + type + startDate range
-- Usado por fetchWorkoutsPage, fetchAllWorkoutsForYear, fetchRaceWorkouts e getModalityDataset
CREATE INDEX IF NOT EXISTS "idx_strava_workout_user_type_start" ON "strava_workout"("userId", "type", "startDate");

-- Índice funcional para ordenação por distância (ORDER BY CAST(distance) DESC LIMIT 1)
-- Usado por getModalityDataset para encontrar MAIOR PEDAL / MAIOR CORRIDA
CREATE INDEX IF NOT EXISTS "idx_strava_workout_user_type_distance_desc" ON "strava_workout"("userId", "type", (CAST("distance" AS DOUBLE PRECISION)) DESC);

-- Índice para consultas por usuário + data (heatmap e listagem por ano)
CREATE INDEX IF NOT EXISTS "idx_strava_workout_user_start" ON "strava_workout"("userId", "startDate");
