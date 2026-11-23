-- ============================================================
-- VINT'ART — Migration : Grilles Saisons + Spécialités + Catalogue
-- À exécuter dans Supabase → SQL Editor (idempotent)
-- ============================================================

-- 1) Catégorie du carnet : 'saison' / 'specialite' / 'catalogue'
ALTER TABLE public.carnets
  ADD COLUMN IF NOT EXISTS categorie VARCHAR(20) NOT NULL DEFAULT 'catalogue';

-- 2) Spécialité (texte libre, ex: "Spécial 20 ans")
ALTER TABLE public.carnets
  ADD COLUMN IF NOT EXISTS specialite VARCHAR(100);

-- 3) Mise en avant dans la grille "4 Saisons" de l'accueil
ALTER TABLE public.carnets
  ADD COLUMN IF NOT EXISTS en_avant_saison BOOLEAN NOT NULL DEFAULT false;

-- 4) Mise en avant dans la grille "4 Spécialités" de l'accueil
ALTER TABLE public.carnets
  ADD COLUMN IF NOT EXISTS en_avant_specialite BOOLEAN NOT NULL DEFAULT false;

-- ============================================================
-- (Optionnel) Rétro-compatibilité :
-- Les carnets non-star existants sont classés "saison" pour que
-- l'accueil continue d'afficher l'ancienne grille sans manipulation.
-- Décommentez si vous voulez un classement automatique initial.
-- ============================================================
-- UPDATE public.carnets
-- SET categorie = 'saison'
-- WHERE categorie = 'catalogue' AND is_star = false;
