/**
 * Listes que Laëtitia peut compléter (ajouter, retirer un élément, changer
 * son icône) : mêmes règles pour le site et le serveur.
 */
import { readFileSync } from "fs";
import { join } from "path";
import { describe, expect, it } from "vitest";
import {
  LIST_ICONS,
  LIST_ICON_GROUPS,
  SITE_TEXT_LISTS,
  addedItemKey,
  cleanListItems,
  defaultListItems,
  listItemKey,
  nextAddedId,
  parseAddedItemKey,
} from "~/utils/site-text-lists";
import {
  editableOriginals,
  prepareSiteTextChange,
  prepareSiteTextListChange,
  type LocaleFiles,
} from "~/server/utils/site-texts";

const read = (path: string) =>
  readFileSync(join(process.cwd(), path), "utf-8");
const files: LocaleFiles = {
  fr: JSON.parse(read("i18n/locales/fr.json")),
  en: JSON.parse(read("i18n/locales/en.json")),
};
const originals = editableOriginals(files);

describe("registre des listes", () => {
  it("chaque texte d'origine existe et se modifie, en français et en anglais", () => {
    for (const [listId, list] of Object.entries(SITE_TEXT_LISTS)) {
      for (const item of list.items) {
        for (const field of list.fields) {
          const key = item.keys[field];
          expect(key, `${listId} ${item.id} ${field}`).toBeTruthy();
          expect(originals.fr[key!], key).toBeTruthy();
          expect(originals.en[key!], key).toBeTruthy();
        }
      }
    }
  });

  it("chaque icône proposée existe, une seule fois", () => {
    // Icônes de base (IconPhosphor.vue) ou en plus (chargées à part)
    const base = read("components/ui/IconPhosphor.vue");
    const extra = read("utils/phosphor-extra-icons.ts");
    for (const icon of LIST_ICONS) {
      const entry = new RegExp(`^\\s+${icon}: Ph${icon},$`, "m");
      expect(entry.test(base) || entry.test(extra), icon).toBe(true);
    }
    expect(new Set(LIST_ICONS).size).toBe(LIST_ICONS.length);
  });

  it("chaque thème d'icônes a un nom dans les 3 langues", () => {
    for (const locale of ["fr", "en", "ja"]) {
      const messages = JSON.parse(read(`i18n/locales/${locale}.json`));
      for (const group of LIST_ICON_GROUPS) {
        expect(
          messages.site_texts.icon_groups[group.key],
          `${locale} ${group.key}`,
        ).toBeTruthy();
      }
    }
  });

  it("les listes à icônes ont une icône par élément d'origine", () => {
    for (const [listId, list] of Object.entries(SITE_TEXT_LISTS)) {
      for (const item of list.items) {
        if (list.icons) expect(LIST_ICONS, listId).toContain(item.icon);
        else expect(item.icon, listId).toBeUndefined();
      }
    }
  });
});

describe("éléments ajoutés", () => {
  it("lit une clé d'élément ajouté", () => {
    const key = addedItemKey("workshops.types", "n2", "title");
    expect(key).toBe("list.workshops.types.n2.title");
    expect(parseAddedItemKey(key)).toEqual({
      listId: "workshops.types",
      itemId: "n2",
      field: "title",
    });
  });

  it("refuse une liste inconnue, un champ absent ou un élément d'origine", () => {
    expect(parseAddedItemKey("list.inconnue.n1.title")).toBeNull();
    expect(parseAddedItemKey("list.faq.home.n1.title")).toBeNull();
    expect(parseAddedItemKey("list.workshops.types.1.title")).toBeNull();
  });

  it("donne le texte d'origine d'un élément d'origine", () => {
    expect(listItemKey("workshops.types", "2", "title")).toBe(
      "workshops.type_2_title",
    );
    expect(listItemKey("workshops.types", "n1", "title")).toBe(
      "list.workshops.types.n1.title",
    );
  });

  it("prend le prochain numéro libre", () => {
    expect(nextAddedId(defaultListItems("faq.home"))).toBe("n1");
    expect(nextAddedId([{ id: "1" }, { id: "n1" }, { id: "n4" }])).toBe("n5");
  });

  it("le serveur accepte le texte d'un élément ajouté", () => {
    const change = prepareSiteTextChange(files, {
      key: "list.faq.home.n1.question",
      fr: "Livrez-vous à Paris ?",
      en: "Do you deliver to Paris?",
    });
    expect(change).not.toBeNull();
  });
});

describe("vérification d'une liste envoyée", () => {
  const types = defaultListItems("workshops.types");

  it("accepte un élément ajouté avec une icône proposée", () => {
    const items = [...types, { id: "n1", icon: "Sparkle" }];
    expect(cleanListItems("workshops.types", items)).toEqual(items);
  });

  it("refuse une icône inconnue ou absente", () => {
    expect(
      cleanListItems("workshops.types", [...types, { id: "n1", icon: "Bomb" }]),
    ).toBeNull();
    expect(
      cleanListItems("workshops.types", [...types, { id: "n1" }]),
    ).toBeNull();
  });

  it("refuse une icône sur une liste sans icônes", () => {
    expect(
      cleanListItems("faq.home", [{ id: "1", icon: "Leaf" }]),
    ).toBeNull();
  });

  it("refuse un doublon, un numéro inconnu, une liste vide ou trop longue", () => {
    expect(cleanListItems("workshops.types", [types[0], types[0]])).toBeNull();
    expect(
      cleanListItems("workshops.types", [{ id: "9", icon: "Leaf" }]),
    ).toBeNull();
    expect(cleanListItems("workshops.types", [])).toBeNull();
    const six = Array.from({ length: 6 }, (_, i) => ({
      id: `n${i + 1}`,
      icon: "Leaf",
    }));
    expect(cleanListItems("weddings.steps", six)).toBeNull();
  });

  it("une liste revenue à l'origine efface sa ligne", () => {
    expect(
      prepareSiteTextListChange({ listId: "workshops.types", items: types }),
    ).toEqual({ listId: "workshops.types", items: null });
  });

  it("une liste changée est gardée", () => {
    const items = types.slice(0, 2);
    expect(
      prepareSiteTextListChange({ listId: "workshops.types", items }),
    ).toEqual({ listId: "workshops.types", items });
  });

  it("refuse une liste inconnue", () => {
    expect(
      prepareSiteTextListChange({ listId: "inconnue", items: [{ id: "1" }] }),
    ).toBeNull();
  });
});
