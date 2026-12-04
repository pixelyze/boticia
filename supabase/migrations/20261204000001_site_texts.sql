-- ============================================================
-- Textes du site modifiés par Laëtitia (déc. 2026)
--
-- Les textes d'origine restent dans i18n/locales/*.json. Cette table
-- garde seulement les textes qu'elle a changés sur le site, en
-- français et en anglais. Une ligne remplace le texte d'origine de la
-- clé ; sans ligne, le site affiche le texte d'origine.
--
-- Le japonais n'a pas de ligne : pour un texte modifié, la version
-- japonaise affiche le nouveau texte anglais.
-- ============================================================

create table if not exists public.site_texts (
  key text not null,
  locale text not null check (locale in ('fr', 'en')),
  value text not null,
  updated_at timestamptz not null default now(),
  updated_by text,
  primary key (key, locale)
);

alter table public.site_texts enable row level security;

drop policy if exists "Service role full access site_texts"
  on public.site_texts;
create policy "Service role full access site_texts"
  on public.site_texts
  for all using (auth.role() = 'service_role');

-- ============================================================
-- Listes des pages modifiées par Laëtitia
--
-- Une ligne par liste changée : la suite de ses éléments, dans
-- l'ordre, avec leur icône (« 1 », « 2 »… d'origine, « n1 »…
-- ajoutés). Sans ligne, la liste d'origine s'affiche. Les textes
-- d'un élément ajouté sont dans site_texts (clé « list.… »).
-- ============================================================

create table if not exists public.site_text_lists (
  list_id text primary key,
  items jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by text
);

alter table public.site_text_lists enable row level security;

drop policy if exists "Service role full access site_text_lists"
  on public.site_text_lists;
create policy "Service role full access site_text_lists"
  on public.site_text_lists
  for all using (auth.role() = 'service_role');
