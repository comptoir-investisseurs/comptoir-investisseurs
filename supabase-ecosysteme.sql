-- =============================================================
-- Supabase SQL — « L'Écosystème patrimonial » (répertoire institutionnel LFDR)
-- À exécuter dans : Supabase Dashboard > SQL Editor.
-- Relançable sans erreur (IF NOT EXISTS / CREATE OR REPLACE / DROP POLICY IF EXISTS).
--
-- Principes :
--  * Données PUBLIQUES (familles, catégories, taxonomies, fiches publiées,
--    bureaux, chiffres clés, sources) : lecture anonyme autorisée uniquement
--    pour les lignes publiées (status='published').
--  * Données INTERNES (relation commerciale, notes) et DEMANDES DE CONTACT
--    (leads) : aucune lecture anonyme. Écriture leads = insert anonyme borné.
--  * L'écriture / administration passe par un rôle authentifié (service_role
--    côté admin, ou utilisateur authentifié selon votre réglage Auth).
-- =============================================================

-- ---------- Familles ----------
create table if not exists eco_families (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz default now(),
  slug        text unique not null,
  name        text not null,
  description text,
  sort        int default 0,
  status      text default 'published',          -- draft | published
  seo         jsonb default '{}'::jsonb           -- {title,description,canonical,robots,og_title,og_description,og_image,h1}
);

-- ---------- Catégories ----------
create table if not exists eco_categories (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz default now(),
  slug          text unique not null,
  name          text not null,
  family_id     uuid references eco_families(id) on delete set null,
  h1            text,
  short_desc    text,
  intro         text,
  full_desc     text,
  hero_image    text,                              -- nom de fichier existant dans assets/img
  empty_mode    text default 'coming_soon',        -- hide | coming_soon | show
  sort          int default 0,
  status        text default 'published',
  seo           jsonb default '{}'::jsonb
);
create index if not exists idx_eco_categories_family on eco_categories(family_id);

-- ---------- Taxonomies : expertises / spécialités ----------
create table if not exists eco_expertises (
  id      uuid primary key default gen_random_uuid(),
  slug    text unique not null,
  label   text not null,
  sort    int default 0
);

-- quelles expertises sont filtrables dans quelle catégorie
create table if not exists eco_category_expertises (
  category_id   uuid references eco_categories(id) on delete cascade,
  expertise_id  uuid references eco_expertises(id) on delete cascade,
  sort          int default 0,
  primary key (category_id, expertise_id)
);

-- ---------- Attributs configurables (filtres/taxonomies dynamiques) ----------
create table if not exists eco_attributes (
  id          uuid primary key default gen_random_uuid(),
  key         text unique not null,
  label       text not null,
  type        text not null default 'select',      -- text|number|currency|select|multiselect|boolean|date|range|location
  options     jsonb default '[]'::jsonb,            -- pour select/multiselect
  filterable  boolean default true,
  sortable    boolean default false,
  sort        int default 0
);
create table if not exists eco_category_attributes (
  category_id  uuid references eco_categories(id) on delete cascade,
  attribute_id uuid references eco_attributes(id) on delete cascade,
  sort         int default 0,
  primary key (category_id, attribute_id)
);

-- ---------- Institutions (fiches) ----------
create table if not exists eco_institutions (
  id                 uuid primary key default gen_random_uuid(),
  created_at         timestamptz default now(),
  updated_at         timestamptz default now(),
  published_at       timestamptz,
  slug               text unique not null,
  name               text not null,
  legal_name         text,
  siren              text,
  primary_category_id uuid references eco_categories(id) on delete set null,
  short_spec         text,                          -- une à deux lignes
  short_desc         text,
  full_desc          text,                          -- éditeur riche (HTML assaini)
  logo_url           text,
  logo_alt           text,
  logo_rights        text,                          -- provenance / justification du droit d'usage
  website            text,
  year_founded       int,
  hq_country         text,
  hq_region          text,
  hq_dept            text,
  hq_city            text,
  hq_address         text,
  languages          text[] default '{}',
  sectors            text[] default '{}',
  client_types       text[] default '{}',
  status             text default 'draft',          -- draft | published | archived
  last_verified      date,
  seo                jsonb default '{}'::jsonb
);
create index if not exists idx_eco_inst_cat    on eco_institutions(primary_category_id);
create index if not exists idx_eco_inst_status on eco_institutions(status);
create index if not exists idx_eco_inst_city   on eco_institutions(hq_city);
create index if not exists idx_eco_inst_country on eco_institutions(hq_country);

-- catégories secondaires (affiliation multi-catégories, URL canonique = catégorie principale)
create table if not exists eco_institution_categories (
  institution_id uuid references eco_institutions(id) on delete cascade,
  category_id    uuid references eco_categories(id) on delete cascade,
  primary key (institution_id, category_id)
);
create table if not exists eco_institution_expertises (
  institution_id uuid references eco_institutions(id) on delete cascade,
  expertise_id   uuid references eco_expertises(id) on delete cascade,
  primary key (institution_id, expertise_id)
);
create table if not exists eco_institution_attributes (
  institution_id uuid references eco_institutions(id) on delete cascade,
  attribute_id   uuid references eco_attributes(id) on delete cascade,
  value          jsonb,
  primary key (institution_id, attribute_id)
);

-- ---------- Bureaux / implantations (tous les bureaux comptent pour les filtres géo) ----------
create table if not exists eco_offices (
  id             uuid primary key default gen_random_uuid(),
  institution_id uuid references eco_institutions(id) on delete cascade,
  is_hq          boolean default false,
  country        text,
  region         text,
  dept           text,
  city           text,
  address        text,
  sort           int default 0
);
create index if not exists idx_eco_offices_inst on eco_offices(institution_id);
create index if not exists idx_eco_offices_city on eco_offices(city);

-- ---------- Chiffres clés (répétables, datés, sourcés) ----------
create table if not exists eco_key_figures (
  id             uuid primary key default gen_random_uuid(),
  institution_id uuid references eco_institutions(id) on delete cascade,
  label          text,
  value          text,
  unit           text,
  currency       text,
  ref_date       date,
  source         text,
  sort           int default 0
);
create index if not exists idx_eco_kf_inst on eco_key_figures(institution_id);

-- ---------- Sources publiques ----------
create table if not exists eco_sources (
  id             uuid primary key default gen_random_uuid(),
  institution_id uuid references eco_institutions(id) on delete cascade,
  title          text,
  url            text,
  consulted_at   date,
  sort           int default 0
);

-- ---------- Liens éditoriaux associés (publications / lexique / expertises LFDR) ----------
create table if not exists eco_related (
  id             uuid primary key default gen_random_uuid(),
  institution_id uuid references eco_institutions(id) on delete cascade,
  kind           text,                              -- publication | lexique | expertise
  ref            text,                              -- slug/URL cible
  label          text,
  sort           int default 0
);

-- ---------- Infos INTERNES (strictement privées, jamais exposées au public) ----------
create table if not exists eco_internal (
  institution_id uuid primary key references eco_institutions(id) on delete cascade,
  has_relation   boolean default false,
  relation_status text,
  notes          text,
  last_contact   date,
  referent       text,
  contact_pro    text
);

-- ---------- Demandes de contact (leads) ----------
create table if not exists eco_leads (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz default now(),
  first_name      text not null,
  last_name       text not null,
  email           text not null,
  phone           text,
  message         text,
  institution_id  uuid references eco_institutions(id) on delete set null,
  institution_name text,
  category        text,
  source_url      text,
  utm             jsonb default '{}'::jsonb,
  status          text default 'nouvelle',          -- nouvelle|a_traiter|contacte|en_cours|traite|archive
  internal_notes  text,
  consent         boolean default false
);
create index if not exists idx_eco_leads_status on eco_leads(status);
create index if not exists idx_eco_leads_inst   on eco_leads(institution_id);

-- ---------- Réglages de la page principale (sur-titre, H1, chapô, hero, SEO) ----------
create table if not exists eco_settings (
  key    text primary key,
  value  jsonb default '{}'::jsonb
);

-- =============================================================
--  Row Level Security
-- =============================================================
alter table eco_families              enable row level security;
alter table eco_categories            enable row level security;
alter table eco_expertises            enable row level security;
alter table eco_category_expertises   enable row level security;
alter table eco_attributes            enable row level security;
alter table eco_category_attributes   enable row level security;
alter table eco_institutions          enable row level security;
alter table eco_institution_categories enable row level security;
alter table eco_institution_expertises enable row level security;
alter table eco_institution_attributes enable row level security;
alter table eco_offices               enable row level security;
alter table eco_key_figures           enable row level security;
alter table eco_sources               enable row level security;
alter table eco_related               enable row level security;
alter table eco_internal              enable row level security;
alter table eco_leads                 enable row level security;
alter table eco_settings              enable row level security;

-- Lecture publique : uniquement le contenu publié (taxonomies toujours lisibles).
drop policy if exists p_read_families on eco_families;
create policy p_read_families on eco_families for select using (status = 'published');
drop policy if exists p_read_categories on eco_categories;
create policy p_read_categories on eco_categories for select using (status = 'published');
drop policy if exists p_read_expertises on eco_expertises;
create policy p_read_expertises on eco_expertises for select using (true);
drop policy if exists p_read_catexp on eco_category_expertises;
create policy p_read_catexp on eco_category_expertises for select using (true);
drop policy if exists p_read_attr on eco_attributes;
create policy p_read_attr on eco_attributes for select using (true);
drop policy if exists p_read_catattr on eco_category_attributes;
create policy p_read_catattr on eco_category_attributes for select using (true);
drop policy if exists p_read_inst on eco_institutions;
create policy p_read_inst on eco_institutions for select using (status = 'published');
drop policy if exists p_read_instcat on eco_institution_categories;
create policy p_read_instcat on eco_institution_categories for select using (true);
drop policy if exists p_read_instexp on eco_institution_expertises;
create policy p_read_instexp on eco_institution_expertises for select using (true);
drop policy if exists p_read_instattr on eco_institution_attributes;
create policy p_read_instattr on eco_institution_attributes for select using (true);
drop policy if exists p_read_offices on eco_offices;
create policy p_read_offices on eco_offices for select using (true);
drop policy if exists p_read_kf on eco_key_figures;
create policy p_read_kf on eco_key_figures for select using (true);
drop policy if exists p_read_sources on eco_sources;
create policy p_read_sources on eco_sources for select using (true);
drop policy if exists p_read_related on eco_related;
create policy p_read_related on eco_related for select using (true);
drop policy if exists p_read_settings on eco_settings;
create policy p_read_settings on eco_settings for select using (true);

-- eco_internal : AUCUNE policy de lecture anonyme (donc inaccessible via anon key).

-- Leads : insertion anonyme autorisée (formulaire public), lecture interdite.
drop policy if exists p_insert_leads on eco_leads;
create policy p_insert_leads on eco_leads for insert with check (
  char_length(coalesce(first_name,'')) between 1 and 120 and
  char_length(coalesce(last_name,''))  between 1 and 120 and
  email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and
  char_length(coalesce(message,''))    <= 4000
);
-- (pas de policy select/update/delete pour anon → réservé à l'admin via service_role)

-- =============================================================
--  Seed minimal : réglages de la page principale
-- =============================================================
insert into eco_settings(key, value) values
  ('main', jsonb_build_object(
     'eyebrow','LA FINANCIÈRE DE ROCHECHOUART — RESEARCH',
     'h1','L''Écosystème patrimonial',
     'description','Découvrez les institutions, maisons et professionnels qui composent l''écosystème financier, juridique et patrimonial, en France et à l''international.',
     'intro','La structuration, la gestion et la transmission d''un patrimoine mobilisent une pluralité d''expertises. La Financière de Rochechouart propose un répertoire documentaire des différents acteurs de la place, permettant d''appréhender la diversité des institutions et des savoir-faire qui composent cet environnement.',
     'hero_image','paris-colonnade.jpg',
     'seo', jsonb_build_object()
  ))
on conflict (key) do nothing;
