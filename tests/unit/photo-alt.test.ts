import { describe, it, expect } from "vitest";
import { localizeAlt, missingAltLocales } from "~/utils/photo-alt";

const full = { alt_fr: "Bouquet", alt_en: "Bouquet EN", alt_ja: "ブーケ" };

describe("localizeAlt", () => {
  it("donne l'alternative de la langue demandée", () => {
    expect(localizeAlt(full, "fr")).toBe("Bouquet");
    expect(localizeAlt(full, "en")).toBe("Bouquet EN");
    expect(localizeAlt(full, "ja")).toBe("ブーケ");
  });

  it("ne remplace jamais une langue vide par une autre", () => {
    expect(localizeAlt({ alt_fr: "Bouquet" }, "en")).toBeNull();
    expect(localizeAlt({ alt_fr: "Bouquet", alt_ja: "  " }, "ja")).toBeNull();
  });
});

describe("missingAltLocales", () => {
  it("liste les langues à remplir", () => {
    expect(missingAltLocales(full)).toEqual([]);
    expect(missingAltLocales({ alt_fr: "Bouquet", alt_en: " " })).toEqual([
      "en",
      "ja",
    ]);
    expect(missingAltLocales({})).toEqual(["fr", "en", "ja"]);
  });
});
