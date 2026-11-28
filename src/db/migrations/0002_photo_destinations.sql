-- Adiciona enum e campos de destino de exibição à tabela photo
CREATE TYPE photo_destination AS ENUM ('fotos', 'viagens', 'both');

ALTER TABLE photo ADD COLUMN IF NOT EXISTS r2_key text;
ALTER TABLE photo ADD COLUMN IF NOT EXISTS display_destinations photo_destination DEFAULT 'fotos' NOT NULL;
ALTER TABLE photo ADD COLUMN IF NOT EXISTS trip_slug text;
ALTER TABLE photo ADD COLUMN IF NOT EXISTS trip_day_slug text;

-- Índice para consultas por destino e viagem
CREATE INDEX IF NOT EXISTS idx_photo_display_destinations ON photo(display_destinations);
CREATE INDEX IF NOT EXISTS idx_photo_trip_slug ON photo(trip_slug);
CREATE INDEX IF NOT EXISTS idx_photo_trip_day_slug ON photo(trip_day_slug);