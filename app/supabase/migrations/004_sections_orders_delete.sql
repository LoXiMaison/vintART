-- ============================================================================
-- VINT'ART — Migration 004 : Visibilité des sections + Suppression admin commandes
-- À exécuter dans Supabase → SQL Editor (idempotent, ré-exécutable sans risque).
-- NOTE : ne PAS exécuter à l'aveugle — relire chaque bloc avant application.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1) VISIBILITÉ DES SECTIONS DE LA VITRINE (TÂCHE 2)
--    Clé JSONB stockée dans `site_settings` : { stars, saisons, specialites,
--    totebags, autres } -> true/false. Absent/false-hors = visible.
-- ----------------------------------------------------------------------------
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS section_visibility JSONB NOT NULL DEFAULT '{}'::jsonb;

-- ----------------------------------------------------------------------------
-- 2) RLS DELETE SUR `orders` (TÂCHE 1)
--    Autorise uniquement les administrateurs (role = 'admin' dans `profiles`)
--    à supprimer une commande. `is_admin()` est défini dans schema.sql.
-- ----------------------------------------------------------------------------
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "orders_admin_delete" ON public.orders;
CREATE POLICY "orders_admin_delete"
  ON public.orders FOR DELETE
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3) ON DELETE CASCADE sur `order_messages` (OPTIONNEL)
--    L'application supprime déjà les messages avant la commande (doDelete),
--    donc ce bloc est purement défensif. Décommentez si vous voulez un
--    nettoyage automatique côté base :
-- ----------------------------------------------------------------------------
 ALTER TABLE public.order_messages DROP CONSTRAINT IF EXISTS order_messages_order_id_fkey;
 ALTER TABLE public.order_messages
  ADD CONSTRAINT order_messages_order_id_fkey
   FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;
