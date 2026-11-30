-- ============================================================================
-- Script de limpeza: remove apps não-jogos (streaming/mídia/utilitário)
-- já sincronizados na tabela `games` (platform = 'psn').
--
-- Execute no Neon (via console SQL, psql, ou drizzle-kit) para apagar
-- registros como YouTube, Netflix, Plex, NBA App, Spotify, etc. que podem
-- ter sido importados antes deste filtro ser adicionado.
-- ============================================================================

DELETE FROM "games"
WHERE "platform" = 'psn'
  AND (
    "title" ILIKE '%youtube%' OR
    "title" ILIKE '%netflix%' OR
    "title" ILIKE '%plex%' OR
    "title" ILIKE '%nba%' OR
    "title" ILIKE '%spotify%' OR
    "title" ILIKE '%prime video%' OR
    "title" ILIKE '%amazon prime video%' OR
    "title" ILIKE '%disney%' OR
    "title" ILIKE '%hbo max%' OR
    "title" ILIKE '%max%' OR
    "title" ILIKE '%crunchyroll%' OR
    "title" ILIKE '%twitch%' OR
    "title" ILIKE '%apple tv%' OR
    "title" ILIKE '%paramount+' OR
    "title" ILIKE '%star+' OR
    "title" ILIKE '%globoplay%' OR
    "title" ILIKE '%telecine%' OR
    "title" ILIKE '%pluto tv%' OR
    "title" ILIKE '%share factory%' OR
    "title" ILIKE '%sharefactory%' OR
    "title" ILIKE '%media player%' OR
    "title" ILIKE '%reprodutor de mídia%' OR
    "title" ILIKE '%internet browser%' OR
    "title" ILIKE '%navegador de internet%' OR
    "title" ILIKE '%playstation store%' OR
    "title" ILIKE '%playstation video%' OR
    "title" ILIKE '%playstation music%' OR
    "title" ILIKE '%ps remote play%' OR
    "title" ILIKE '%discord%'
  );