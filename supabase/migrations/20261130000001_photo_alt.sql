-- Alternative des photos : le texte lu par les lecteurs d'écran et par
-- Google (attribut alt). Un champ par langue, sans repli d'une langue à
-- l'autre. La légende (caption) reste un texte visible, facultatif.
-- À appliquer AVANT de mettre en ligne le code qui lit ces colonnes.

alter table public.gallery_images
  add column if not exists alt_fr text
    check (alt_fr is null or char_length(alt_fr) <= 200),
  add column if not exists alt_en text
    check (alt_en is null or char_length(alt_en) <= 200),
  add column if not exists alt_ja text
    check (alt_ja is null or char_length(alt_ja) <= 200);
