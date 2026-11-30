-- Alternatives des 17 photos de l'accueil (intégrées en LOCAL le 30 nov. 2026).
-- Forme : nom de la création, puis fleurs et couleurs, sans les personnes.
-- À relire avant la prod : le japonais (par une personne japonophone) et
-- les noms de fleurs (par Laëtitia).
-- Ne remplace jamais un texte déjà saisi dans le tableau de bord.
-- Les identifiants sont ceux de la base de prod.

update public.gallery_images g
set alt_fr = coalesce(g.alt_fr, v.alt_fr),
    alt_en = coalesce(g.alt_en, v.alt_en),
    alt_ja = coalesce(g.alt_ja, v.alt_ja)
from (values
  -- portfolio/1791480787929.webp
  ('551939ff-2c32-4e57-8665-2fdc93d270ef'::uuid,
   'Composition florale de mariage au sol : hortensias crème et vieux rose, amarantes et graminées',
   'Wedding floral arrangement on the ground: cream and dusky pink hydrangeas, amaranth and grasses',
   'クリーム色とくすみピンクのアジサイ、アマランサス、グラス類を地面に生けたウェディング装花'),
  -- portfolio/1791480621862.webp
  ('4f6b16b5-aa30-4659-86ae-5dc5b72c9185'::uuid,
   'Allée fleurie de cérémonie : hortensias roses et verts, fleurs orangées et rose pâle, baies blanches',
   'Flower-lined ceremony aisle: pink and green hydrangeas, orange and pale pink flowers, white berries',
   'ピンクとグリーンのアジサイ、オレンジと淡いピンクの花、白い実で彩るバージンロード'),
  -- events/1787766197847.webp
  ('89e648b5-8ed8-4614-8427-2d81a2a12ff1'::uuid,
   'Décoration de réception fleurie : roses de jardin pêche, fleurs fuchsia et blanches, agrumes',
   'Floral reception decoration: peach garden roses, fuchsia and white flowers, citrus fruit',
   'ピーチ色のガーデンローズ、フューシャと白の花、柑橘のレセプション装飾'),
  -- portfolio/1787766674307.webp
  ('8d259ddd-074b-41ef-923a-f8f6b7bdab51'::uuid,
   'Décoration florale de cérémonie : colonne d''hortensias blancs et fleurs au sol, lilas et jaunes',
   'Ceremony floral decoration: column of white hydrangeas with lilac and yellow flowers on the ground',
   '白いアジサイの柱と、ライラックと黄色の花を地面に広げたセレモニー装飾'),
  -- portfolio/1776189517466.webp
  ('d306f37c-5770-438d-b3b8-ee13e3b47c39'::uuid,
   'Allée fleurie de cérémonie, composition blanche de gerberas, d''hortensias et d''anthuriums',
   'Flower-lined ceremony aisle, white arrangement of gerberas, hydrangeas and anthuriums',
   'ガーベラ、アジサイ、アンスリウムの白い装花で彩るバージンロード'),
  -- wedding/1787767043997.webp
  ('05c2bb56-5e2b-4b37-9dd1-cf855558e5d6'::uuid,
   'Bouquet de mariée cascade : dahlias bordeaux, roses pâles, arums blancs et amarantes retombantes',
   'Cascading bridal bouquet: burgundy dahlias, pale roses, white calla lilies and trailing amaranth',
   'ボルドーのダリア、淡い色のバラ、白いカラー、垂れるアマランサスのカスケードブライダルブーケ'),
  -- portfolio/1776189283389.webp
  ('066694f3-0425-4240-a438-6dbb5e1dce2b'::uuid,
   'Bouquet de mariée blanc et aérien, petites fleurs aux tiges souples et retombantes',
   'Airy white bridal bouquet, with small flowers on loose, trailing stems',
   '小さな花の茎がやわらかく流れる、軽やかな白いブライダルブーケ'),
  -- portfolio/1776189236377.webp
  ('3a5eed94-b5d0-4805-8cc3-6e594e4b2814'::uuid,
   'Centre de table de réception : dahlias pêche, roses et rouges, feuillage vert tendre, coupe blanche',
   'Reception table centrepiece: peach, pink and red dahlias, soft green foliage, white footed bowl',
   'ピーチ・ピンク・赤のダリアとやわらかなグリーンを白い器に生けたテーブルセンターピース'),
  -- portfolio/1791480579459.webp
  ('c24efa64-38a5-41d1-b29a-3badaf8d2237'::uuid,
   'Bouquet de mariée blanc d''orchidées et d''arums, sous la transparence d''un voile de tulle',
   'White bridal bouquet of orchids and calla lilies, seen through a sheer tulle veil',
   '透けるチュールのベール越しに見える、白い蘭とカラーのブライダルブーケ'),
  -- portfolio/1776189234128.webp
  ('8bbed576-8ce3-4e64-bdc5-cf1b6215d1af'::uuid,
   'Bouquet de mariée coloré : dahlias pêche, fleurs corail et rose pâle, touches orange vif',
   'Colourful bridal bouquet: peach dahlias, coral and pale pink flowers, bright orange touches',
   'ピーチ色のダリア、コーラルと淡いピンクの花に鮮やかなオレンジを添えたブライダルブーケ'),
  -- wedding/1776107224397.webp
  ('ce2dd6ab-6d54-4b81-b7fa-3e79d3eeaf38'::uuid,
   'Décoration de cérémonie en jarres : dahlias rouges et pêche, fleurs roses, graminées et amarantes',
   'Ceremony decoration in large jars: red and peach dahlias, pink flowers, grasses and amaranth',
   '赤とピーチ色のダリア、ピンクの花、グラス類、アマランサスを大きな壺に生けたセレモニー装飾'),
  -- portfolio/1776189652430.webp
  ('83496379-493a-47bf-9672-cd94b9cab58e'::uuid,
   'Bouquet de mariée de tulipes blanches frangées et de fleurs jaunes, noué d''un long ruban orange',
   'Bridal bouquet of fringed white tulips and yellow flowers, tied with a long orange ribbon',
   'フリンジ咲きの白いチューリップと黄色い花を、長いオレンジのリボンで束ねたブライダルブーケ'),
  -- portfolio/1787765361851.webp
  ('284ad530-e558-47f7-99a9-346d2a38a5d1'::uuid,
   'Composition florale d''anthuriums verts, d''œillets verts et blancs et d''amarantes retombantes',
   'Floral arrangement of green anthuriums, green and white carnations and trailing amaranth',
   '緑のアンスリウム、緑と白のカーネーション、垂れるアマランサスのフラワーアレンジメント'),
  -- portfolio/1787765389843.webp
  ('068de8d3-107f-40a9-a86d-17cfe0df9a3f'::uuid,
   'Composition florale d''hortensias verts, de dahlias blancs et d''amarantes sur un drapé blanc',
   'Floral arrangement of green hydrangeas, white dahlias and amaranth over white draped fabric',
   '緑のアジサイ、白いダリア、アマランサスを白いドレープに飾ったフラワーアレンジメント'),
  -- portfolio/1787766664488.webp
  ('76c2e75d-7ad9-4a84-99e7-fb5b6df55343'::uuid,
   'Colonne florale de cérémonie : hortensias blancs, longues graminées, fleurs lilas, roses et jaunes',
   'Ceremony floral column: white hydrangeas, long grasses, lilac, pink and yellow flowers',
   '白いアジサイ、長いグラス類、ライラック・ピンク・黄色の花のセレモニー用フラワーコラム'),
  -- portfolio/1787766994572.webp
  ('77697357-5b98-489f-8083-6935b296d841'::uuid,
   'Arche florale de mariage en bois : anthuriums roses, fleurs orange, fuchsia et blanches',
   'Wooden wedding floral arch: pink anthuriums, orange, fuchsia and white flowers',
   'ピンクのアンスリウムとオレンジ・フューシャ・白の花の、ウェディング用木製フラワーアーチ'),
  -- wedding/1791483108989.webp
  ('522eab2b-c4d5-4a07-875b-133081795de6'::uuid,
   'Fleurs de dentelle blanche appliquées sur une robe et un long voile transparent, à contre-jour',
   'White lace flowers applied to a gown and a long sheer veil, backlit',
   '逆光に浮かぶ、ドレスと長く透けるベールにあしらわれた白いレースの花')
) as v(id, alt_fr, alt_en, alt_ja)
where g.id = v.id;
