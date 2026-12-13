-- ============================================================================
-- VINT'ART — Schéma complet Supabase (multi-produits, social proof, settings)
-- À exécuter dans Supabase → SQL Editor (idempotent : ré-exécutable sans risque)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1) TABLE `products` (catalogue unifié : carnets, tote bags, autres produits)
--    Les carnets historiques restent dans la table `carnets` ; cette table
--    accueille les nouvelles familles (Tote Bags & Autres Produits) et peut
--    accueillir les carnets à terme. category = 'carnet' | 'totebag' | 'other'.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title             TEXT NOT NULL,
  subtitle          TEXT,
  description       TEXT,
  price             NUMERIC(10, 2) NOT NULL DEFAULT 0,
  devise            VARCHAR(10) NOT NULL DEFAULT 'EUR',
  category          VARCHAR(20) NOT NULL DEFAULT 'other'
                    CHECK (category IN ('carnet', 'totebag', 'other')),
  sub_category      VARCHAR(20) NOT NULL DEFAULT 'standard'
                    CHECK (sub_category IN ('star', 'season', 'special', 'standard')),
  season_name       VARCHAR(100),
  recto_image_url   TEXT NOT NULL DEFAULT '',
  verso_image_url   TEXT,
  is_featured       BOOLEAN NOT NULL DEFAULT false,
  has_countdown     BOOLEAN NOT NULL DEFAULT false,
  countdown_end_at  TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 2) TABLE `testimonials` (avis clients — ajoutés via "Mon Cabinet Privé" ou admin)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.testimonials (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID,
  author_name  TEXT NOT NULL,
  avatar_url   TEXT,
  content      TEXT NOT NULL,
  is_featured  BOOLEAN NOT NULL DEFAULT false,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 3) TABLE `partners` (partenaires affichés sur l'accueil)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.partners (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name           TEXT NOT NULL,
  role           TEXT,
  logo_url       TEXT,
  display_order  INTEGER NOT NULL DEFAULT 0,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 4) TABLE `site_settings` (liens du footer / contact gérés par l'admin)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_settings (
  id               SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  phone_number     TEXT NOT NULL DEFAULT '',
  facebook_url     TEXT NOT NULL DEFAULT '',
  instagram_url    TEXT NOT NULL DEFAULT '',
  other_social_url TEXT NOT NULL DEFAULT '',
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Ligne de paramètres par défaut (id = 1)
INSERT INTO public.site_settings (id, phone_number, facebook_url, instagram_url, other_social_url)
VALUES (1, '+216 20 123 456', 'https://facebook.com/vintart', 'https://instagram.com/vintart', '')
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 5) STORAGE BUCKETS (products, avatars, partners)
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('products', 'products', true),
  ('avatars',  'avatars',  true),
  ('partners', 'partners', true)
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 6) ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Helper admin (rôle stocké dans `profiles`, comme utilisé par l'app).
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

-- --- Lecture publique -------------------------------------------------------
DROP POLICY IF EXISTS "products_public_read" ON public.products;
CREATE POLICY "products_public_read"
  ON public.products FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "testimonials_public_read" ON public.testimonials;
CREATE POLICY "testimonials_public_read"
  ON public.testimonials FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "partners_public_read" ON public.partners;
CREATE POLICY "partners_public_read"
  ON public.partners FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "site_settings_public_read" ON public.site_settings;
CREATE POLICY "site_settings_public_read"
  ON public.site_settings FOR SELECT
  USING (true);

-- --- Insertion témoignage (cabinet privé = suivi de commande, sans auth) -----
DROP POLICY IF EXISTS "testimonials_auth_insert" ON public.testimonials;
DROP POLICY IF EXISTS "testimonials_insert" ON public.testimonials;
CREATE POLICY "testimonials_insert"
  ON public.testimonials FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- --- Contrôle total admin ---------------------------------------------------
DROP POLICY IF EXISTS "products_admin_all" ON public.products;
CREATE POLICY "products_admin_all"
  ON public.products FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "testimonials_admin_all" ON public.testimonials;
CREATE POLICY "testimonials_admin_all"
  ON public.testimonials FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "partners_admin_all" ON public.partners;
CREATE POLICY "partners_admin_all"
  ON public.partners FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "site_settings_admin_all" ON public.site_settings;
CREATE POLICY "site_settings_admin_all"
  ON public.site_settings FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- --- Storage : lecture publique + écriture admin ----------------------------
DROP POLICY IF EXISTS "storage_products_public_read" ON storage.objects;
CREATE POLICY "storage_products_public_read"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('products', 'avatars', 'partners'));

DROP POLICY IF EXISTS "storage_admin_write" ON storage.objects;
CREATE POLICY "storage_admin_write"
  ON storage.objects FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 7) INDEX UTILES
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products (category);
CREATE INDEX IF NOT EXISTS idx_products_featured ON public.products (is_featured);
CREATE INDEX IF NOT EXISTS idx_testimonials_featured ON public.testimonials (is_featured);
CREATE INDEX IF NOT EXISTS idx_partners_order ON public.partners (display_order);

