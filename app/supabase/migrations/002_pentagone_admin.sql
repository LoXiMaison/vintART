-- ============================================================
-- VINT'ART — Migration : PENTAGONE ADMIN (4 espaces) + Horloge
-- À exécuter dans Supabase → SQL Editor (idempotent)
-- ============================================================

-- 1) Horloge Édition Limitée : activation explicite par l'admin
ALTER TABLE public.carnets
  ADD COLUMN IF NOT EXISTS has_countdown BOOLEAN NOT NULL DEFAULT false;

-- 2) Date/heure de fin du compte à rebours (format ISO / timestamptz)
ALTER TABLE public.carnets
  ADD COLUMN IF NOT EXISTS countdown_end_date TIMESTAMPTZ;

-- 3) Rétro-compatibilité : les anciens carnets STAR qui possédaient déjà
--    une date d'expiration (expires_at) sont migrés vers le nouveau module
--    d'horloge afin que leur compte à rebours reste actif.
UPDATE public.carnets
SET has_countdown       = true,
    countdown_end_date  = expires_at
WHERE is_star = true
  AND expires_at IS NOT NULL
  AND has_countdown = false;

-- ============================================================
-- Note : les 4 catégories sont déjà supportées via :
--   - is_star            (Espace 1 — Les 3 Cartes Stars)
--   - categorie 'saison' (Espace 2 — Éditions Saisons)
--   - categorie 'specialite' (Espace 3 — Éditions Spéciales)
--   - categorie 'catalogue' (Espace 4 — Catalogue Général)
-- La synchronisation Saisons + Spéciales -> Catalogue est assurée
-- côté applicatif (un carnet unique, affiché dans sa section ET dans
-- le catalogue, sans duplication).
-- ============================================================
