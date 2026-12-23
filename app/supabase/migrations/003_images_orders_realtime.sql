-- ============================================================================
-- VINT'ART — Migration 003 : Cache images (updated_at) + Commandes fidèles + Realtime
-- À exécuter dans Supabase → SQL Editor (idempotent, ré-exécutable sans risque).
-- NOTE : ne PAS exécuter à l'aveugle — relire chaque bloc avant application.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1) VERSIONNEMENT DES IMAGES (TÂCHE 0/1)
--    Ajoute `updated_at` + trigger auto sur `carnets` et `products` afin que
--    les URLs d'images soient versionnées via `updated_at ?? created_at`.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

ALTER TABLE public.carnets  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;

DROP TRIGGER IF EXISTS trg_carnets_updated_at ON public.carnets;
CREATE TRIGGER trg_carnets_updated_at
  BEFORE UPDATE ON public.carnets
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 2) NORMALISATION DES COMMANDES EXISTANTES (TÂCHE 3) — OPTIONNEL / données
--    Aligne email (lower/trim) et téléphone (chiffres uniquement) pour
--    rattacher les anciennes commandes au même client fidèle.
-- ----------------------------------------------------------------------------
UPDATE public.orders
SET client_email = lower(trim(client_email)),
    client_phone = regexp_replace(client_phone, '[^0-9]', '', 'g')
WHERE client_email IS NOT NULL OR client_phone IS NOT NULL;

-- ----------------------------------------------------------------------------
-- 3) RLS — Lecture publique des commandes (TÂCHE 3)
--    Le "Cabinet Privé" est un suivi sans auth : le filtrage strict est réalisé
--    côté base par les requêtes .eq('client_email') / .eq('client_phone').
--    Si aucune politique SELECT n'existe déjà sur `orders`, décommentez :
-- ----------------------------------------------------------------------------
-- ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
-- DROP POLICY IF EXISTS "orders_public_tracking" ON public.orders;
-- CREATE POLICY "orders_public_tracking"
--   ON public.orders FOR SELECT
--   TO anon, authenticated
--   USING (true);

-- ----------------------------------------------------------------------------
-- 4) REALTIME (TÂCHE 5) — OPTIONNEL (repli polling déjà en place dans l'app)
--    Ajoute les tables surveillées à la publication `supabase_realtime`.
-- ----------------------------------------------------------------------------
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;         EXCEPTION WHEN duplicate_object THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.order_messages; EXCEPTION WHEN duplicate_object THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.partnerships;   EXCEPTION WHEN duplicate_object THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.testimonials;   EXCEPTION WHEN duplicate_object THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.partners;       EXCEPTION WHEN duplicate_object THEN NULL; END;
  END IF;
END $$;
