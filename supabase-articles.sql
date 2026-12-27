-- =============================================================
-- Supabase SQL — Table articles (section Ressources du site pharmaciens)
-- Exécutez ce script dans : Supabase Dashboard > SQL Editor
--
-- Alimente la section « Ressources » d'Officine & Patrimoine :
--   pharmaciens/ressources.html  (liste publique)
--   pharmaciens/article.html     (lecture d'un article)
--   pharmaciens/admin.html       (rédaction et publication)
--
-- Les articles publiés sont lisibles par tout le monde ; la rédaction
-- est réservée aux comptes Supabase authentifiés, comme pour le CRM.
-- =============================================================

-- 1. Table des articles
CREATE TABLE IF NOT EXISTS articles (
  id                uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at        timestamptz DEFAULT now(),
  updated_at        timestamptz DEFAULT now(),

  -- Identité
  slug              text UNIQUE NOT NULL,   -- figure dans l'URL : article.html?a=<slug>
  titre             text NOT NULL,
  chapeau           text,                   -- accroche affichée en liste et en tête d'article
  contenu           text,                   -- corps de l'article, en markdown allégé

  -- Classement et présentation
  categorie         text,                   -- Cession · Fiscalité · Placement · Retraite · Transmission · Immobilier
  image             text,                   -- nom de fichier dans pharmaciens/assets/img/, ou URL complète
  auteur            text DEFAULT 'Officine & Patrimoine',
  temps_lecture     int,                    -- en minutes, affiché à côté de la date

  -- Publication
  publie            boolean DEFAULT false,
  date_publication  date,

  -- Référencement
  meta_description  text,
  mots_cles         text
);

-- 2. Mise à jour automatique de updated_at
CREATE OR REPLACE FUNCTION articles_touch_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_articles_updated_at ON articles;
CREATE TRIGGER trg_articles_updated_at
  BEFORE UPDATE ON articles
  FOR EACH ROW EXECUTE FUNCTION articles_touch_updated_at();

-- 3. Row Level Security
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;

-- 4. Lecture publique, limitée aux articles publiés
DROP POLICY IF EXISTS "Articles publies lisibles par tous" ON articles;
CREATE POLICY "Articles publies lisibles par tous"
  ON articles FOR SELECT
  TO anon
  USING (publie = true);

-- 5. Les rédacteurs connectés voient tout, brouillons compris
DROP POLICY IF EXISTS "Redacteurs lisent tous les articles" ON articles;
CREATE POLICY "Redacteurs lisent tous les articles"
  ON articles FOR SELECT
  TO authenticated
  USING (true);

-- 6. Écriture réservée aux comptes connectés
DROP POLICY IF EXISTS "Redacteurs creent des articles" ON articles;
CREATE POLICY "Redacteurs creent des articles"
  ON articles FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Redacteurs modifient les articles" ON articles;
CREATE POLICY "Redacteurs modifient les articles"
  ON articles FOR UPDATE
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Redacteurs suppriment les articles" ON articles;
CREATE POLICY "Redacteurs suppriment les articles"
  ON articles FOR DELETE
  TO authenticated
  USING (true);

-- 7. Index
CREATE UNIQUE INDEX IF NOT EXISTS idx_articles_slug ON articles (slug);
CREATE INDEX IF NOT EXISTS idx_articles_publication
  ON articles (publie, date_publication DESC);
CREATE INDEX IF NOT EXISTS idx_articles_categorie ON articles (categorie);
