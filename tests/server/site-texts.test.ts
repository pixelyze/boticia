/**
 * Textes du site modifiés par Laëtitia : seuls les textes des pages
 * publiques se modifient, en texte simple, sans balise ni mot variable.
 */
import { readFileSync } from "fs";
import { join } from "path";
import { describe, expect, it } from "vitest";
import {
  addPending,
  cleanSiteText,
  isEditableText,
  keepPlaceNamesTogether,
  readTextMarkers,
  textMarker,
  toNestedMessages,
  withPending,
} from "~/utils/site-texts";
import {
  editableOriginals,
  prepareSiteTextChange,
  type LocaleFiles,
} from "~/server/utils/site-texts";

// Fichiers lus tels quels, comme le serveur (pas l'import transformé)
const read = (locale: string) =>
  JSON.parse(
    readFileSync(join(process.cwd(), `i18n/locales/${locale}.json`), "utf-8"),
  );
const files: LocaleFiles = { fr: read("fr"), en: read("en") };

describe("isEditableText", () => {
  it("accepte un texte de page", () => {
    expect(isEditableText("weddings.title", "Design floral mariage")).toBe(
      true,
    );
  });

  it.each([
    ["creations.cta_hint", "Envie d'une décoration florale sur mesure ?"],
    ["weddings.cta_title", "Prêts à imaginer votre mariage fleuri ?"],
    ["events.cta_desc", "Décrivez votre projet"],
    ["about.cta_text", "Vous rêvez d'une scénographie florale ?"],
  ])("accepte le titre de fin de page %s", (key, value) => {
    expect(isEditableText(key, value)).toBe(true);
  });

  it.each([
    ["legal.title", "Mentions légales"],
    ["legal.editor_address", "Adresse : 410 rue de Cabrières Haut"],
    ["legal.ip_text", "L'ensemble du contenu de ce site"],
  ])("accepte le texte des mentions légales %s", (key, value) => {
    expect(isEditableText(key, value)).toBe(true);
  });

  it.each([
    ["seo.mariages_title", "Décoration florale"],
    ["nav.quote", "Demander un devis"],
    ["dashboard.accent_title", "Couleur des textes"],
    ["weddings.cta", "Demander un devis"],
    ["hero.cta_primary", "Découvrir"],
    ["hero.cta_secondary", "Nous contacter"],
    ["faq.cta_button", "Demander un devis"],
    ["faq.cta_button_all", "Voir toutes les questions"],
    ["events.gallery_alt", "Scénographie florale Boticia"],
    ["weddings.step_label", "Étape {n}"],
    ["testimonials.quote_open", "« "],
    ["weddings", "pas une clé"],
  ])("refuse %s", (key, value) => {
    expect(isEditableText(key, value)).toBe(false);
  });
});

describe("cleanSiteText", () => {
  it("garde un texte simple sur une ligne", () => {
    expect(cleanSiteText("  Un  texte\n sur deux lignes ")).toEqual({
      ok: true,
      text: "Un texte sur deux lignes",
    });
  });

  it("accepte un texte vide (retour à l'origine)", () => {
    expect(cleanSiteText("   ")).toEqual({ ok: true, text: "" });
  });

  it.each([
    ["une balise", "<script>alert(1)</script>"],
    ["un nombre", 42],
    ["un texte trop long", "a".repeat(1501)],
  ])("refuse %s", (_label, value) => {
    expect(cleanSiteText(value).ok).toBe(false);
  });
});

describe("keepPlaceNamesTogether", () => {
  it("garde Aix-en-Provence d'un seul tenant, sans changer le texte lu", () => {
    const shown = keepPlaceNamesTogether("Mariage à Aix-en-Provence");
    expect(shown).not.toBe("Mariage à Aix-en-Provence");
    expect(shown.replace(/\u2060/g, "")).toBe("Mariage à Aix-en-Provence");
  });
});

describe("textMarker", () => {
  it("retrouve les clés d'un texte affiché, marques invisibles", () => {
    const shown = `Design floral mariage${textMarker(0)} · Provence${textMarker(
      237,
    )}`;
    expect(shown.replace(/[\u2061-\u2064]/g, "")).toBe(
      "Design floral mariage · Provence",
    );
    expect(readTextMarkers(shown)).toEqual([0, 237]);
  });
});

describe("toNestedMessages", () => {
  it("range les clés par groupe", () => {
    expect(toNestedMessages({ "a.b": 1, "a.c": 2, "d.e.f": 3 })).toEqual({
      a: { b: 1, c: 2 },
      d: { e: { f: 3 } },
    });
  });
});

describe("prepareSiteTextChange", () => {
  it("garde le nouveau texte, et l'origine devient null", () => {
    const original = editableOriginals(files).en["weddings.title"];
    expect(
      prepareSiteTextChange(files, {
        key: "weddings.title",
        fr: "Nouveau titre",
        en: original,
      }),
    ).toEqual({
      key: "weddings.title",
      values: { fr: "Nouveau titre", en: null },
    });
  });

  it.each([
    ["une clé protégée", { key: "seo.mariages_title", fr: "x", en: "x" }],
    ["une clé inconnue", { key: "weddings.nope", fr: "x", en: "x" }],
    ["une balise", { key: "weddings.title", fr: "<b>x</b>", en: "x" }],
    ["une langue manquante", { key: "weddings.title", fr: "x" }],
    ["un corps vide", null],
  ])("refuse %s", (_label, body) => {
    expect(prepareSiteTextChange(files, body)).toBeNull();
  });
});

describe("editableOriginals", () => {
  it("contient les textes des pages, pas ceux du tableau de bord", () => {
    const keys = Object.keys(editableOriginals(files).fr);
    expect(keys).toContain("weddings.title");
    expect(keys.some((key) => key.startsWith("dashboard."))).toBe(false);
    expect(keys.some((key) => key.startsWith("seo."))).toBe(false);
  });
});

describe("changements en attente", () => {
  const originals = {
    fr: { "a.title": "Titre", "a.text": "Texte" },
    en: { "a.title": "Title", "a.text": "Text" },
  };
  const saved = { fr: { "a.text": "Texte publié" }, en: {} };

  it("ajoute un texte changé", () => {
    const pending = addPending(
      {},
      "a.title",
      { fr: "Nouveau", en: "New" },
      saved,
      originals,
    );
    expect(pending).toEqual({ "a.title": { fr: "Nouveau", en: "New" } });
  });

  it("retire un texte revenu à sa version publiée", () => {
    const pending = addPending(
      { "a.text": { fr: "Brouillon", en: "Draft" } },
      "a.text",
      { fr: "Texte publié", en: "Text" },
      saved,
      originals,
    );
    expect(pending).toEqual({});
  });

  it("affiche les textes publiés et ceux en attente", () => {
    const shown = withPending(
      saved,
      {
        "a.title": { fr: "Nouveau", en: "Title" },
        "a.text": { fr: "Texte", en: "Text" },
      },
      originals,
    );
    // L'original n'est pas répété : « a.text » revient au texte d'origine
    expect(shown).toEqual({ fr: { "a.title": "Nouveau" }, en: {} });
  });

  it("ne change pas les textes publiés", () => {
    withPending(saved, { "a.text": { fr: "X", en: "Y" } }, originals);
    expect(saved).toEqual({ fr: { "a.text": "Texte publié" }, en: {} });
  });
});
