-- ============================================================
-- Fermer les accès publics à la base (audit du 10 décembre 2026)
-- ============================================================
--
-- Pourquoi :
-- La clé publique de Supabase est visible dans chaque page du site.
-- Plusieurs règles portaient le nom « Service role » mais s'appliquaient
-- à tout le monde (rôle « public », condition « true »). Avec la clé
-- publique, n'importe qui pouvait lire, modifier ou effacer les demandes
-- de devis, les propositions et les fichiers des clientes. Une cliente
-- connectée pouvait aussi se donner le rôle « admin » et modifier le site.
--
-- Ce qui ne change pas :
-- Le serveur du site utilise la clé secrète (service_role). Cette clé
-- passe outre toutes ces règles. Le navigateur ne lit aucune table et
-- aucun fichier directement : il se sert de Supabase pour la connexion
-- seulement. Le site, le tableau de bord et l'espace client continuent
-- donc de marcher.
--
-- Les règles qui n'existent qu'en production sont supprimées avec
-- « IF EXISTS » : la migration marche aussi sur une base locale.

BEGIN;

-- ------------------------------------------------------------
-- 1. Tables ouvertes à tous : réservées au serveur
-- ------------------------------------------------------------

DROP POLICY IF EXISTS "Service role full access on quote_requests"
  ON public.quote_requests;
DROP POLICY IF EXISTS "Anonymous can insert quote_requests"
  ON public.quote_requests;
CREATE POLICY "Service role full access on quote_requests"
  ON public.quote_requests FOR ALL TO service_role
  USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access on project_proposals"
  ON public.project_proposals;
CREATE POLICY "Service role full access on project_proposals"
  ON public.project_proposals FOR ALL TO service_role
  USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access on quote_activity_log"
  ON public.quote_activity_log;
CREATE POLICY "Service role full access on quote_activity_log"
  ON public.quote_activity_log FOR ALL TO service_role
  USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access on client_inspirations"
  ON public.client_inspirations;
CREATE POLICY "Service role full access on client_inspirations"
  ON public.client_inspirations FOR ALL TO service_role
  USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access on project_moodboard_items"
  ON public.project_moodboard_items;
CREATE POLICY "Service role full access on project_moodboard_items"
  ON public.project_moodboard_items FOR ALL TO service_role
  USING (true) WITH CHECK (true);

-- Créneaux de rendez-vous : la lecture publique reste (aucune donnée
-- personnelle), la modification est réservée au serveur.
DROP POLICY IF EXISTS "Service role full access on availability_rules"
  ON public.availability_rules;
CREATE POLICY "Service role full access on availability_rules"
  ON public.availability_rules FOR ALL TO service_role
  USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access on availability_exceptions"
  ON public.availability_exceptions;
CREATE POLICY "Service role full access on availability_exceptions"
  ON public.availability_exceptions FOR ALL TO service_role
  USING (true) WITH CHECK (true);

-- ------------------------------------------------------------
-- 2. Écritures des clientes : elles passent par le serveur
-- ------------------------------------------------------------
-- Les lectures limitées à son propre projet restent.

DROP POLICY IF EXISTS "Client can insert own inspirations"
  ON public.client_inspirations;
DROP POLICY IF EXISTS "Client can delete own inspirations"
  ON public.client_inspirations;
DROP POLICY IF EXISTS "Client can update proposals"
  ON public.project_proposals;

-- ------------------------------------------------------------
-- 3. Rôle admin : plus personne ne modifie sa propre fiche
-- ------------------------------------------------------------
-- La fiche contient le rôle. Cette règle permettait à une cliente
-- connectée de se donner le rôle « admin ». Le site ne s'en sert pas.

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
REVOKE UPDATE ON public.profiles FROM anon, authenticated;

-- ------------------------------------------------------------
-- 4. Contenu du site : réservé au serveur (règles de production)
-- ------------------------------------------------------------
-- La lecture publique du contenu publié reste.

DROP POLICY IF EXISTS "Authenticated users can manage config"
  ON public.cms_config;
DROP POLICY IF EXISTS "Authenticated users can manage components"
  ON public.cms_components;
DROP POLICY IF EXISTS "Authenticated users can manage media"
  ON public.cms_media;
DROP POLICY IF EXISTS "Authenticated users can manage sections"
  ON public.cms_sections;
DROP POLICY IF EXISTS "Authenticated users can insert pages"
  ON public.cms_pages;
DROP POLICY IF EXISTS "Authenticated users can update pages"
  ON public.cms_pages;
DROP POLICY IF EXISTS "Authenticated users can delete pages"
  ON public.cms_pages;

DO $$
BEGIN
  IF to_regclass('public.cms_history') IS NOT NULL THEN
    EXECUTE 'DROP POLICY IF EXISTS "Authenticated users can view history"'
      || ' ON public.cms_history';
  END IF;
END $$;

-- ------------------------------------------------------------
-- 5. Fichiers : dépôt, effacement et liste réservés au serveur
-- ------------------------------------------------------------
-- Les fichiers des buckets publics restent visibles par leur adresse
-- exacte (/storage/v1/object/public/...) : ce sont les images du site.
-- Les règles supprimées permettaient à tout le monde de déposer,
-- d'effacer et de lister les fichiers, dont les devis en PDF.

DROP POLICY IF EXISTS "Allow all on logos" ON storage.objects;

DROP POLICY IF EXISTS "Service role write client-inspirations"
  ON storage.objects;
DROP POLICY IF EXISTS "Service role delete client-inspirations"
  ON storage.objects;
DROP POLICY IF EXISTS "Public read client-inspirations" ON storage.objects;

DROP POLICY IF EXISTS "Service role write project-moodboard"
  ON storage.objects;
DROP POLICY IF EXISTS "Service role delete project-moodboard"
  ON storage.objects;
DROP POLICY IF EXISTS "Public read project-moodboard" ON storage.objects;

DROP POLICY IF EXISTS "Service role write project-proposals"
  ON storage.objects;
DROP POLICY IF EXISTS "Service role delete project-proposals"
  ON storage.objects;
DROP POLICY IF EXISTS "Public read project-proposals" ON storage.objects;

DROP POLICY IF EXISTS "Service role upload homepage-inspirations"
  ON storage.objects;
DROP POLICY IF EXISTS "Service role delete homepage-inspirations"
  ON storage.objects;

-- Un SVG peut contenir du code. Le tableau de bord convertit les logos
-- SVG en PNG avant de les déposer : le bucket n'a pas besoin du SVG.
UPDATE storage.buckets
SET allowed_mime_types = ARRAY['image/png', 'image/jpeg', 'image/webp']
WHERE id = 'logos';

COMMIT;
