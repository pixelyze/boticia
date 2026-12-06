/**
 * Listes des pages publiques que Laëtitia peut compléter : ajouter un
 * élément, en retirer un, changer son icône.
 *
 * Chaque liste garde ses éléments d'origine (textes dans
 * i18n/locales/*.json). Quand elle change une liste, la table
 * site_text_lists garde la nouvelle suite d'éléments (ordre et icônes).
 * Les textes d'un élément ajouté sont dans site_texts, sous une clé
 * « list.<liste>.<élément>.<champ> ».
 *
 * Ce fichier sert au site et au serveur : mêmes règles des deux côtés.
 */

/** Parties d'un élément de liste. */
export type SiteTextListField =
  | "text"
  | "title"
  | "desc"
  | "question"
  | "answer";

/** Un élément affiché : « 1 », « 2 »… d'origine, « n1 », « n2 »… ajoutés. */
export type SiteTextListItem = { id: string; icon?: string };

/** Listes changées (liste → éléments, dans l'ordre). */
export type SiteTextLists = Record<string, SiteTextListItem[]>;

type ListDefinition = {
  /** Titre de la section, pour nommer la liste (fenêtre « Terminer ») */
  labelKey: string;
  fields: SiteTextListField[];
  /** Vrai si chaque élément a une icône */
  icons: boolean;
  /** Nombre d'éléments au plus (mise en page) */
  max: number;
  items: {
    id: string;
    icon?: string;
    keys: Partial<Record<SiteTextListField, string>>;
  }[];
};

/**
 * Icônes proposées, rangées par thème (nom du thème :
 * site_texts.icon_groups.<clé>). Chacune est dans
 * components/ui/IconPhosphor.vue ou dans utils/phosphor-extra-icons.ts.
 */
export const LIST_ICON_GROUPS: { key: string; icons: string[] }[] = [
  {
    key: "nature",
    icons: [
      "FlowerTulip",
      "Flower",
      "FlowerLotus",
      "Leaf",
      "Plant",
      "PottedPlant",
      "Tree",
      "TreeEvergreen",
      "Cactus",
      "Clover",
      "Grains",
      "Acorn",
      "Cherries",
      "Feather",
      "Butterfly",
      "Bird",
      "Sun",
      "SunHorizon",
      "Moon",
      "Drop",
      "Snowflake",
      "Rainbow",
    ],
  },
  {
    key: "celebration",
    icons: [
      "Heart",
      "HandHeart",
      "Crown",
      "Diamond",
      "Sparkle",
      "Star",
      "Champagne",
      "Wine",
      "Cake",
      "Confetti",
      "Gift",
      "Balloon",
      "MusicNotes",
      "Church",
      "Baby",
    ],
  },
  {
    key: "places",
    icons: [
      "MapPin",
      "MapTrifold",
      "Compass",
      "Buildings",
      "Storefront",
      "House",
      "CastleTurret",
      "Tent",
      "Mountains",
      "Waves",
      "Car",
      "Truck",
      "AirplaneTilt",
      "GlobeHemisphereWest",
    ],
  },
  {
    key: "craft",
    icons: [
      "Palette",
      "PaintBrush",
      "Scissors",
      "Basket",
      "Package",
      "Camera",
      "Image",
      "PencilSimple",
      "Ruler",
      "Lamp",
      "Armchair",
      "ForkKnife",
      "Coffee",
      "ChalkboardTeacher",
      "BookOpen",
    ],
  },
  {
    key: "service",
    icons: [
      "ChatCircle",
      "Quotes",
      "Handshake",
      "Users",
      "UsersThree",
      "User",
      "Clock",
      "Hourglass",
      "CalendarCheck",
      "CalendarHeart",
      "EnvelopeSimple",
      "Phone",
      "Laptop",
      "Lightbulb",
      "Medal",
      "Certificate",
      "ShieldCheck",
      "Recycle",
      "Smiley",
      "Infinity",
    ],
  },
];

/** Toutes les icônes proposées */
export const LIST_ICONS = LIST_ICON_GROUPS.flatMap((group) => group.icons);

const MAX_ITEMS = 12;

/** Éléments numérotés : « 1 », « 2 »… */
const numbered = (
  count: number,
  keys: (n: number) => ListDefinition["items"][number]["keys"],
  icons: string[] = [],
): ListDefinition["items"] =>
  Array.from({ length: count }, (_, index) => ({
    id: String(index + 1),
    ...(icons[index] ? { icon: icons[index] } : {}),
    keys: keys(index + 1),
  }));

/** Éléments nommés (clés sans numéro) : [nom, icône] */
const named = (
  names: [string, string][],
  keys: (name: string) => ListDefinition["items"][number]["keys"],
): ListDefinition["items"] =>
  names.map(([name, icon], index) => ({
    id: String(index + 1),
    icon,
    keys: keys(name),
  }));

const textList = (prefix: string, count: number): ListDefinition => ({
  labelKey: `${prefix}_title`,
  fields: ["text"],
  icons: false,
  max: MAX_ITEMS,
  items: numbered(count, (n) => ({ text: `${prefix}_${n}` })),
});

const faqList = (
  labelKey: string,
  count: number,
  keys: (n: number) => { question: string; answer: string },
): ListDefinition => ({
  labelKey,
  fields: ["question", "answer"],
  icons: false,
  max: MAX_ITEMS,
  items: numbered(count, keys),
});

export const SITE_TEXT_LISTS: Record<string, ListDefinition> = {
  // Accueil
  "alacarte.wedding": textList("alacarte.wedding", 4),
  "alacarte.business": textList("alacarte.business", 3),
  "alacarte.workshop": textList("alacarte.workshop", 3),
  "features.items": {
    labelKey: "features.title",
    fields: ["title", "desc"],
    icons: true,
    max: MAX_ITEMS,
    items: numbered(
      3,
      (n) => ({
        title: `features.feature_${n}_title`,
        desc: `features.feature_${n}_description`,
      }),
      ["FlowerTulip", "Palette", "Leaf"],
    ),
  },
  // Étapes : accueil et Mariages (même bloc). 5 au plus : une ligne.
  "weddings.steps": {
    labelKey: "weddings.title",
    fields: ["title", "desc"],
    icons: true,
    max: 5,
    items: numbered(
      3,
      (n) => ({
        title: `weddings.step_${n}_title`,
        desc: `weddings.step_${n}_desc`,
      }),
      ["ChatCircle", "Palette", "FlowerTulip"],
    ),
  },
  "faq.home": faqList("faq.title", 4, (n) => ({
    question: `faq.q${n}`,
    answer: `faq.a${n}`,
  })),
  // Mariages
  "weddings.services": {
    labelKey: "weddings.services_title",
    fields: ["title", "desc"],
    icons: true,
    max: MAX_ITEMS,
    items: named(
      [
        ["bouquet", "FlowerTulip"],
        ["ceremony", "Church"],
        ["reception", "ForkKnife"],
        ["accessories", "Crown"],
      ],
      (name) => ({
        title: `weddings.service_${name}_title`,
        desc: `weddings.service_${name}_desc`,
      }),
    ),
  },
  "weddings.why": {
    labelKey: "weddings.why_title",
    fields: ["title", "desc"],
    icons: true,
    max: MAX_ITEMS,
    items: numbered(
      4,
      (n) => ({
        title: `weddings.why_${n}_title`,
        desc: `weddings.why_${n}_desc`,
      }),
      ["Leaf", "Heart", "Laptop", "MapPin"],
    ),
  },
  "weddings.faq": faqList("weddings.faq_title", 5, (n) => ({
    question: `weddings.faq_${n}_q`,
    answer: `weddings.faq_${n}_a`,
  })),
  // Entreprises
  "events.services": {
    labelKey: "events.title",
    fields: ["title", "desc"],
    icons: true,
    max: MAX_ITEMS,
    items: numbered(
      4,
      (n) => ({
        title: `events.service_${n}_title`,
        desc: `events.service_${n}_desc`,
      }),
      ["Sparkle", "Buildings", "FlowerTulip", "Camera"],
    ),
  },
  "events.why": {
    labelKey: "events.why_title",
    fields: ["title", "desc"],
    icons: true,
    max: MAX_ITEMS,
    items: numbered(
      4,
      (n) => ({
        title: `events.why_${n}_title`,
        desc: `events.why_${n}_desc`,
      }),
      ["Palette", "Leaf", "Users", "Clock"],
    ),
  },
  "events.faq": faqList("events.faq_title", 4, (n) => ({
    question: `events.faq_${n}_q`,
    answer: `events.faq_${n}_a`,
  })),
  // Ateliers
  "workshops.types": {
    labelKey: "workshops.title",
    fields: ["title", "desc"],
    icons: true,
    max: MAX_ITEMS,
    items: numbered(
      3,
      (n) => ({
        title: `workshops.type_${n}_title`,
        desc: `workshops.type_${n}_desc`,
      }),
      ["FlowerTulip", "Leaf", "Palette"],
    ),
  },
  "workshops.audiences": {
    labelKey: "workshops.audience_title",
    fields: ["title", "desc"],
    icons: true,
    max: MAX_ITEMS,
    items: named(
      [
        ["teambuilding", "Handshake"],
        ["evjf", "Heart"],
        ["birthday", "Confetti"],
        ["private", "Gift"],
      ],
      (name) => ({
        title: `workshops.audience_${name}`,
        desc: `workshops.audience_${name}_desc`,
      }),
    ),
  },
  // Le studio
  "about.values": {
    labelKey: "about.values_title",
    fields: ["title", "desc"],
    icons: true,
    max: MAX_ITEMS,
    items: numbered(
      3,
      (n) => ({
        title: `about.value_${n}_title`,
        desc: `about.value_${n}`,
      }),
      ["Palette", "Leaf", "Heart"],
    ),
  },
};

export const isSiteTextList = (listId: string): boolean =>
  Object.hasOwn(SITE_TEXT_LISTS, listId);

/** Éléments d'origine d'une liste. */
export function defaultListItems(listId: string): SiteTextListItem[] {
  return (SITE_TEXT_LISTS[listId]?.items ?? []).map(({ id, icon }) =>
    icon ? { id, icon } : { id },
  );
}

/** Éléments affichés : la liste changée, sinon celle d'origine. */
export function currentListItems(
  lists: SiteTextLists | null | undefined,
  listId: string,
): SiteTextListItem[] {
  return lists?.[listId] ?? defaultListItems(listId);
}

const ADDED_ID = /^n\d{1,3}$/;

/** Clé du texte d'un élément ajouté. */
export const addedItemKey = (
  listId: string,
  itemId: string,
  field: SiteTextListField,
): string => `list.${listId}.${itemId}.${field}`;

/** Clé du texte d'un élément (d'origine ou ajouté). */
export function listItemKey(
  listId: string,
  itemId: string,
  field: SiteTextListField,
): string {
  const original = SITE_TEXT_LISTS[listId]?.items.find(
    (item) => item.id === itemId,
  );
  return original
    ? (original.keys[field] ?? "")
    : addedItemKey(listId, itemId, field);
}

/** Lit une clé d'élément ajouté ; null si ce n'en est pas une valable. */
export function parseAddedItemKey(
  key: string,
): { listId: string; itemId: string; field: SiteTextListField } | null {
  const match = /^list\.(.+)\.(n\d{1,3})\.([a-z]+)$/.exec(key);
  if (!match) return null;
  const [, listId, itemId, field] = match;
  const list = SITE_TEXT_LISTS[listId];
  if (!list || !list.fields.includes(field as SiteTextListField)) return null;
  return { listId, itemId, field: field as SiteTextListField };
}

/** Prochain numéro libre pour un élément ajouté. */
export function nextAddedId(items: SiteTextListItem[]): string {
  const used = items
    .filter((item) => ADDED_ID.test(item.id))
    .map((item) => Number(item.id.slice(1)));
  return `n${Math.max(0, ...used) + 1}`;
}

/**
 * Vérifie une liste envoyée : éléments connus ou ajoutés, sans doublon,
 * icônes de la liste proposée, entre 1 et le maximum de la liste.
 * Renvoie null si elle n'est pas valable.
 */
export function cleanListItems(
  listId: string,
  value: unknown,
): SiteTextListItem[] | null {
  const list = SITE_TEXT_LISTS[listId];
  if (!list || !Array.isArray(value)) return null;
  if (value.length < 1 || value.length > list.max) return null;

  const seen = new Set<string>();
  const items: SiteTextListItem[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object") return null;
    const { id, icon } = entry as { id?: unknown; icon?: unknown };
    if (typeof id !== "string" || seen.has(id)) return null;
    const known = list.items.some((item) => item.id === id);
    if (!known && !ADDED_ID.test(id)) return null;
    seen.add(id);
    if (list.icons) {
      if (typeof icon !== "string" || !LIST_ICONS.includes(icon)) return null;
      items.push({ id, icon });
    } else {
      if (icon !== undefined) return null;
      items.push({ id });
    }
  }
  return items;
}

export function sameListItems(
  a: SiteTextListItem[],
  b: SiteTextListItem[],
): boolean {
  return (
    a.length === b.length &&
    a.every(
      (item, index) =>
        item.id === b[index].id && item.icon === b[index].icon,
    )
  );
}
